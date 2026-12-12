'use strict';

const ACTION_TYPES = ['add_tag', 'archive', 'mark_read', 'star', 'skip_ai', 'create_draft'];

function hasAiCondition(rule = {}) {
  const match = rule.match || {};
  return Boolean(match.ai_category || match.ai_priority);
}

function textOf(value) {
  return String(value || '').toLowerCase();
}

/**
 * 判断一封邮件是否命中规则（所有条件为 AND 关系）
 */
function matchRule(rule = {}, message = {}) {
  const match = rule.match || {};
  const from = message.from || {};
  const fromText = `${from.name || ''} ${from.address || ''}`;
  const subject = String(message.subject || '');
  const body = String(message.text || '');

  if (match.from_contains && !textOf(fromText).includes(textOf(match.from_contains))) return false;
  if (match.from_domain) {
    const domain = String(match.from_domain).replace(/^@/, '').toLowerCase();
    if (!textOf(from.address).endsWith(`@${domain}`)) return false;
  }
  if (match.subject_regex) {
    try {
      if (!new RegExp(String(match.subject_regex), 'i').test(subject)) return false;
    } catch (err) {
      return false;
    }
  }
  if (match.body_contains && !textOf(body).includes(textOf(match.body_contains))) return false;
  if (match.has_attachment !== undefined && match.has_attachment !== null && match.has_attachment !== '') {
    if (Boolean(message.has_attachments) !== Boolean(match.has_attachment)) return false;
  }
  if (match.ai_category && (!message.ai || message.ai.category !== match.ai_category)) return false;
  if (match.ai_priority && (!message.ai || message.ai.priority !== match.ai_priority)) return false;
  return true;
}

function applyRule(rule, message, currentPatch = {}) {
  const patch = {};
  const tags = new Set([...(message.tags || []), ...(currentPatch.tags || [])]);

  for (const action of rule.actions || []) {
    switch (action.type) {
      case 'add_tag':
        if (action.value) tags.add(String(action.value));
        break;
      case 'archive':
        patch.status = 'archived';
        break;
      case 'mark_read':
        if (patch.status !== 'archived') patch.status = 'read';
        break;
      case 'star':
        patch.starred = true;
        break;
      case 'skip_ai':
        patch.ai_status = 'skipped';
        break;
      case 'create_draft':
        patch.need_draft = true;
        break;
      default:
        break;
    }
  }

  if (tags.size) patch.tags = [...tags];
  return patch;
}

/**
 * 依次执行规则，默认命中第一条后停止
 * @param {Object} options
 * @param {Array} options.rules 规则列表
 * @param {Object} options.message 邮件
 * @param {String} options.stage pre=跳过依赖 AI 的规则；post=全部规则
 */
function runRules({ rules = [], message = {}, stage = 'pre' }) {
  const sorted = [...rules].sort((a, b) => Number(a.priority || 100) - Number(b.priority || 100));
  let patch = {};
  const hits = [];

  for (const rule of sorted) {
    if (rule.enabled === false) continue;
    if (stage === 'pre' && hasAiCondition(rule)) continue;
    if (stage === 'post' && !hasAiCondition(rule)) continue;
    if (!matchRule(rule, message)) continue;
    patch = { ...patch, ...applyRule(rule, message, patch) };
    hits.push({
      rule_id: rule._id,
      name: rule.name,
      actions: (rule.actions || []).map((action) => action.type),
    });
    if (rule.stop_on_match !== false) break;
  }

  return { patch, hits };
}

module.exports = {
  ACTION_TYPES,
  hasAiCondition,
  matchRule,
  runRules,
};
