'use strict';

const { getMailSettings } = require('../util/settings.js');

module.exports = {
  /**
   * 读取用户级邮件设置（AI 功能开关）
   * @url mail/kh/settingGet 前端调用的url参数地址
   */
  main: async (event) => {
    const { userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    res.settings = await getMailSettings(vk, userInfo._id);
    return res;
  },
};
