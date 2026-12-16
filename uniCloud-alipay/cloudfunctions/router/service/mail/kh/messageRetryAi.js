'use strict';

const { getMailSettings, isAiOn } = require('../util/settings.js');

module.exports = {
  /**
   * 把邮件重新放入 AI 分析队列
   * @url mail/kh/messageRetryAi 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少邮件ID' };

    const message = await vk.daoCenter.mailMessageDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!message) return { code: -1, msg: '邮件不存在' };
    if (message.ai_status === 'analyzing') return { code: -1, msg: '正在分析中，请稍后再试' };

    const settings = await getMailSettings(vk, userInfo._id);
    if (!isAiOn(settings, 'analysis')) return { code: -1, msg: 'AI 分析已关闭，可在「邮箱设置 - AI 功能」中开启' };

    await vk.daoCenter.mailMessageDao.updateById({
      id: message._id,
      dataJson: { ai_status: 'pending', ai_error: '', ai_attempts: 0 },
    });
    return res;
  },
};
