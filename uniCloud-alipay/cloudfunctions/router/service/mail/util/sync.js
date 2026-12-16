'use strict';

const { decrypt } = require('./crypto');
const { fetchNewMessages, fetchOlderMessages } = require('./imap');
const { parseMail } = require('./parser');
const { runRules } = require('./rules');
const { loadRules } = require('./ruleStore');
const { getMailSettings, isAiOn } = require('./settings');

function errorText(err) {
  const text = err && err.message ? err.message : String(err);
  return text.slice(0, 1000);
}

function getFolderState(account, folder) {
  const list = Array.isArray(account.sync_state) ? account.sync_state : [];
  return list.find((item) => item.folder === folder) || {};
}

/**
 * 合并指定文件夹的同步游标，保留 min_uid / history_done 等历史回溯字段
 */
function buildState(account, folder, patch) {
  const previous = getFolderState(account, folder);
  const list = (Array.isArray(account.sync_state) ? account.sync_state : []).filter((item) => item.folder !== folder);
  list.push({
    ...previous,
    folder,
    ...patch,
    updated_at: Date.now(),
  });
  return list;
}

/**
 * 解析并入库一批原始邮件
 * @param {Boolean} read 历史邮件默认按已读入库，避免旧邮件全部显示成未读
 */
async function storeMessages({ vk, account, messages, uidValidity, folder, rules, read, aiEnabled }) {
  let inserted = 0;
  let failed = 0;
  for (const item of messages) {
    try {
      const parsed = await parseMail(item.source);
      const exists = await vk.daoCenter.mailMessageDao.count({
        account_id: account._id,
        uid_validity: uidValidity,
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
        uid_validity: uidValidity,
        ai_status: aiEnabled ? 'pending' : 'disabled',
        status: read ? 'read' : 'unread',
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
  return { inserted, failed };
}

/**
 * 同步单个账号的新邮件
 */
async function syncAccount({ vk, account, mailConfig, limits }) {
  const started = Date.now();
  const folder = limits.folder || 'INBOX';
  const password = decrypt(account.auth_pass, mailConfig.cryptoKey);
  const runtimeAccount = { ...account, password };
  const state = getFolderState(account, folder);

  const result = await fetchNewMessages({ account: runtimeAccount, state, limits });
  const rules = await loadRules(vk, account);
  const settings = await getMailSettings(vk, account.user_id);
  const aiEnabled = isAiOn(settings, 'analysis');

  const { inserted, failed } = await storeMessages({
    vk,
    account,
    messages: result.messages,
    uidValidity: result.uidValidity,
    folder,
    rules,
    read: false,
    aiEnabled,
  });

  const patch = {
    uid_validity: result.uidValidity,
    last_uid: result.lastUid,
  };
  // 首次同步或 UIDVALIDITY 变化时，重新记录历史回溯的起点
  if (result.reset) {
    const validityChanged = Boolean(state.uid_validity) && Number(state.uid_validity) !== Number(result.uidValidity);
    patch.min_uid = validityChanged ? 1 : result.minUid;
    patch.history_done = validityChanged ? true : result.minUid <= 1;
  }

  const now = Date.now();
  await vk.daoCenter.mailAccountDao.updateById({
    id: account._id,
    dataJson: {
      sync_state: buildState(account, folder, patch),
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
 * 向更早的历史回溯同步单个账号
 */
async function syncOlder({ vk, account, mailConfig, options = {} }) {
  const started = Date.now();
  const limits = { ...mailConfig.sync, ...(options.limits || {}) };
  const folder = limits.folder || 'INBOX';
  let state = getFolderState(account, folder);

  if (!state.uid_validity) {
    return { account_id: account._id, email: account.email, inserted: 0, failed: 0, done: false, error: '请先同步一次最新邮件' };
  }

  // 老账号没有 min_uid，用库里最旧一封的 UID 作为历史起点
  if (!Number(state.min_uid || 0)) {
    const oldest = await vk.daoCenter.mailMessageDao.select({
      pageSize: 1,
      getCount: false,
      whereJson: { account_id: account._id, folder },
      fieldJson: { uid: true },
      sortArr: [{ name: 'uid', type: 'asc' }],
    });
    const oldestUid = oldest.rows && oldest.rows.length ? Number(oldest.rows[0].uid || 0) : 0;
    state = { ...state, min_uid: oldestUid || 1 };
  }

  const password = decrypt(account.auth_pass, mailConfig.cryptoKey);
  const runtimeAccount = { ...account, password };
  const result = await fetchOlderMessages({
    account: runtimeAccount,
    state,
    limits,
    count: options.count,
  });

  if (result.reset) {
    await vk.daoCenter.mailAccountDao.updateById({
      id: account._id,
      dataJson: {
        sync_state: buildState(account, folder, {
          uid_validity: result.uidValidity,
          last_uid: 0,
          min_uid: 0,
          history_done: false,
        }),
      },
    });
    return {
      account_id: account._id,
      email: account.email,
      inserted: 0,
      failed: 0,
      done: false,
      reset: true,
      error: '邮箱邮件编号已变化，请先点“同步”重新拉取最新邮件',
    };
  }

  const rules = await loadRules(vk, account);
  const settings = await getMailSettings(vk, account.user_id);
  const { inserted, failed } = await storeMessages({
    vk,
    account,
    messages: result.messages,
    uidValidity: result.uidValidity,
    folder,
    rules,
    read: true,
    aiEnabled: isAiOn(settings, 'analysis'),
  });

  await vk.daoCenter.mailAccountDao.updateById({
    id: account._id,
    dataJson: {
      sync_state: buildState(account, folder, {
        min_uid: result.minUid,
        history_done: result.done,
      }),
    },
  });

  await vk.daoCenter.mailLogDao.write({
    user_id: account.user_id,
    account_id: account._id,
    type: 'sync',
    status: failed > 0 ? 'error' : 'ok',
    message: `历史同步：新增 ${inserted}，失败 ${failed}，跳过 ${result.skipped.length}，剩余 ${result.remaining}`,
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
    done: result.done,
    reset: false,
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
  syncOlder,
};
