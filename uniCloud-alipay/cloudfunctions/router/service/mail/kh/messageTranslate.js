'use strict';

const { getMailConfig } = require('../util/config.js');
const { translateSegments } = require('../util/ai.js');
const { getMailSettings, isAiOn } = require('../util/settings.js');

const MAX_SEGMENTS = 40;
const MAX_SEGMENT_CHARS = 1200;

/**
 * 把正文切成段落：优先按空行分段，超长段落按长度再切
 */
function buildSegments(text, maxChars) {
  const cleaned = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];
  const segments = [];
  let used = 0;
  for (const paragraph of cleaned.split(/\n{2,}/)) {
    if (used >= maxChars || segments.length >= MAX_SEGMENTS) break;
    const value = paragraph.replace(/[ \t]+\n/g, '\n').trim();
    if (!value) continue;
    const parts = value.length > MAX_SEGMENT_CHARS ? value.match(/[\s\S]{1,1200}/g) || [value] : [value];
    for (const part of parts) {
      if (used >= maxChars || segments.length >= MAX_SEGMENTS) break;
      const piece = part.slice(0, maxChars - used).trim();
      if (!piece) continue;
      segments.push(piece);
      used += piece.length;
    }
  }
  return segments;
}

module.exports = {
  /**
   * 按需翻译邮件正文，结果缓存在 message.translation
   * @url mail/kh/messageTranslate 前端调用的url参数地址
   * @param {String} _id 邮件ID
   * @param {Boolean} force 传 true 时忽略缓存重新翻译
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少邮件ID' };

    const message = await vk.daoCenter.mailMessageDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!message) return { code: -1, msg: '邮件不存在' };

    const settings = await getMailSettings(vk, userInfo._id);
    if (!isAiOn(settings, 'translate')) return { code: -1, msg: 'AI 翻译已关闭，可在「邮箱设置 - AI 功能」中开启' };

    const mailConfig = getMailConfig();
    if (mailConfig.ai.enabled === false) return { code: -1, msg: '邮箱 AI 功能未启用' };

    const maxChars = Math.max(500, Number(mailConfig.ai.translateMaxChars) || 6000);
    const source = String(message.text || message.preview || '');
    const segments = buildSegments(source, maxChars);
    if (!segments.length) return { code: -1, msg: '这封邮件没有可翻译的正文' };

    const cached = message.translation;
    const cacheValid =
      cached &&
      Array.isArray(cached.segments) &&
      Array.isArray(cached.source_segments) &&
      cached.segments.length === segments.length &&
      cached.source_segments.length === segments.length;
    if (data.force !== true && cacheValid) {
      return { code: 0, msg: '', translation: cached, cached: true };
    }

    try {
      const result = await translateSegments({ segments, config: mailConfig });
      const translation = {
        lang: result.lang || '',
        target_lang: 'zh',
        source_segments: segments,
        segments: result.segments,
        model: result.model || '',
        truncated: source.length > maxChars || segments.length >= MAX_SEGMENTS,
        translated_at: Date.now(),
      };
      await vk.daoCenter.mailMessageDao.updateById({
        id: message._id,
        dataJson: { translation },
      });
      return { code: 0, msg: '', translation };
    } catch (err) {
      const detail = String(err && err.message ? err.message : err).slice(0, 500);
      await vk.daoCenter.mailLogDao.write({
        user_id: userInfo._id,
        account_id: message.account_id,
        type: 'ai',
        status: 'error',
        message: '邮件翻译失败',
        detail,
      });
      return { code: -1, msg: detail || '翻译失败' };
    }
  },
};
