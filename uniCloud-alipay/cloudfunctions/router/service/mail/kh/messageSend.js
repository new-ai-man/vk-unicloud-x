'use strict';

const { getMailConfig } = require('../util/config.js');
const { decrypt } = require('../util/crypto.js');
const { sendReply } = require('../util/sender.js');

// 邮件头不允许换行，避免头注入
function cleanHeader(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

module.exports = {
  /**
   * 发送回复（手动确认后调用）
   * @url mail/kh/messageSend 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少邮件ID' };
    if (!String(data.text || '').trim()) return { code: -1, msg: '回复内容不能为空' };

    const message = await vk.daoCenter.mailMessageDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!message) return { code: -1, msg: '邮件不存在' };

    const account = await vk.daoCenter.mailAccountDao.findById(message.account_id);
    if (!account || account.user_id !== userInfo._id) return { code: -1, msg: '邮箱账号不存在' };

    const mailConfig = getMailConfig();
    if (!mailConfig.cryptoKey) return { code: -1, msg: '未配置 mail.cryptoKey' };

    let password;
    try {
      password = decrypt(account.auth_pass, mailConfig.cryptoKey);
    } catch (err) {
      return { code: -1, msg: err.message };
    }

    const to = cleanHeader(data.to || (message.from && message.from.address) || '');
    if (!to) return { code: -1, msg: '缺少收件人' };

    const self = String(account.email || '').toLowerCase();
    const originalFrom = String((message.from && message.from.address) || '').toLowerCase();
    const cc = new Set();
    if (data.replyAll) {
      for (const item of [...(message.to || []), ...(message.cc || [])]) {
        const address = String(item.address || '').toLowerCase();
        if (address && address !== self && address !== originalFrom) cc.add(address);
      }
    }
    if (data.cc) {
      String(data.cc)
        .split(',')
        .map(cleanHeader)
        .filter(Boolean)
        .forEach((item) => cc.add(item));
    }

    let subject = cleanHeader(data.subject);
    if (!subject) {
      subject = /^re:/i.test(message.subject || '') ? message.subject : `Re: ${message.subject || ''}`.trim();
    }

    const runtime = { ...account, password };
    let result;
    try {
      result = await sendReply({
        account: runtime,
        original: message,
        to,
        cc: [...cc],
        subject,
        text: data.text,
        html: data.html || '',
      });
    } catch (err) {
      await vk.daoCenter.mailLogDao.write({
        user_id: userInfo._id,
        account_id: account._id,
        type: 'send',
        status: 'error',
        message: '发送回复失败',
        detail: String(err && err.message ? err.message : err).slice(0, 1000),
      });
      return { code: -1, msg: err.message || '发送失败' };
    }

    await vk.daoCenter.mailMessageDao.updateById({
      id: message._id,
      dataJson: {
        status: 'read',
        reply: {
          status: 'sent',
          to,
          cc: [...cc],
          subject,
          at: Date.now(),
          message_id: result.messageId,
        },
      },
    });

    await vk.daoCenter.mailLogDao.write({
      user_id: userInfo._id,
      account_id: account._id,
      type: 'send',
      status: 'ok',
      message: `回复已发送：${subject}`,
      detail: `to=${to}`,
    });

    res.messageId = result.messageId;
    res.accepted = result.accepted;
    res.rejected = result.rejected;
    return res;
  },
};
