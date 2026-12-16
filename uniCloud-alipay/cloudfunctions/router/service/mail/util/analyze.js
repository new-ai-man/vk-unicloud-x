'use strict';

const { analyzeMail } = require('./ai');
const { runRules } = require('./rules');
const { loadRules } = require('./ruleStore');
const { getMailSettings, isAiOn } = require('./settings');

function errorText(err) {
  const text = err && err.message ? err.message : String(err);
  return text.slice(0, 1000);
}

async function resetStale(vk, _) {
  if (!_) return;
  const res = await vk.daoCenter.mailMessageDao.select({
    pageSize: 20,
    whereJson: {
      ai_status: 'analyzing',
      ai_started_at: _.lt(Date.now() - 10 * 60 * 1000),
    },
    fieldJson: { _id: 1 },
  });
  for (const row of res.rows || []) {
    await vk.daoCenter.mailMessageDao.updateById({
      id: row._id,
      dataJson: { ai_status: 'pending' },
    });
  }
}

/**
 * 取待分析队列，调用 AI 网关做结构化分析，再执行依赖 AI 结果的规则
 */
async function analyzePending({ vk, _, mailConfig, options = {} }) {
  const aiConfig = mailConfig.ai || {};
  if (aiConfig.enabled === false) return { enabled: false, analyzed: 0, failed: 0 };
  if (!mailConfig.aiGateway.apiKey) return { enabled: false, reason: 'no_key', analyzed: 0, failed: 0 };

  const take = Math.max(1, Math.min(Number(options.maxPerRun || mailConfig.aiGateway.maxPerRun || 10), 20));
  const budgetMs = Math.max(10000, Number(options.budgetMs || mailConfig.aiGateway.budgetMs || 90000));
  const started = Date.now();

  await resetStale(vk, _);

  const res = await vk.daoCenter.mailMessageDao.select({
    pageIndex: 1,
    pageSize: take,
    whereJson: { ai_status: 'pending' },
    fieldJson: { html: false },
    sortArr: [{ name: 'date', type: 'asc' }],
  });

  const accountCache = new Map();
  const ruleCache = new Map();
  const settingCache = new Map();
  let analyzed = 0;
  let failed = 0;

  for (const message of res.rows || []) {
    if (Date.now() - started > budgetMs) break;

    const accountId = message.account_id;
    if (!accountCache.has(accountId)) {
      accountCache.set(accountId, vk.daoCenter.mailAccountDao.findById(accountId).catch(() => null));
    }
    const account = await accountCache.get(accountId);
    if (!account) {
      await vk.daoCenter.mailMessageDao.updateById({
        id: message._id,
        dataJson: { ai_status: 'disabled' },
      });
      continue;
    }

    // AI 开关按用户全局生效，与具体邮箱账号无关
    const userId = message.user_id || account.user_id;
    if (!settingCache.has(userId)) settingCache.set(userId, getMailSettings(vk, userId));
    const settings = await settingCache.get(userId);
    if (!isAiOn(settings, 'analysis')) {
      await vk.daoCenter.mailMessageDao.updateById({
        id: message._id,
        dataJson: { ai_status: 'disabled' },
      });
      continue;
    }

    // 原子抢占，避免定时任务重叠时重复调用 AI
    const claimed = await vk.daoCenter.mailMessageDao.update({
      whereJson: { _id: message._id, ai_status: 'pending' },
      dataJson: { ai_status: 'analyzing', ai_started_at: Date.now() },
    });
    if (!claimed) continue;

    try {
      const { ai } = await analyzeMail(message, mailConfig);
      if (!ruleCache.has(accountId)) ruleCache.set(accountId, loadRules(vk, account));
      const rules = await ruleCache.get(accountId);
      const post = runRules({ rules, message: { ...message, ai }, stage: 'post' });
      const patch = { ...post.patch };

      // 自动整理：只在用户开启且 AI 置信度足够高时执行，需回复或建议星标的邮件不归档
      if (isAiOn(settings, 'autoOrganize') && Number(ai.confidence) >= 0.7) {
        if (ai.suggest_star) patch.starred = true;
        if (ai.suggest_archive && !ai.need_reply && !ai.suggest_star && patch.status !== 'archived') {
          patch.status = 'archived';
        }
      }
      if (post.hits.length) {
        patch.rule_hits = [...(message.rule_hits || []), ...post.hits];
      }
      const tags = new Set([...(message.tags || []), ...(patch.tags || [])]);
      if (tags.size) patch.tags = [...tags];

      await vk.daoCenter.mailMessageDao.updateById({
        id: message._id,
        dataJson: {
          ...patch,
          ai,
          ai_status: 'done',
          ai_error: '',
          ai_analyzed_at: Date.now(),
          ai_attempts: Number(message.ai_attempts || 0) + 1,
        },
      });
      analyzed += 1;
    } catch (err) {
      failed += 1;
      const detail = errorText(err);
      await vk.daoCenter.mailMessageDao.updateById({
        id: message._id,
        dataJson: {
          ai_status: 'failed',
          ai_error: detail,
          ai_attempts: Number(message.ai_attempts || 0) + 1,
        },
      });
      await vk.daoCenter.mailLogDao.write({
        user_id: message.user_id,
        account_id: accountId,
        type: 'ai',
        status: 'error',
        message: 'AI 分析失败',
        detail,
      });
    }
  }

  return { enabled: true, analyzed, failed };
}

module.exports = {
  analyzePending,
};
