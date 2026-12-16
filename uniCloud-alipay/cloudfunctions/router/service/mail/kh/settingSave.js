'use strict';

const { saveAiSettings } = require('../util/settings.js');

module.exports = {
  /**
   * 保存用户级 AI 功能开关
   * @url mail/kh/settingSave 前端调用的url参数地址
   * @param {Object} ai 形如 { analysis, summary, translate, draft } 的布尔开关
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data.ai || typeof data.ai !== 'object') return { code: -1, msg: '缺少 ai 配置' };
    res.ai = await saveAiSettings(vk, userInfo._id, data.ai);
    return res;
  },
};
