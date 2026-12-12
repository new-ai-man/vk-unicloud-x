'use strict';

const { resolveGatewayKey } = require('./config');

const FALLBACK_CATEGORY = '其他';
const PRIORITIES = ['high', 'normal', 'low'];

function numberOr(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function getUniCloud() {
  try {
    return typeof uniCloud !== 'undefined' ? uniCloud : null;
  } catch (err) {
    return null;
  }
}

function parseJson(text) {
  const raw = String(text || '').trim();
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1].trim() : raw;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('AI 返回内容不是 JSON');
  return JSON.parse(body.slice(start, end + 1));
}

function truncate(value, limit) {
  const text = String(value || '');
  return text.length > limit ? text.slice(0, limit) : text;
}

async function chat({ config, messages, temperature = 0.2, maxTokens = 800 }) {
  const gateway = config.aiGateway || {};
  const apiKey = resolveGatewayKey(config);
  if (!apiKey) {
    throw new Error('未配置 AI 网关密钥（云函数环境变量 AI_GATEWAY_KEY，或 mail.aiGateway.apiKey）');
  }
  const uniCloudRef = getUniCloud();
  if (!uniCloudRef || typeof uniCloudRef.callFunction !== 'function') {
    throw new Error('当前环境不支持 uniCloud.callFunction');
  }

  const baseData = {
    apiKey,
    action: 'chat',
    model: gateway.model || 'chat',
    messages,
    temperature,
    max_tokens: maxTokens,
  };

  const call = async (jsonMode) => {
    const data = { ...baseData };
    if (jsonMode) data.response_format = { type: 'json_object' };
    const res = await uniCloudRef.callFunction({ name: 'ai-gateway', data });
    const result = res && res.result;
    if (!result) throw new Error('AI 网关没有返回结果');
    if (result.code !== 0) throw new Error(`AI 网关错误 ${result.code}: ${result.message || ''}`);
    const content = result.data && result.data.content;
    if (!content) throw new Error('AI 返回内容为空');
    return { content, usage: (result.data && result.data.usage) || null, model: result.data && result.data.model };
  };

  try {
    return await call(true);
  } catch (err) {
    // 部分上游不支持 response_format，去掉后重试一次
    if (!/4008|4009|response_format|json_object/i.test(String(err && err.message))) throw err;
    return await call(false);
  }
}

function normalizeAnalysis(json, categories) {
  const category = categories.includes(json.category) ? json.category : FALLBACK_CATEGORY;
  const priority = PRIORITIES.includes(json.priority) ? json.priority : 'normal';
  const summary = truncate(String(json.summary || '').trim(), 120);
  const need_reply = Boolean(json.need_reply);
  const tags = Array.isArray(json.tags)
    ? json.tags
        .map((item) => String(item || '').trim())
        .filter(Boolean)
        .slice(0, 3)
        .map((item) => truncate(item, 20))
    : [];
  let confidence = Number(json.confidence);
  if (!Number.isFinite(confidence)) confidence = 0;
  confidence = Math.min(1, Math.max(0, confidence));
  return { category, priority, summary, need_reply, tags, confidence };
}

/**
 * 分析一封邮件，输出固定结构
 */
async function analyzeMail(message, config) {
  const categories = config.ai.categories || [];
  const maxChars = Number(config.ai.maxTextChars) || 3000;
  const from = message.from || {};
  const system = [
    '你是一名邮件助理，负责帮律师整理收件箱。',
    '只输出 JSON，不要输出解释或 Markdown 代码块。',
    'JSON 字段：category（必须从给定分类中选择）、priority（high/normal/low）、summary（不超过60字的中文摘要）、need_reply（是否需要回复，布尔值）、tags（最多3个短标签）、confidence（0到1的小数）。',
    `可选分类：${categories.join('、')}`,
  ].join('\n');
  const user = [
    `发件人：${from.name || ''} <${from.address || ''}>`,
    `主题：${message.subject || '(无主题)'}`,
    `时间：${message.date ? new Date(message.date).toISOString() : ''}`,
    '',
    '正文：',
    truncate(message.text || message.preview || '', maxChars),
  ].join('\n');

  const result = await chat({
    config,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: numberOr(config.aiGateway.temperature, 0.2),
    maxTokens: numberOr(config.aiGateway.maxTokens, 800),
  });
  const json = parseJson(result.content);
  return {
    ai: {
      ...normalizeAnalysis(json, categories),
      model: result.model || '',
      analyzed_at: Date.now(),
    },
    usage: result.usage,
  };
}

/**
 * 起草一封回复
 */
async function draftReply({ message, instruction = '', config }) {
  const from = message.from || {};
  const system = [
    '你是一名律师的邮件助理，负责起草中文回信。',
    '要求：语气专业、简洁；不编造事实；不确定的信息用 [待确认] 标注；不承诺具体的法律结论或时间。',
    '只输出 JSON，不要输出解释或 Markdown 代码块。',
    'JSON 字段：subject（邮件标题）、text（正文纯文本）。',
  ].join('\n');
  const user = [
    `原邮件发件人：${from.name || ''} <${from.address || ''}>`,
    `原邮件主题：${message.subject || '(无主题)'}`,
    message.ai && message.ai.summary ? `AI 摘要：${message.ai.summary}` : '',
    '',
    '原邮件正文：',
    truncate(message.text || message.preview || '', 4000),
    '',
    instruction ? `补充要求：${instruction}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const result = await chat({
    config,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: numberOr(config.aiGateway.draftTemperature, 0.4),
    maxTokens: numberOr(config.aiGateway.draftMaxTokens, 1200),
  });
  const json = parseJson(result.content);
  const text = truncate(String(json.text || json.content || '').trim(), 8000);
  if (!text) throw new Error('AI 没有生成回复正文');
  return {
    subject: truncate(String(json.subject || '').replace(/[\r\n]+/g, ' ').trim(), 200) || `Re: ${message.subject || ''}`.trim(),
    text,
    model: result.model || '',
    generated_at: Date.now(),
  };
}

module.exports = {
  analyzeMail,
  draftReply,
  parseJson,
};
