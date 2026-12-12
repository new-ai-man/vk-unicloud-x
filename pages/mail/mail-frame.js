const FRAME_CSS = [
  // 邮件自带排版：固定浅色渲染，避免系统深色把未设颜色的正文变成白字
  'html{color-scheme:light;overflow-x:auto;overflow-y:hidden}',
  'html,body{margin:0;padding:0;background-color:Canvas;color:CanvasText}',
  'body{padding:12px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Heiti SC","Helvetica Neue",Arial,sans-serif;font-size:16px;line-height:1.7;word-break:break-word;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch}',
  'img{max-width:100% !important;height:auto !important}',
  'img[src^="cid:"]{visibility:hidden}',
  'img[data-mail-blocked]{visibility:hidden}',
  'table{max-width:100% !important}',
  'a{color:LinkText}',
].join('');

// 营销邮件默认隐藏远程图片，保留 cid 内嵌图和占位布局
export function stripRemoteImages(html) {
  return String(html || '').replace(/<img\b[^>]*>/gi, (tag) => {
    if (/src\s*=\s*["']cid:/i.test(tag)) return tag;
    return tag
      .replace(/\s(src|srcset)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/<img/i, '<img data-mail-blocked="1"');
  });
}

// cid 归一化：去掉前缀、尖括号并解码，保证 HTML 与缓存里的键能对上
export function cidKey(value) {
  let text = String(value || '')
    .trim()
    .replace(/^cid:/i, '')
    .replace(/^<|>$/g, '');
  try {
    text = decodeURIComponent(text);
  } catch (e) {
    // 保持原值
  }
  return text.toLowerCase();
}

// 去掉脚本、表单和事件属性，只保留展示型 HTML
export function sanitizeMailHtml(html) {
  return String(html || '')
    .replace(/<(script|iframe|object|embed|form|input|button|link|meta)[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|form|input|button|link|meta)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

// rich-text 不支持 style/head，需要去掉，避免把 CSS 源码当正文渲染
export function sanitizeMailRichHtml(html) {
  return sanitizeMailHtml(html)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<head[\s\S]*?<\/head>/gi, '')
    .replace(/<\/?(html|body)[^>]*>/gi, '');
}

// 暗色主题：整体反色再对图片反向补偿，保留邮件设计的同时融入深色界面
export const MAIL_DARK_CSS = [
  'html{background-color:#ffffff;filter:invert(1) hue-rotate(180deg);scrollbar-width:thin}',
  'img,video,picture,svg,canvas{filter:invert(1) hue-rotate(180deg)}',
  '::-webkit-scrollbar{width:0 !important;height:4px !important}',
  '::-webkit-scrollbar-thumb{background-color:rgba(128,128,128,0.55);border-radius:2px}',
  '::-webkit-scrollbar-track{background-color:transparent}',
].join('');

// 生成 iframe 文档：注入 base、基础排版和图片自适应，尽量保留邮件原样式
export function buildMailDocument(html, dark = false) {
  const clean = sanitizeMailHtml(html);
  const inject = `<meta charset="utf-8"><base target="_blank"><style>${FRAME_CSS}${dark ? MAIL_DARK_CSS : ''}</style>`;
  if (/<html[\s>]/i.test(clean)) {
    if (/<head[\s>]/i.test(clean)) {
      return clean.replace(/<head([^>]*)>/i, `<head$1>${inject}`);
    }
    return clean.replace(/<html([^>]*)>/i, `<html$1><head>${inject}</head>`);
  }
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">${inject}</head><body>${clean}</body></html>`;
}

export function escapeRegExp(text) {
  return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
