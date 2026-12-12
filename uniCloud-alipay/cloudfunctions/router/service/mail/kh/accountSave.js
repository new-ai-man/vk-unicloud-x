'use strict';

const { getMailConfig } = require('../util/config.js');
const { resolveAccountInput } = require('../util/presets.js');
const { encrypt } = require('../util/crypto.js');

module.exports = {
  /**
   * 新增或修改邮箱账号
   * @url mail/kh/accountSave 前端调用的url参数地址
   * @param {String} _id 传了表示修改
   * @param {String} email 邮箱地址
   * @param {String} auth_pass 授权码，修改时留空表示不修改
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk, _ } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };

    const mailConfig = getMailConfig();
    if (!data.auth_pass && !data._id) return { code: -1, msg: '授权码不能为空' };

    let existing = null;
    if (data._id) {
      existing = await vk.daoCenter.mailAccountDao.findByWhereJson({
        _id: data._id,
        user_id: userInfo._id,
      });
      if (!existing) return { code: -1, msg: '账号不存在' };
    }

    let input;
    try {
      input = resolveAccountInput({
        email: data.email || (existing && existing.email),
        name: data.name !== undefined ? data.name : existing && existing.name,
        provider: data.provider || (existing && existing.provider),
        imap: data.imap || (existing && existing.imap),
        smtp: data.smtp || (existing && existing.smtp),
        auth_user: data.auth_user || (existing && existing.auth_user),
        auth_pass: data.auth_pass || 'placeholder',
      });
    } catch (err) {
      return { code: -1, msg: err.message };
    }

    const dupWhere = { user_id: userInfo._id, email: input.email };
    if (existing) dupWhere._id = _.neq(existing._id);
    const dup = await vk.daoCenter.mailAccountDao.count(dupWhere);
    if (dup > 0) return { code: -1, msg: '该邮箱已添加过' };

    const changed =
      existing &&
      (existing.email !== input.email ||
        existing.imap.host !== input.imap.host ||
        existing.auth_user !== input.auth_user);

    const doc = {
      email: input.email,
      name: input.name,
      provider: input.provider,
      imap: input.imap,
      smtp: input.smtp,
      auth_user: input.auth_user,
      ai_enabled: data.ai_enabled !== undefined ? Boolean(data.ai_enabled) : existing ? existing.ai_enabled !== false : true,
    };

    if (data.auth_pass) {
      if (!mailConfig.cryptoKey) {
        return { code: -1, msg: '未配置 mail.cryptoKey，无法加密授权码' };
      }
      doc.auth_pass = encrypt(data.auth_pass, mailConfig.cryptoKey);
    }
    if (changed) {
      doc.sync_state = [];
      doc.status = 'active';
      doc.last_error = '';
    }

    if (existing) {
      await vk.daoCenter.mailAccountDao.updateById({ id: existing._id, dataJson: doc });
      res._id = existing._id;
    } else {
      res._id = await vk.daoCenter.mailAccountDao.add({
        ...doc,
        user_id: userInfo._id,
        status: 'active',
        sync_state: [],
        last_sync_at: 0,
        last_error: '',
      });
    }
    return res;
  },
};
