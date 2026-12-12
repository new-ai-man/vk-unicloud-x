'use strict';

const crypto = require('node:crypto');
const { simpleParser } = require('mailparser');

const TEXT_LIMIT = 20000;
const HTML_LIMIT = 60000;
const PREVIEW_LIMIT = 200;

function truncate(value, limit) {
  const text = String(value || '');
  return text.length > limit ? `${text.slice(0, limit)}\n...[已截断]` : text;
}

function fromCodePoint(code) {
  return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
}

function decodeEntities(text) {
  return String(text || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => fromCodePoint(Number(num)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function htmlToText(html) {
  return decodeEntities(
    String(html || '')
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function pickAddress(item) {
  if (!item) return { name: '', address: '' };
  return {
    name: String(item.name || '').trim(),
    address: String(item.address || '').trim().toLowerCase(),
  };
}

function pickAddressList(field) {
  if (!field) return [];
  const list = Array.isArray(field.value) ? field.value : [field];
  return list.map(pickAddress).filter((item) => item.address);
}

function normalizeMessageIds(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((item) => String(item || '').trim()).filter(Boolean);
  return String(value).split(/\s+/).map((item) => item.trim()).filter(Boolean);
}

function fallbackMessageId(source) {
  const hash = crypto.createHash('sha1').update(source).digest('hex');
  return `<local-${hash}@mail.local>`;
}

function headerValue(headers, name) {
  if (!headers || typeof headers.get !== 'function') return '';
  const value = headers.get(name);
  if (Array.isArray(value)) return value.join(' ');
  return String(value || '');
}

/**
 * 解析一封原始邮件
 * @param {Buffer} source 原始 RFC822 内容
 * @returns {Promise<Object>} 入库用的标准结构
 */
async function parseMail(source) {
  const parsed = await simpleParser(source, {
    skipTextToHtml: true,
    skipImageLinks: true,
  });

  const messageId = String(parsed.messageId || '').trim() || fallbackMessageId(source);
  const inReplyTo = String(parsed.inReplyTo || '').trim();
  const references = normalizeMessageIds(parsed.references);
  const html = parsed.html || '';
  const text = String(parsed.text || '').trim() || htmlToText(html);
  const attachments = (parsed.attachments || []).map((item) => ({
    filename: String(item.filename || '未命名附件'),
    size: Number(item.size || 0),
    type: String(item.contentType || ''),
  }));
  const from = pickAddress(parsed.from && parsed.from.value && parsed.from.value[0]);
  const replyTo = pickAddress(parsed.replyTo && parsed.replyTo.value && parsed.replyTo.value[0]);
  const autoSubmitted = headerValue(parsed.headers, 'auto-submitted');
  const precedence = headerValue(parsed.headers, 'precedence');

  return {
    message_id: messageId,
    thread_id: references[0] || inReplyTo || messageId,
    in_reply_to: inReplyTo,
    references,
    from,
    to: pickAddressList(parsed.to),
    cc: pickAddressList(parsed.cc),
    reply_to: replyTo,
    subject: String(parsed.subject || '').trim(),
    date: parsed.date instanceof Date && !Number.isNaN(parsed.date.getTime()) ? parsed.date.getTime() : Date.now(),
    size: Buffer.byteLength(source),
    text: truncate(text, TEXT_LIMIT),
    html: truncate(html, HTML_LIMIT),
    preview: text.replace(/\s+/g, ' ').slice(0, PREVIEW_LIMIT),
    has_attachments: attachments.length > 0,
    attachments,
    is_auto: Boolean(autoSubmitted) || /^(bulk|auto_reply|junk)$/i.test(precedence),
  };
}

module.exports = {
  parseMail,
  htmlToText,
  normalizeMessageIds,
};
