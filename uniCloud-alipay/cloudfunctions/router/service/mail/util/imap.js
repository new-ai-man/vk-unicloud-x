'use strict';

// 这里使用 node-imap，而不是 imapflow。
// imapflow 在 require 阶段就会创建 pino，pino 依赖 process.on；
// 支付宝云 / HBuilderX 本地运行时裁剪了 process.on，会导致整个云函数加载失败。
const Imap = require('imap');

const CONNECT_TIMEOUT = 20000;
const OVERALL_TIMEOUT = 120000;

function createClient(account) {
  const secure = account.imap.secure !== false;
  const options = {
    user: account.auth_user,
    password: account.password,
    host: account.imap.host,
    port: account.imap.port,
    tls: secure,
    connTimeout: CONNECT_TIMEOUT,
    authTimeout: CONNECT_TIMEOUT,
    keepalive: false,
  };
  if (secure) {
    options.tlsOptions = { servername: account.imap.host, rejectUnauthorized: true };
  } else {
    options.autotls = 'always';
  }
  return new Imap(options);
}

// 163 / QQ 等邮箱要求客户端发送 ID 命令，否则可能返回 Unsafe Login
function sendClientId(client) {
  return new Promise((resolve) => {
    if (typeof client.serverSupports !== 'function' || !client.serverSupports('ID')) {
      return resolve();
    }
    try {
      client.id({ name: 'vk-mail', version: '1.0.0', vendor: 'vk-unicloud' }, () => resolve());
    } catch (err) {
      resolve();
    }
  });
}

function withClient(account, handler) {
  return new Promise((resolve, reject) => {
    const client = createClient(account);
    let settled = false;
    let timer = setTimeout(() => finish(new Error('IMAP 连接超时')), CONNECT_TIMEOUT + 5000);

    function finish(err, result) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        client.end();
      } catch (e) {
        // 连接已经结束时忽略
      }
      if (err) reject(err);
      else resolve(result);
    }

    client.once('ready', async () => {
      clearTimeout(timer);
      timer = setTimeout(() => finish(new Error('IMAP 操作超时')), OVERALL_TIMEOUT);
      try {
        await sendClientId(client);
        const result = await handler(client);
        finish(null, result);
      } catch (err) {
        finish(err);
      }
    });
    client.on('error', (err) => finish(err));
    client.on('end', () => {
      if (!settled) finish(new Error('IMAP 连接已断开'));
    });
    client.connect();
  });
}

function openBox(client, folder) {
  return new Promise((resolve, reject) => {
    client.openBox(folder, true, (err, box) => {
      if (err) reject(err);
      else resolve(box || {});
    });
  });
}

function searchUids(client, range) {
  return new Promise((resolve, reject) => {
    client.search([['UID', range]], (err, results) => {
      if (err) {
        reject(err);
        return;
      }
      const uids = (results || [])
        .map((uid) => Number(uid))
        .filter((uid) => Number.isFinite(uid) && uid > 0);
      resolve(uids);
    });
  });
}

function fetchSizes(client, uids) {
  if (!uids.length) return Promise.resolve({});
  return new Promise((resolve, reject) => {
    const sizes = {};
    let fetch;
    try {
      fetch = client.fetch(uids, { size: true });
    } catch (err) {
      reject(err);
      return;
    }
    fetch.on('message', (msg) => {
      msg.once('attributes', (attrs) => {
        if (attrs && attrs.uid) sizes[Number(attrs.uid)] = Number(attrs.size || 0);
      });
    });
    fetch.once('error', reject);
    fetch.once('end', () => resolve(sizes));
  });
}

function fetchSources(client, uids) {
  if (!uids.length) return Promise.resolve([]);
  return new Promise((resolve, reject) => {
    const messages = [];
    let fetch;
    try {
      fetch = client.fetch(uids, { bodies: '' });
    } catch (err) {
      reject(err);
      return;
    }
    fetch.on('message', (msg) => {
      const chunks = [];
      const record = { uid: 0, source: null };
      msg.once('attributes', (attrs) => {
        if (attrs && attrs.uid) record.uid = Number(attrs.uid);
      });
      msg.on('body', (stream) => {
        stream.on('data', (chunk) => chunks.push(chunk));
      });
      msg.once('end', () => {
        if (!record.uid) return;
        record.source = Buffer.concat(chunks);
        messages.push(record);
      });
    });
    fetch.once('error', reject);
    fetch.once('end', () => resolve(messages));
  });
}

/**
 * 测试 IMAP 登录并读取 INBOX 基本信息
 */
async function testImap(account) {
  const started = Date.now();
  try {
    const result = await withClient(account, async (client) => {
      const box = await openBox(client, 'INBOX');
      return {
        ok: true,
        ms: Date.now() - started,
        exists: Number((box.messages && box.messages.total) || 0),
        uidValidity: Number(box.uidvalidity || 0),
        uidNext: Number(box.uidnext || 0),
      };
    });
    return result;
  } catch (err) {
    return {
      ok: false,
      ms: Date.now() - started,
      error: err && err.message ? err.message : String(err),
    };
  }
}

/**
 * 增量拉取 INBOX 新邮件
 *
 * 游标规则：
 * - 首次接入：只取最近 firstSyncCount 封，不回溯全部历史
 * - UIDVALIDITY 变化：从当前最大 UID 之后开始，避免整箱重拉
 * - 超出 maxMessageBytes 的邮件跳过，但游标继续前进
 */
