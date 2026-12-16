'use strict';

const { getMailConfig } = require('../util/config.js');
const { syncOlder } = require('../util/sync.js');

module.exports = {
  /**
   * 向更早的历史回溯同步指定邮箱（每次默认 20 封）
   * @url mail/kh/syncHistory 前端调用的url参数地址
   * @param {String} _id 账号ID
   * @param {Number} limit 本次最多拉取数量，默认 20，最大 30
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少账号ID' };

    const account = await vk.daoCenter.mailAccountDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!account) return { code: -1, msg: '账号不存在' };

    const mailConfig = getMailConfig();
    if (!mailConfig.cryptoKey) return { code: -1, msg: '未配置 mail.cryptoKey' };

    try {
      const summary = await syncOlder({
        vk,
        account,
        mailConfig,
        options: { count: Math.max(1, Math.min(Number(data.limit) || 20, 30)) },
      });
      if (summary.error) return { code: -1, msg: summary.error };
      res.summary = summary;
    } catch (err) {
      const message = String(err && err.message ? err.message : err).slice(0, 1000);
      await vk.daoCenter.mailAccountDao.updateById({
        id: account._id,
        dataJson: { status: 'error', last_error: message },
      });
      await vk.daoCenter.mailLogDao.write({
        user_id: userInfo._id,
        account_id: account._id,
        type: 'sync',
        status: 'error',
        message: '历史邮件同步失败',
        detail: message,
      });
      return { code: -1, msg: message };
    }
    return res;
  },
};
