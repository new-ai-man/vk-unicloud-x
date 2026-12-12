'use strict';

const sanitizeHtml = require('sanitize-html');

// 邮件常见的展示型标签；脚本、表单、iframe 等一律不允许
const ALLOWED_TAGS = sanitizeHtml.defaults.allowedTags.concat([
  'html',
  'head',
  'body',
  'style',
  'center',
  'font',
  'img',
  'table',
  'tbody',
  'thead',
  'tfoot',
  'tr',
  'td',
  'th',
  'colgroup',
  'col',
]);

const ALLOWED_ATTRIBUTES = {
  '*': ['style', 'class', 'id', 'align', 'valign', 'width', 'height', 'bgcolor', 'color', 'face', 'size', 'dir', 'lang'],
  a: ['href', 'name', 'target', 'rel'],
  img: ['src', 'alt', 'title', 'width', 'height', 'style', 'class', 'border', 'decoding'],
  table: ['border', 'cellpadding', 'cellspacing', 'width', 'bgcolor', 'align', 'style', 'class'],
  td: ['colspan', 'rowspan', 'width', 'height', 'bgcolor', 'align', 'valign', 'style', 'class'],
  th: ['colspan', 'rowspan', 'width', 'height', 'bgcolor', 'align', 'valign', 'style', 'class'],
};

const SANITIZE_OPTIONS = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: ALLOWED_ATTRIBUTES,
  allowedSchemes: ['http', 'https', 'mailto', 'cid', 'data'],
  allowProtocolRelative: false,
  // 邮件内容只在无脚本的 iframe 中渲染；<style> 是还原邮件排版的必要部分
  allowVulnerableTags: true,
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, target: '_blank', rel: 'noopener noreferrer' },
    }),
    img: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, decoding: 'async' },
    }),
  },
};

/**
 * 清洗邮件 HTML：去掉脚本、表单和事件属性，保留邮件排版标签与内联样式
 */
function sanitizeMailHtml(html) {
  return sanitizeHtml(String(html || ''), SANITIZE_OPTIONS);
}

module.exports = {
  sanitizeMailHtml,
};
