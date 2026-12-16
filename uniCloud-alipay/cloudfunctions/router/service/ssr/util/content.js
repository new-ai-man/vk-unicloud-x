'use strict';

const PAID_CONTENT_ID = 'ssr-probe-paid';

/**
 * 付费内容目录（演示数据）。
 * 接入管理后台后，可把这里的内容换成数据库记录，字段约定保持不变：
 * - freeRatio：0–100 的免费试读比例，服务端按正文字符数切分，只下发试读额度内的内容。
 * - includedInPlans：哪些会员方案可以阅读全文；单篇解锁用 loadReaderEntitlement 返回的 contentIds。
 * - paywall：前端付费区直接渲染的标题、说明与方案列表，新增梯度/价格/单篇或会员方案只改这里。
 * offer.kind：single = 单篇买断，plan = 会员方案（对应 includedInPlans 里的 planId）。
 */
const PAID_CONTENTS = {
  [PAID_CONTENT_ID]: {
    id: PAID_CONTENT_ID,
    title: '付费全文阅读试验',
    eyebrow: '付费内容 · 云函数实时生成',
    freeRatio: 30,
    includedInPlans: ['reader-monthly'],
    paragraphs: [
      '这一段正文不存在于前端静态包里，也没有公开的访问地址。它由 router 云函数在收到已登录用户的请求后，校验登录状态和查看权益，再临时拼成完整 HTML 返回。',
      '前端拿到 HTML 后，只把它放进一个禁用了脚本的 sandbox iframe 的 srcdoc 里展示。浏览器地址栏、历史记录和服务器 URL 日志中都不会出现正文地址，转发当前页面链接也不能让未登录的人看到全文。',
      '如果后续接入真实支付，只需要替换服务端的权益校验函数：按当前用户 ID 和内容 ID 查询已支付且未退款的订单或会员记录。校验必须始终在服务端完成，不能信任前端传来的“已购买”标记。',
      '需要提前说明：这套机制能防止未登录或未购买的人直接拿到全文，也能减少链接转发带来的泄露；但无法阻止已购买用户在浏览器里复制、截图或打印。要提高泄露成本，可以在服务端继续加按用户的水印、访问频率限制和访问日志审计。',
    ],
    paywall: {
      title: '继续阅读全文',
      description: '试读到此结束。选择适合你的方案解锁全文，正文会在服务端校验权益后重新返回。',
      offers: [
        {
          id: 'single',
          title: '单篇解锁',
          priceText: '¥9.90',
          note: '只解锁本文，解锁后长期可读。',
          kind: 'single',
        },
        {
          id: 'monthly',
          title: '月读会员',
          priceText: '¥19.90 / 月',
          note: '有效期内可读全部付费内容，含本文。',
          kind: 'plan',
          planId: 'reader-monthly',
        },
      ],
    },
  },
};

function normalizeFreeRatio(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, num));
}

function roundOne(value) {
  return Math.round(value * 10) / 10;
}

/**
 * 按免费试读比例切分正文。
 * 以正文段落的总字符数为基数，切点落在预算边界；跨段的段落会截断并补省略号。
 * 实际返回的正文不会超过配置比例（freeRatio），不会把整段未授权内容带出去。
 */
