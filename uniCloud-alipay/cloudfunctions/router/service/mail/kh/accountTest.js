'use strict';

const { getMailConfig } = require('../util/config.js');
const { resolveAccountInput } = require('../util/presets.js');
const { decrypt } = require('../util/crypto.js');
const { testImap } = require('../util/imap.js');
const { testSmtp } = require('../util/sender.js');

module.exports = {
  /**
   * 测试邮箱连接（IMAP + SMTP）
   * @url mail/kh/accountTest 前端调用的url参数地址
   * @param {String} _id 已保存的账号ID；传了就不需要再传授权码
   * @param {String} email 邮箱地址
   * @param {String} auth_pass 授权码
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };

    const mailConfig = getMailConfig();
    let account = null;
    if (data._id) {
      account = await vk.daoCenter.mailAccountDao.findByWhereJson({
        _id: data._id,
        user_id: userInfo._id,
      });
      if (!account) return { code: -1, msg: '账号不存在' };
    }

    let password = String(data.auth_pass || '').trim();
    if (!password && account) {
      if (!mailConfig.cryptoKey) return { code: -1, msg: '未配置 mail.cryptoKey' };
      try {
        password = decrypt(account.auth_pass, mailConfig.cryptoKey);
      } catch (err) {
        return { code: -1, msg: err.message };
      }
    }
    if (!password) return { code: -1, msg: '授权码不能为空' };

    let input;
    try {
      input = resolveAccountInput({
        email: data.email || (account && account.email),
        provider: data.provider || (account && account.provider),
        imap: data.imap || (account && account.imap),
        smtp: data.smtp || (account && account.smtp),
        auth_user: data.auth_user || (account && account.auth_user),
        auth_pass: password,
      });
    } catch (err) {
      return { code: -1, msg: err.message };
    }

    const runtime = {
      email: input.email,
      imap: input.imap,
      smtp: input.smtp,
      auth_user: input.auth_user,
      password,
    };
    const [imap, smtp] = await Promise.all([testImap(runtime), testSmtp(runtime)]);
    const ok = Boolean(imap.ok && smtp.ok);

    if (account) {
      const dataJson = { last_test_at: Date.now() };
      if (ok) {
        dataJson.status = 'active';
        dataJson.last_error = '';
      }
      await vk.daoCenter.mailAccountDao.updateById({ id: account._id, dataJson });
    }

    res.ok = ok;
    res.imap = imap;
    res.smtp = smtp;
    return res;
  },
};
