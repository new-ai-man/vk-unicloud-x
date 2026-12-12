'use strict';

const { simpleParser } = require('mailparser');
const { decrypt } = require('../util/crypto');
const { getMailConfig } = require('../util/config');
const { fetchMessageByUid } = require('../util/imap');

const MAX_IMAGES = 20;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function cidKey(value) {
  let text = String(value || '')
    .trim()
    .replace(/^cid:/i, '')
    .replace(/^<|>$/g, '');
  try {
    text = decodeURIComponent(text);
  } catch (e) {
    // 保持原值
  }
  return text.toLowerCase();
}

function safeName(name) {
  const text = String(name || 'image')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .slice(0, 80);
  return text || 'image';
}

async function resolveTempUrls(fileList) {
  const map = {};
  if (!fileList.length) return map;
  const res = await uniCloud.getTempFileURL({ fileList });
  (res.fileList || []).forEach((item, index) => {
    if (item && item.tempFileURL) map[fileList[index]] = item.tempFileURL;
  });
  return map;
}

module.exports = {
  /**
   * 把邮件 HTML 里的 cid: 内嵌图片映射成云存储临时链接
   * @url mail/kh/inlineImages 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少邮件ID' };

    const message = await vk.daoCenter.mailMessageDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!message) return { code: -1, msg: '邮件不存在' };

    const html = String(message.html || '');
    const tokens = [];
    const tokenRe = /cid:([^"'\s<>)]+)/gi;
    let match;
    while ((match = tokenRe.exec(html))) {
      const token = match[1];
      if (tokens.indexOf(token) < 0) tokens.push(token);
      if (tokens.length >= MAX_IMAGES) break;
    }
    if (!tokens.length) return { code: 0, msg: '', images: {} };

    const cached = Array.isArray(message.inline_images) ? message.inline_images : [];
    const cacheMap = {};
    cached.forEach((item) => {
      if (item && item.cid && item.file_id) cacheMap[String(item.cid)] = item;
    });

    let urls = await resolveTempUrls(
      tokens.map((token) => cacheMap[cidKey(token)] && cacheMap[cidKey(token)].file_id).filter(Boolean)
    );

    const missing = tokens.filter((token) => {
      const item = cacheMap[cidKey(token)];
      return !item || !urls[item.file_id];
    });

    if (missing.length) {
      const account = await vk.daoCenter.mailAccountDao.findById(message.account_id);
      if (!account) return { code: -1, msg: '邮箱账号不存在' };
      const mailConfig = getMailConfig();
      if (!mailConfig.cryptoKey) return { code: -1, msg: '未配置 mail.cryptoKey，无法读取内嵌图片' };

      const source = await fetchMessageByUid({
        account: {
          ...account,
          password: decrypt(account.auth_pass, mailConfig.cryptoKey),
        },
        folder: message.folder || 'INBOX',
        uid: message.uid,
      });
      if (!source) return { code: -1, msg: '邮件已不在邮箱服务器中，无法读取内嵌图片' };

      const parsed = await simpleParser(source, { skipTextToHtml: true, skipImageLinks: true });
      const attachments = parsed.attachments || [];
      const jobs = [];
      for (let i = 0; i < attachments.length && jobs.length < missing.length; i += 1) {
        const raw = attachments[i];
        const cid = cidKey(raw.cid);
        if (!cid) continue;
        const token = missing.find((item) => cidKey(item) === cid);
        if (!token) continue;
        if (!/^image\//i.test(String(raw.contentType || ''))) continue;
        if (!raw.content || raw.content.length > MAX_IMAGE_BYTES) continue;
        jobs.push({ raw, cid, index: i, filename: String(raw.filename || `inline-${i}`) });
      }

      // 并发上传，减少多张内嵌图时的等待时间
      const CONCURRENCY = 4;
      for (let start = 0; start < jobs.length; start += CONCURRENCY) {
        const chunk = jobs.slice(start, start + CONCURRENCY);
        await Promise.all(
          chunk.map(async (job) => {
            const upload = await vk.uploadFile({
              cloudPath: `mail-inline/${userInfo._id}/${message._id}/${job.index}-${safeName(job.filename)}`,
              fileContent: job.raw.content,
            });
            cacheMap[job.cid] = { cid: job.cid, file_id: upload.fileID };
            await vk.daoCenter.mailLogDao.write({
              user_id: userInfo._id,
              account_id: message.account_id,
              type: 'attachment',
              status: 'ok',
              message: `内嵌图片 ${job.filename}`,
              detail: upload.fileID,
            });
          })
        );
      }

      const nextCache = Object.keys(cacheMap).map((key) => cacheMap[key]);
      await vk.daoCenter.mailMessageDao.updateById({
        id: message._id,
        dataJson: { inline_images: nextCache },
      });

      urls = await resolveTempUrls(nextCache.map((item) => item.file_id).filter(Boolean));
    }

    const images = {};
    tokens.forEach((token) => {
      const item = cacheMap[cidKey(token)];
      const url = item && urls[item.file_id];
      if (url) images[token] = url;
    });

    return { code: 0, msg: '', images };
  },
};
