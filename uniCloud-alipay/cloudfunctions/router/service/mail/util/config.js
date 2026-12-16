'use strict';

const createConfig = require('uni-config-center');

const DEFAULTS = {
  cryptoKey: '',
  aiGateway: {
    apiKey: '',
    model: 'chat',
    temperature: 0.2,
    maxTokens: 800,
    draftTemperature: 0.4,
    draftMaxTokens: 1200,
    maxPerRun: 10,
    budgetMs: 90000,
  },
  sync: {
    maxPerRun: 50,
    maxMessageBytes: 5242880,
    firstSyncCount: 20,
    historyPerRun: 20,
    folders: ['INBOX'],
  },
  // 附件只在用户点「打开」时临时缓存到云存储，超过 cacheDays 天由 mailCleanup 自动删除
  attachment: {
    cacheDays: 3,
    maxBytes: 15728640,
  },
  ai: {
    enabled: true,
    categories: ['客户咨询', '法院通知', '合同往来', '政策通知', '推广', '系统通知', '其他'],
    maxTextChars: 3000,
    // 单封邮件最多翻译多少字符，超出部分不翻译，避免一次请求过大
    translateMaxChars: 6000,
  },
};

/**
 * 读取 uni-config-center 中的邮件配置，缺失字段用默认值补齐
 */
function getMailConfig() {
  let userConfig = {};
  try {
    const center = createConfig({ pluginId: 'mail' });
    userConfig = center.config() || {};
  } catch (err) {
    console.error('读取 mail/config.json 失败，使用默认配置', err);
  }
  return {
    ...DEFAULTS,
    ...userConfig,
    aiGateway: { ...DEFAULTS.aiGateway, ...(userConfig.aiGateway || {}) },
    sync: { ...DEFAULTS.sync, ...(userConfig.sync || {}) },
    attachment: { ...DEFAULTS.attachment, ...(userConfig.attachment || {}) },
    ai: { ...DEFAULTS.ai, ...(userConfig.ai || {}) },
  };
}

/**
 * 解析网关访问密钥。
 * 优先读云函数环境变量 AI_GATEWAY_KEY，其次读 mail/config.json 的 aiGateway.apiKey。
 * 这个密钥是网关自己的访问控制，不是上游模型供应商的 key。
 */
function resolveGatewayKey(config) {
  const envKey = typeof process !== 'undefined' && process.env ? process.env.AI_GATEWAY_KEY : '';
  return String(envKey || (config && config.aiGateway && config.aiGateway.apiKey) || '').trim();
}

module.exports = {
  getMailConfig,
  resolveGatewayKey,
};
