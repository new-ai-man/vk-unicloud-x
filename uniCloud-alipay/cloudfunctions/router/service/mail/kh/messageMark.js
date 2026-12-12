'use strict';

const ALLOWED_STATUS = ['unread', 'read', 'archived'];

module.exports = {
  /**
   * 修改邮件状态或星标
   * @url mail/kh/messageMark 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少邮件ID' };

    const dataJson = {};
    if (data.status !== undefined) {
      if (!ALLOWED_STATUS.includes(data.status)) return { code: -1, msg: '状态不合法' };
      dataJson.status = data.status;
    }
    if (data.starred !== undefined) dataJson.starred = Boolean(data.starred);
    if (!Object.keys(dataJson).length) return { code: -1, msg: '没有需要修改的内容' };

    const num = await vk.daoCenter.mailMessageDao.update({
      whereJson: { _id: data._id, user_id: userInfo._id },
      dataJson,
    });
    if (!num) return { code: -1, msg: '邮件不存在' };
    return res;
  },
};
