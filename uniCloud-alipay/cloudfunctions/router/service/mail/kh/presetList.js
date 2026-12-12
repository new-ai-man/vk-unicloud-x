'use strict';

const { listPresets } = require('../util/presets.js');
const { getMailConfig, resolveGatewayKey } = require('../util/config.js');

module.exports = {
  /**
   * 获取邮箱服务商预设和 AI 分类
   * @url mail/kh/presetList 前端调用的url参数地址
   */
  main: async (event) => {
    const res = { code: 0, msg: '' };
    const mailConfig = getMailConfig();
    res.presets = listPresets();
    res.categories = mailConfig.ai.categories;
    res.aiEnabled = Boolean(resolveGatewayKey(mailConfig));
    res.aiModel = mailConfig.aiGateway.model || 'chat';
    return res;
  },
};