function splitPreview(paragraphs, freeRatio) {
  const list = (Array.isArray(paragraphs) ? paragraphs : [])
    .map((item) => String(item == null ? '' : item))
    .filter((item) => item.length > 0);
  const totalChars = list.reduce((sum, item) => sum + item.length, 0);
  const ratio = normalizeFreeRatio(freeRatio);

  if (totalChars === 0) {
    return { paragraphs: [], readChars: 0, totalChars: 0, readPercent: 0, remainingPercent: 0 };
  }
  if (ratio >= 100) {
    return { paragraphs: list, readChars: totalChars, totalChars, readPercent: 100, remainingPercent: 0 };
  }
  if (ratio <= 0) {
    return { paragraphs: [], readChars: 0, totalChars, readPercent: 0, remainingPercent: 100 };
  }

  const budget = Math.floor((totalChars * ratio) / 100);
  const previewParagraphs = [];
  let readChars = 0;

  for (let i = 0; i < list.length; i += 1) {
    if (readChars >= budget) break;
    const paragraph = list[i];
    const remain = budget - readChars;
    if (paragraph.length <= remain) {
      previewParagraphs.push(paragraph);
      readChars += paragraph.length;
    } else {
      previewParagraphs.push(paragraph.slice(0, remain) + '…');
      readChars += remain;
      break;
    }
  }

  const readPercent = readChars > 0 ? roundOne((readChars / totalChars) * 100) : 0;
  return {
    paragraphs: previewParagraphs,
    readChars,
    totalChars,
    readPercent,
    remainingPercent: roundOne(100 - readPercent),
  };
}

function normalizeEntitlement(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return {
    contentIds: Array.isArray(source.contentIds) ? source.contentIds.map((item) => String(item)) : [],
    planIds: Array.isArray(source.planIds) ? source.planIds.map((item) => String(item)) : [],
  };
}

/**
 * 读取当前用户的付费权益。
 * 接入真实支付后替换这个函数即可：查询已支付且未退款、未过期的单篇订单与会员记录，
 * 返回 { contentIds: ['内容 ID'], planIds: ['会员方案 ID'] }；不要信任前端传来的权益标记。
 */
async function loadReaderEntitlement(userInfo) {
  if (!userInfo || !userInfo._id) {
    return { contentIds: [], planIds: [] };
  }
  return { contentIds: [], planIds: [] };
}

function hasFullAccess(content, entitlement) {
  if (normalizeFreeRatio(content.freeRatio) >= 100) return true;
  const owned = normalizeEntitlement(entitlement);
  if (owned.contentIds.includes(String(content.id))) return true;
  const includedPlans = Array.isArray(content.includedInPlans) ? content.includedInPlans.map((item) => String(item)) : [];
  return includedPlans.some((planId) => owned.planIds.includes(planId));
}

