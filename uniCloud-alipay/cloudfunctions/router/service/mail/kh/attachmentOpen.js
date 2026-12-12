'use strict';

const { simpleParser } = require('mailparser');
const { decrypt } = require('../util/crypto');
const { getMailConfig } = require('../util/config');
const { fetchMessageByUid } = require('../util/imap');

function safeName(name) {
  const text = String(name || 'attachment')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .slice(0, 80);
  return text || 'attachment';
}

async function resolveTempUrl(fileID) {
  if (!fileID) return '';
  const res = await uniCloud.getTempFileURL({ fileList: [fileID] });
  const item = (res.fileList || [])[0] || {};
  return item.tempFileURL || '';
}

module.exports = {
  /**
   * 打开附件：已上传过的直接返回临时链接，否则从 IMAP 拉取原邮件并上传云存储
   * @url mail/kh/attachmentOpen 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少邮件ID' };

    const index = Number(data.index);
    if (!Number.isInteger(index) || index < 0) return { code: -1, msg: '附件序号不正确' };

    const message = await vk.daoCenter.mailMessageDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!message) return { code: -1, msg: '邮件不存在' };

    const attachments = Array.isArray(message.attachments) ? message.attachments : [];
    const file = attachments[index];
    if (!file) return { code: -1, msg: '附件不存在' };

    if (file.file_id) {
      const url = await resolveTempUrl(file.file_id);
      if (url) {
        return {
          ...res,
          url,
          fileID: file.file_id,
          filename: file.filename,
          contentType: file.type,
          size: Number(file.size || 0),
        };
      }
    }

    const account = await vk.daoCenter.mailAccountDao.findById(message.account_id);
    if (!account) return { code: -1, msg: '邮箱账号不存在' };

    const mailConfig = getMailConfig();
    if (!mailConfig.cryptoKey) return { code: -1, msg: '未配置 mail.cryptoKey，无法读取附件' };

    const source = await fetchMessageByUid({
      account: {
        ...account,
        password: decrypt(account.auth_pass, mailConfig.cryptoKey),
      },
      folder: message.folder || 'INBOX',
      uid: message.uid,
    });
    if (!source) return { code: -1, msg: '邮件已不在邮箱服务器中，无法读取附件' };

    const parsed = await simpleParser(source, { skipTextToHtml: true, skipImageLinks: true });
    const raw = (parsed.attachments || [])[index];
    if (!raw || !raw.content) return { code: -1, msg: '附件内容读取失败' };

    const size = Number(raw.size || raw.content.length || 0);
    const maxBytes = Math.max(1024, Number(mailConfig.attachment.maxBytes) || 15728640);
    if (size > maxBytes) return { code: -1, msg: '附件过大，暂不支持在线打开' };

    const filename = String(raw.filename || file.filename || 'attachment');
    const upload = await vk.uploadFile({
      cloudPath: `mail-attachment/${userInfo._id}/${message._id}/${index}-${safeName(filename)}`,
      fileContent: raw.content,
    });
    const url = await resolveTempUrl(upload.fileID);
    if (!url) return { code: -1, msg: '附件上传成功，但临时链接获取失败' };

    // 记录缓存文件，mailCleanup 会按 cacheDays 自动删除，避免云存储长期堆积
    await vk.daoCenter.mailLogDao.write({
      user_id: userInfo._id,
      account_id: message.account_id,
      type: 'attachment',
      status: 'ok',
      message: filename,
      detail: upload.fileID,
    });

    attachments[index] = { ...file, file_id: upload.fileID };
    await vk.daoCenter.mailMessageDao.updateById({
      id: message._id,
      dataJson: { attachments },
    });

    return {
      ...res,
      url,
      fileID: upload.fileID,
      filename,
      contentType: String(raw.contentType || file.type || ''),
      size,
    };
  },
};