async function fetchNewMessages({ account, state = {}, limits = {} }) {
  const folder = limits.folder || 'INBOX';
  const maxPerRun = Math.max(1, Number(limits.maxPerRun) || 50);
  const maxMessageBytes = Math.max(1024, Number(limits.maxMessageBytes) || 5 * 1024 * 1024);
  const firstSyncCount = Math.max(1, Number(limits.firstSyncCount) || 20);

  return withClient(account, async (client) => {
    const box = await openBox(client, folder);
    const uidValidity = Number(box.uidvalidity || 0);
    const uidNext = Number(box.uidnext || 1);
    const previousValidity = Number(state.uid_validity || 0);
    const previousLastUid = Number(state.last_uid || 0);

    let lastUid = previousLastUid;
    let reset = false;
    if (!previousValidity || previousValidity !== uidValidity) {
      reset = true;
      if (!previousValidity) {
        lastUid = Math.max(0, uidNext - 1 - firstSyncCount);
      } else {
        lastUid = Math.max(0, uidNext - 1);
      }
    }

    const startUid = lastUid + 1;
    const found = await searchUids(client, `${startUid}:*`);
    const candidates = found.filter((uid) => uid > lastUid).sort((a, b) => a - b);
    const sizes = await fetchSizes(client, candidates);

    const batch = [];
    const skipped = [];
    for (const uid of candidates) {
      if (batch.length >= maxPerRun) break;
      const size = Number(sizes[uid] || 0);
      if (size > maxMessageBytes) {
        skipped.push({ uid, size, reason: 'too_large' });
        continue;
      }
      batch.push({ uid, size });
    }

    const messages = await fetchSources(
      client,
      batch.map((item) => item.uid)
    );

    const processedUids = [...messages.map((item) => item.uid), ...skipped.map((item) => item.uid)];
    const nextLastUid = processedUids.length ? Math.max(lastUid, ...processedUids) : lastUid;

    return {
      uidValidity,
      lastUid: nextLastUid,
      // 首次同步的起点，比它更小的 UID 属于尚未拉取的历史邮件
      minUid: startUid,
      reset,
      messages,
      skipped,
      remaining: Math.max(0, candidates.length - batch.length - skipped.length),
    };
  });
}

/**
 * 向更早的历史回溯拉取邮件
 *
 * 游标规则：
 * - state.min_uid 表示已覆盖区间的最小 UID，只拉比它更小的邮件
 * - 每轮取最接近 min_uid 的 count 封，保证列表能连续向前延伸
 * - 没有更早的邮件时返回 done=true
 */
async function fetchOlderMessages({ account, state = {}, limits = {}, count }) {
  const folder = limits.folder || 'INBOX';
  const maxMessageBytes = Math.max(1024, Number(limits.maxMessageBytes) || 5 * 1024 * 1024);
  const perRun = Math.max(1, Math.min(Number(count) || Number(limits.historyPerRun) || 20, 50));

  return withClient(account, async (client) => {
    const box = await openBox(client, folder);
    const uidValidity = Number(box.uidvalidity || 0);
    const previousValidity = Number(state.uid_validity || 0);
    const floor = Number(state.min_uid || 0);

    if (previousValidity && previousValidity !== uidValidity) {
      return { uidValidity, reset: true, messages: [], skipped: [], remaining: 0, minUid: 0, done: false };
    }
    if (!floor || floor <= 1) {
      return { uidValidity, reset: false, messages: [], skipped: [], remaining: 0, minUid: floor, done: true };
    }

    const upper = floor - 1;
    const found = await searchUids(client, `1:${upper}`);
    const candidates = found.filter((uid) => uid <= upper).sort((a, b) => b - a);
    const picked = candidates.slice(0, perRun);
    if (!picked.length) {
      return { uidValidity, reset: false, messages: [], skipped: [], remaining: 0, minUid: floor, done: true };
    }

    const sizes = await fetchSizes(client, picked);
    const batch = [];
    const skipped = [];
    for (const uid of picked) {
      const size = Number(sizes[uid] || 0);
      if (size > maxMessageBytes) {
        skipped.push({ uid, size, reason: 'too_large' });
        continue;
      }
      batch.push({ uid, size });
    }

    const messages = await fetchSources(
      client,
      batch.map((item) => item.uid)
    );

    const processedUids = [...messages.map((item) => item.uid), ...skipped.map((item) => item.uid)];
    const fetched = new Set(messages.map((item) => item.uid));
    const failedUids = batch.filter((item) => !fetched.has(item.uid)).map((item) => item.uid);
    const minProcessed = processedUids.length ? Math.min(...processedUids) : floor;
    // 有邮件没拉成功时不推进游标，下一轮重试，避免历史出现空洞
    const minUid = failedUids.length ? Math.min(minProcessed, ...picked) : minProcessed;
    const done = candidates.length <= picked.length && failedUids.length === 0;

    return {
      uidValidity,
      reset: false,
      messages,
      skipped,
      remaining: Math.max(0, candidates.length - picked.length),
      minUid,
      done,
    };
  });
}

/**
 * 按 UID 拉取单封邮件源码（用于按需读取附件）
 */
async function fetchMessageByUid({ account, folder = 'INBOX', uid }) {
  const target = Number(uid);
  if (!Number.isFinite(target) || target <= 0) return null;
  return withClient(account, async (client) => {
    await openBox(client, folder);
    const messages = await fetchSources(client, [target]);
    return messages.length ? messages[0].source : null;
  });
}

module.exports = {
  testImap,
  fetchNewMessages,
  fetchOlderMessages,
  fetchMessageByUid,
};
