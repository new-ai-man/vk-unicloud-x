'use strict';

const { getMailConfig } = require('../util/config.js');
const { draftReply } = require('../util/ai.js');

module.exports = {
  /**
   * 用 AI 生成回复草稿（只生成，不发送）
   * @url mail/kh/messageDraft 前端调用的url参数地址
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

    const mailConfig = getMailConfig();
    try {
      const draft = await draftReply({
        message,
        instruction: data.instruction || '',
        config: mailConfig,
      });
      await vk.daoCenter.mailMessageDao.updateById({
        id: message._id,
        dataJson: { draft },
      });
      res.draft = draft;
    } catch (err) {
      return { code: -1, msg: err.message || 'AI 生成草稿失败' };
    }
    return res;
  },
};
