'use strict';

const { decrypt } = require('./crypto');
const { fetchNewMessages } = require('./imap');
const { parseMail } = require('./parser');
const { runRules } = require('./rules');
const { loadRules } = require('./ruleStore');

function errorText(err) {
  const text = err && err.message ? err.message : String(err);
  return text.slice(0, 1000);
}

function getFolderState(account, folder) {
  const list = Array.isArray(account.sync_state) ? account.sync_state : [];
  return list.find((item) => item.folder === folder) || {};
}

function mergeState(account, folder, uidValidity, lastUid) {
  const list = (Array.isArray(account.sync_state) ? account.sync_state : []).filter((item) => item.folder !== folder);
  list.push({
    folder,
    uid_validity: uidValidity,
    last_uid: lastUid,
    updated_at: Date.now(),
  });
  return list;
}

/**
 * 同步单个账号
 */
async function syncAccount({ vk, account, mailConfig, limits }) {
  const started = Date.now();
  const folder = limits.folder || 'INBOX';
  const password = decrypt(account.auth_pass, mailConfig.cryptoKey);
  const runtimeAccount = { ...account, password };
  const state = getFolderState(account, folder);

  const result = await fetchNewMessages({ account: runtimeAccount, state, limits });
  const rules = await loadRules(vk, account);

  let inserted = 0;
  let failed = 0;
  for (const item of result.messages) {
    try {
      const parsed = await parseMail(item.source);
      const exists = await vk.daoCenter.mailMessageDao.count({
        account_id: account._id,
        uid_validity: result.uidValidity,
        uid: item.uid,
      });
      if (exists) continue;

      const pre = runRules({ rules, message: parsed, stage: 'pre' });
      const doc = {
        ...parsed,
        user_id: account.user_id,
        account_id: account._id,
        account_email: account.email,
        folder,
        uid: item.uid,
        uid_validity: result.uidValidity,
        ai_status: account.ai_enabled === false ? 'disabled' : 'pending',
        status: 'unread',
        starred: false,
        tags: [],
        rule_hits: pre.hits,
        need_draft: false,
        ...pre.patch,
      };
      await vk.daoCenter.mailMessageDao.add(doc);
      inserted += 1;
    } catch (err) {
      failed += 1;
      await vk.daoCenter.mailLogDao.write({
        user_id: account.user_id,
        account_id: account._id,
        type: 'sync',
        status: 'error',
        message: `解析入库失败 uid=${item.uid}`,
        detail: errorText(err),
      });
    }
  }

  const now = Date.now();
  await vk.daoCenter.mailAccountDao.updateById({
    id: account._id,
    dataJson: {
      sync_state: mergeState(account, folder, result.uidValidity, result.lastUid),
      last_sync_at: now,
      status: 'active',
      last_error: '',
    },
  });

  await vk.daoCenter.mailLogDao.write({
    user_id: account.user_id,
    account_id: account._id,
    type: 'sync',
    status: failed > 0 ? 'error' : 'ok',
    message: `同步完成：新增 ${inserted}，失败 ${failed}，跳过 ${result.skipped.length}`,
    detail: result.skipped.length ? JSON.stringify(result.skipped.slice(0, 20)) : '',
    duration_ms: Date.now() - started,
  });

  return {
    account_id: account._id,
    email: account.email,
    inserted,
    failed,
    skipped: result.skipped.length,
    remaining: result.remaining,
    reset: result.reset,
    last_uid: result.lastUid,
  };
}

/**
 * 同步所有启用中的账号
 */
async function syncAll({ vk, mailConfig, options = {} }) {
  if (!mailConfig.cryptoKey) {
    return { error: '未配置 mail.cryptoKey，无法解密授权码' };
  }
  const limits = { ...mailConfig.sync, ...(options.limits || {}) };
  const res = await vk.daoCenter.mailAccountDao.select({ pageSize: -1, whereJson: {} });
  const accounts = (res.rows || []).filter((account) => account.status !== 'disabled');

  const results = [];
  for (const account of accounts) {
    try {
      const summary = await syncAccount({ vk, account, mailConfig, limits });
      results.push(summary);
    } catch (err) {
      const message = errorText(err);
      await vk.daoCenter.mailAccountDao.updateById({
        id: account._id,
        dataJson: { status: 'error', last_error: message },
      });
      await vk.daoCenter.mailLogDao.write({
        user_id: account.user_id,
        account_id: account._id,
        type: 'sync',
        status: 'error',
        message: '同步失败',
        detail: message,
      });
      results.push({ account_id: account._id, email: account.email, error: message });
    }
  }

  return { accounts: results.length, results };
}

module.exports = {
  syncAll,
  syncAccount,
};