function buildPaywall(content) {
  const config = content && content.paywall ? content.paywall : {};
  const offers = (Array.isArray(config.offers) ? config.offers : [])
    .map((item) => ({
      id: String((item && item.id) || ''),
      title: String((item && item.title) || ''),
      priceText: String((item && item.priceText) || ''),
      note: String((item && item.note) || ''),
      kind: String((item && item.kind) || 'single'),
      planId: item && item.planId ? String(item.planId) : '',
    }))
    .filter((item) => item.id && item.title);

  return {
    title: String(config.title || '继续阅读全文'),
    description: String(config.description || ''),
    offers,
  };
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskUserId(value) {
  const text = String(value || '');
  if (text.length <= 8) return text ? `${text.slice(0, 2)}***` : '未知用户';
  return `${text.slice(0, 4)}***${text.slice(-4)}`;
}

function formatTime(now) {
  const date = new Date(Number(now) || Date.now());
  const beijing = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const pad = (num) => String(num).padStart(2, '0');
  return `${beijing.getUTCFullYear()}-${pad(beijing.getUTCMonth() + 1)}-${pad(beijing.getUTCDate())} ${pad(beijing.getUTCHours())}:${pad(beijing.getUTCMinutes())}`;
}

function renderPaidContentHtml({ content, userInfo, now, mode, paragraphs }) {
  const list = Array.isArray(paragraphs) ? paragraphs : [];
  if (mode !== 'full' && list.length === 0) return '';
  const body = list.map((item) => `<p>${escapeHtml(item)}</p>`).join('');
  const isFull = mode === 'full';
  const userMark = `仅供 ${maskUserId(userInfo && userInfo._id)} 查看 · 生成于 ${formatTime(now)}`;
  const watermark = isFull ? userMark : `试读版 · ${userMark}`;
  const markNote = isFull ? '正文由云函数在鉴权后实时返回，请勿转发给他人。' : '仅包含免费试读部分，超出部分未下发；解锁后由云函数重新鉴权返回。';

  return [
    '<!doctype html>',
    '<html lang="zh-Hans">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">',
    '<meta name="referrer" content="no-referrer">',
    '<title>' + escapeHtml(content.title) + '</title>',
    '<style>',
    'html,body{margin:0;padding:0;background:#ffffff;color:#111111;}',
    'body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;}',
    'body.is-preview{-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 50%,rgba(0,0,0,0) 96%);mask-image:linear-gradient(to bottom,#000 0%,#000 50%,rgba(0,0,0,0) 96%);}',
    '.doc{padding:20px 18px 24px;box-sizing:border-box;}',
    '.eyebrow{font-size:12px;letter-spacing:.08em;color:#6b6b6b;}',
    'h1{margin:8px 0 0;font-size:21px;line-height:1.4;font-weight:700;}',
    'p{margin:12px 0 0;font-size:14px;line-height:1.8;}',
    '.mark{margin-top:20px;padding-top:12px;border-top:1px solid #e5e5e5;font-size:12px;line-height:1.6;color:#6b6b6b;word-break:break-all;}',
    '@media (min-width:720px){.doc{padding:28px 32px 32px;}h1{font-size:24px;}p{font-size:15px;}}',
    '</style>',
    '</head>',
    '<body class="' + (isFull ? 'is-full' : 'is-preview') + '">',
    '<article class="doc">',
    '<div class="eyebrow">' + escapeHtml(content.eyebrow) + '</div>',
    '<h1>' + escapeHtml(content.title) + '</h1>',
    body,
    '<div class="mark">' + escapeHtml(watermark) + '。' + escapeHtml(markNote) + '</div>',
    '</article>',
    '</body>',
    '</html>',
  ].join('');
}

/**
 * 生成前端需要的付费内容视图。
 * 返回的 access 分三种：full = 可读全文（免费内容或已解锁），preview = 只有试读部分，locked = 没有免费部分。
 * 未解锁时 html 只包含试读正文（locked 时为空字符串），绝不包含超出试读比例的正文。
 */
async function getContentView({ userInfo, contentId, now, entitlement } = {}) {
  const id = String(contentId || PAID_CONTENT_ID);
  const content = PAID_CONTENTS[id];
  if (!content) {
    return { found: false, allowed: false, reason: '内容不存在或暂未开放' };
  }

  const owned = entitlement === undefined ? await loadReaderEntitlement(userInfo) : entitlement;
  const preview = splitPreview(content.paragraphs, content.freeRatio);
  const full = hasFullAccess(content, owned);
  const access = full ? 'full' : preview.paragraphs.length > 0 ? 'preview' : 'locked';

  let html = '';
  if (access === 'full') {
    html = renderPaidContentHtml({ content, userInfo, now, mode: 'full', paragraphs: content.paragraphs });
  } else if (access === 'preview') {
    html = renderPaidContentHtml({ content, userInfo, now, mode: 'preview', paragraphs: preview.paragraphs });
  }

  return {
    found: true,
    allowed: true,
    contentId: content.id,
    title: content.title,
    access,
    html,
    meta: {
      freeRatio: normalizeFreeRatio(content.freeRatio),
      readChars: preview.readChars,
      totalChars: preview.totalChars,
      readPercent: preview.readPercent,
      remainingPercent: preview.remainingPercent,
    },
    paywall: access === 'full' ? null : buildPaywall(content),
  };
}

module.exports = {
  PAID_CONTENT_ID,
  PAID_CONTENTS,
  normalizeFreeRatio,
  splitPreview,
  loadReaderEntitlement,
  hasFullAccess,
  renderPaidContentHtml,
  getContentView,
  escapeHtml,
  maskUserId,
};
