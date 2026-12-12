'use strict';

const { getMailConfig } = require('../util/config.js');
const { syncAccount } = require('../util/sync.js');

module.exports = {
  /**
   * 立即同步指定邮箱（客户端单次上限 180 秒，默认只拉 10 封）
   * @url mail/kh/syncNow 前端调用的url参数地址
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
      const summary = await syncAccount({
        vk,
        account,
        mailConfig,
        limits: {
          ...mailConfig.sync,
          maxPerRun: Math.max(1, Math.min(Number(data.limit) || 10, 30)),
        },
      });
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
        message: '手动同步失败',
        detail: message,
      });
      return { code: -1, msg: message };
    }
    return res;
  },
};
