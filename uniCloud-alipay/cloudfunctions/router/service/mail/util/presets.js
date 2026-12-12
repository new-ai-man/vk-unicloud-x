'use strict';

/**
 * 常见邮箱服务商预设。
 * 预设只负责带出 host/port，用户仍然可以手改，所以自定义域名邮箱也能用。
 */
const PRESETS = {
  qq: {
    label: 'QQ 邮箱',
    domains: ['qq.com', 'vip.qq.com'],
    imap: { host: 'imap.qq.com', port: 993, secure: true },
    smtp: { host: 'smtp.qq.com', port: 465, secure: true },
    hint: 'QQ 邮箱设置 → 账户 → 开启 IMAP/SMTP 服务 → 生成授权码',
  },
  '163': {
    label: '163 邮箱',
    domains: ['163.com'],
    imap: { host: 'imap.163.com', port: 993, secure: true },
    smtp: { host: 'smtp.163.com', port: 465, secure: true },
    hint: '163 邮箱设置 → POP3/SMTP/IMAP → 开启 IMAP/SMTP → 获取授权码',
  },
  '126': {
    label: '126 邮箱',
    domains: ['126.com'],
    imap: { host: 'imap.126.com', port: 993, secure: true },
    smtp: { host: 'smtp.126.com', port: 465, secure: true },
    hint: '126 邮箱设置 → POP3/SMTP/IMAP → 开启 IMAP/SMTP → 获取授权码',
  },
  yeah: {
    label: 'Yeah 邮箱',
    domains: ['yeah.net'],
    imap: { host: 'imap.yeah.net', port: 993, secure: true },
    smtp: { host: 'smtp.yeah.net', port: 465, secure: true },
    hint: 'Yeah 邮箱设置 → POP3/SMTP/IMAP → 开启 IMAP/SMTP → 获取授权码',
  },
  exmail: {
    label: '腾讯企业邮',
    domains: ['exmail.qq.com'],
    imap: { host: 'imap.exmail.qq.com', port: 993, secure: true },
    smtp: { host: 'smtp.exmail.qq.com', port: 465, secure: true },
    hint: '企业邮管理后台开启 IMAP/SMTP，并在客户端设置中使用客户端专用密码',
  },
  aliyun: {
    label: '阿里企业邮',
    domains: ['qiye.aliyun.com'],
    imap: { host: 'imap.qiye.aliyun.com', port: 993, secure: true },
    smtp: { host: 'smtp.qiye.aliyun.com', port: 465, secure: true },
    hint: '阿里企业邮设置 → 客户端设置 → 开启 IMAP/SMTP 并生成专用密码',
  },
  gmail: {
    label: 'Gmail',
    domains: ['gmail.com', 'googlemail.com'],
    imap: { host: 'imap.gmail.com', port: 993, secure: true },
    smtp: { host: 'smtp.gmail.com', port: 465, secure: true },
    hint: '需开启两步验证后生成应用专用密码；境内云函数可能无法访问 Gmail',
  },
  outlook: {
    label: 'Outlook / Microsoft 365',
    domains: ['outlook.com', 'hotmail.com', 'live.com', 'office365.com'],
    imap: { host: 'outlook.office365.com', port: 993, secure: true },
    smtp: { host: 'smtp.office365.com', port: 587, secure: false },
    hint: '微软已基本关闭基础认证，通常需要 OAuth2；授权码方式可能失败',
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function domainOf(email) {
  const at = email.lastIndexOf('@');
  return at === -1 ? '' : email.slice(at + 1);
}

function matchPreset(email) {
  const domain = domainOf(email);
  if (!domain) return null;
  for (const [key, preset] of Object.entries(PRESETS)) {
    if (preset.domains.includes(domain)) {
      return { key, ...preset };
    }
  }
  return null;
}

function guessServers(email) {
  const domain = domainOf(email);
  return {
    key: 'custom',
    label: '自定义邮箱',
    provider: 'custom',
    imap: { host: `imap.${domain}`, port: 993, secure: true },
    smtp: { host: `smtp.${domain}`, port: 465, secure: true },
    hint: '未匹配到预设，请确认服务商提供的 IMAP/SMTP 地址和端口',
  };
}

function normalizeServer(input, fallback, defaultPort) {
  const source = input || {};
  const base = fallback || {};
  const host = String(source.host || base.host || '').trim();
  const port = Number(source.port || base.port || defaultPort);
  let secure;
  if (source.secure === undefined) {
    secure = base.secure === undefined ? port === 993 || port === 465 : Boolean(base.secure);
  } else {
    secure = Boolean(source.secure);
  }
  if (!host) throw new Error('IMAP/SMTP 服务器地址不能为空');
  if (!Number.isInteger(port) || port <= 0 || port > 65535) throw new Error('端口不合法');
  return { host, port, secure };
}

/**
 * 把前端提交的数据整理成统一的账号配置
 * @param {Object} data
 * @returns {{email:string,name:string,provider:string,imap:Object,smtp:Object,auth_user:string,auth_pass:string}}
 */
function resolveAccountInput(data = {}) {
  const email = normalizeEmail(data.email);
  if (!EMAIL_RE.test(email)) throw new Error('邮箱格式不正确');
  const preset = matchPreset(email) || guessServers(email);
  const provider = String(data.provider || preset.provider || preset.key || 'custom').trim();
  const imap = normalizeServer(data.imap, preset.imap, 993);
  const smtp = normalizeServer(data.smtp, preset.smtp, 465);
  const auth_user = String(data.auth_user || email).trim();
  const auth_pass = String(data.auth_pass || '').trim();
  return {
    email,
    name: String(data.name || '').replace(/[\r\n]+/g, ' ').trim(),
    provider,
    imap,
    smtp,
    auth_user,
    auth_pass,
  };
}

/**
 * 只返回可直接下发给前端的预设信息，不含任何密钥
 */
function listPresets() {
  return Object.entries(PRESETS).map(([key, preset]) => ({
    key,
    label: preset.label,
    domains: preset.domains,
    imap: preset.imap,
    smtp: preset.smtp,
    hint: preset.hint,
  }));
}

module.exports = {
  PRESETS,
  listPresets,
  matchPreset,
  guessServers,
  resolveAccountInput,
  normalizeEmail,
  domainOf,
};
