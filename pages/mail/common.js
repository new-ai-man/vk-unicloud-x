export function formatMailDate(value) {
  const timestamp = Number(value || 0);
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const pad = (num) => (num < 10 ? `0${num}` : String(num));
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (date.getFullYear() === now.getFullYear()) return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatMailTime(value) {
  const timestamp = Number(value || 0);
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const pad = (num) => (num < 10 ? `0${num}` : String(num));
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromText(message) {
  const from = message && message.from;
  if (!from) return '未知发件人';
  return from.name || from.address || '未知发件人';
}

export function addressText(message) {
  const from = message && message.from;
  if (!from) return '';
  if (from.name && from.address) return `${from.name} <${from.address}>`;
  return from.address || from.name || '';
}

// 邮件正文归一化：去掉开头重复标题、每行缩进和邮件模板重复的尾部内容
function compactMailText(value) {
  return String(value || '')
    .replace(/[\s\u00a0\u200b\ufeff]+/g, '')
    .replace(/[“”"']/g, '')
    .toLowerCase();
}

function mailBigrams(text) {
  const set = new Set();
  for (let i = 0; i < text.length - 1; i += 1) set.add(text.slice(i, i + 2));
  return set;
}

// 邮件模板的重复段落常有细微用字差异，用包含关系或二元组相似度判断
function similarMailLine(left, right) {
  const a = compactMailText(left);
  const b = compactMailText(right);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const min = Math.min(a.length, b.length);
  if (min < 8 || Math.abs(a.length - b.length) > Math.max(8, min * 0.25)) return false;
  const setA = mailBigrams(a);
  const setB = mailBigrams(b);
  let intersect = 0;
  setA.forEach((item) => {
    if (setB.has(item)) intersect += 1;
  });
  const union = setA.size + setB.size - intersect;
  return union > 0 && intersect / union >= 0.7;
}

export function formatMailBody(text, subject) {
  const raw = String(text || '').replace(/\r\n?/g, '\n');
  const subjectKey = compactMailText(String(subject || '').trim());

  // 去掉正文开头重复出现的标题（可能重复多次，且引号、空格可能与标题字段不同）
  let source = raw;
  for (let round = 0; round < 3 && subjectKey; round += 1) {
    let key = '';
    let cut = -1;
    for (let i = 0; i < source.length; i += 1) {
      const ch = source[i];
      if (/[\s\u00a0\u200b\ufeff“”"']/.test(ch)) continue;
      key += ch.toLowerCase();
      if (key.length >= subjectKey.length) {
        cut = i + 1;
        break;
      }
    }
    if (cut < 0 || key !== subjectKey) break;
    source = source.slice(cut).replace(/^[\s\u00a0]+/, '');
  }

  // 逐行去掉缩进并压缩行内空白
  const lines = source.split('\n').map((line) => line.replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, '').replace(/[ \t\u00a0]{2,}/g, ' '));
  const indexList = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i]) indexList.push(i);
  }
  const count = indexList.length;

  // 邮件模板常把 preheader 和正文一起产出：从某一分段开始重复前面内容时，只保留前半段
  for (let j = 3; j <= count - 3; j += 1) {
    let matched = true;
    for (let i = j; i < count; i += 1) {
      if (!similarMailLine(lines[indexList[i]], lines[indexList[i - j]])) {
        matched = false;
        break;
      }
    }
    if (matched) {
      return lines.slice(0, indexList[j]).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// 去掉 HTML 标签并还原常见实体，用于链接文字
export function decodeHtmlText(value) {
  return String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// 提取邮件里的超链接，HTML 链接优先，再补充纯文本里的 URL
export function extractMailLinks(html, text) {
  const links = [];
  const seen = {};
  const push = (url, label) => {
    let target = String(url || '').trim().replace(/[),.;!?，。；！？]+$/, '');
    if (!/^https?:\/\//i.test(target) && !/^mailto:/i.test(target)) return;
    if (links.length >= 20) return;
    const key = target.toLowerCase();
    if (seen[key]) return;
    seen[key] = true;
    const display = target.replace(/^mailto:/i, '').replace(/^https?:\/\//i, '').slice(0, 80);
    links.push({ url: target, label: (label || display).slice(0, 60), display });
  };

  const source = String(html || '');
  const anchorRe = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorRe.exec(source))) {
    push(match[1], decodeHtmlText(match[2]));
    if (links.length >= 20) break;
  }

  const urlRe = /(https?:\/\/[^\s<>"'）】]+)/gi;
  const plain = String(text || '');
  while ((match = urlRe.exec(plain))) {
    push(match[1], '');
    if (links.length >= 20) break;
  }
  return links;
}

// 提取邮件 HTML 里的远程图片，过滤 1px 追踪像素和内嵌 cid 图片
export function extractMailImages(html) {
  const images = [];
  const seen = {};
  const source = String(html || '');
  const imgRe = /<img\b[^>]*>/gi;
  let match;
  while ((match = imgRe.exec(source))) {
    if (images.length >= 12) break;
    const tag = match[0];
    const srcMatch = /src\s*=\s*["']([^"']+)["']/i.exec(tag);
    if (!srcMatch) continue;
    const url = srcMatch[1].trim();
    if (!/^https?:\/\//i.test(url)) continue;
    const widthMatch = /width\s*=\s*["']?(\d+)/i.exec(tag);
    const heightMatch = /height\s*=\s*["']?(\d+)/i.exec(tag);
    if ((widthMatch && Number(widthMatch[1]) <= 2) || (heightMatch && Number(heightMatch[1]) <= 2)) continue;
    const key = url.toLowerCase();
    if (seen[key]) continue;
    seen[key] = true;
    images.push(url);
  }
  return images;
}

export function sizeText(bytes) {
  const size = Number(bytes || 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export function errorMessage(err, fallback) {
  if (err && typeof err === 'object') return err.msg || err.message || fallback;
  if (typeof err === 'string' && err) return err;
  return fallback;
}

export function goBack(fallback) {
  const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : [];
  if (pages.length > 1) {
    uni.navigateBack();
  } else {
    uni.reLaunch({ url: fallback });
  }
}

// 邮件详情内存缓存：返回列表再打开同一封邮件时立即显示，按 token 隔离不同登录用户
const detailCache = {};
const detailCacheOrder = [];
const DETAIL_CACHE_LIMIT = 12;

export function getMailDetailCache(key) {
  return key && detailCache[key] ? detailCache[key] : null;
}

export function setMailDetailCache(key, entry) {
  if (!key || !entry) return;
  if (!detailCache[key]) detailCacheOrder.push(key);
  detailCache[key] = entry;
  while (detailCacheOrder.length > DETAIL_CACHE_LIMIT) {
    const oldest = detailCacheOrder.shift();
    if (oldest && oldest !== key) delete detailCache[oldest];
  }
}
