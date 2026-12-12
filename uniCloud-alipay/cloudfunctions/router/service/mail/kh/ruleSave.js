'use strict';

const { ACTION_TYPES } = require('../util/rules.js');

const MATCH_FIELDS = [
  'from_contains',
  'from_domain',
  'subject_regex',
  'body_contains',
  'has_attachment',
  'ai_category',
  'ai_priority',
];

function normalizeMatch(input = {}) {
  const out = {};
  for (const key of MATCH_FIELDS) {
    const value = input[key];
    if (value === undefined || value === null || value === '') continue;
    if (key === 'has_attachment') {
      out[key] = Boolean(value);
      continue;
    }
    out[key] = String(value).trim();
  }
  if (out.subject_regex) {
    try {
      new RegExp(out.subject_regex);
    } catch (err) {
      throw new Error('主题正则不合法');
    }
  }
  if (!Object.keys(out).length) throw new Error('至少配置一个匹配条件');
  return out;
}

function normalizeActions(input = []) {
  if (!Array.isArray(input) || !input.length) throw new Error('至少配置一个动作');
  return input.map((item) => {
    const type = String((item && item.type) || '').trim();
    if (!ACTION_TYPES.includes(type)) throw new Error(`未知动作：${type || '(空)'}`);
    if (type === 'add_tag') {
      const value = String(item.value || '').trim().slice(0, 20);
      if (!value) throw new Error('打标签动作需要填写标签名');
      return { type, value };
    }
    return { type };
  });
}

module.exports = {
  /**
   * 新增或修改邮件规则
   * @url mail/kh/ruleSave 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!String(data.name || '').trim()) return { code: -1, msg: '规则名称不能为空' };

    let accountId = String(data.account_id || '').trim();
    if (accountId) {
      const account = await vk.daoCenter.mailAccountDao.findByWhereJson({
        _id: accountId,
        user_id: userInfo._id,
      });
      if (!account) return { code: -1, msg: '邮箱账号不存在' };
    }

    let match;
    let actions;
    try {
      match = normalizeMatch(data.match || {});
      actions = normalizeActions(data.actions || []);
    } catch (err) {
      return { code: -1, msg: err.message };
    }

    let existing = null;
    if (data._id) {
      existing = await vk.daoCenter.mailRuleDao.findByWhereJson({
        _id: data._id,
        user_id: userInfo._id,
      });
      if (!existing) return { code: -1, msg: '规则不存在' };
    }

    const doc = {
      name: String(data.name).trim().slice(0, 60),
      account_id: accountId,
      enabled: data.enabled === undefined ? true : Boolean(data.enabled),
      priority:
        data.priority !== undefined && data.priority !== '' && Number.isFinite(Number(data.priority))
          ? Number(data.priority)
          : 100,
      match,
      actions,
      stop_on_match: data.stop_on_match === undefined ? true : Boolean(data.stop_on_match),
    };

    if (existing) {
      await vk.daoCenter.mailRuleDao.updateById({ id: existing._id, dataJson: doc });
      res._id = existing._id;
    } else {
      res._id = await vk.daoCenter.mailRuleDao.add({ ...doc, user_id: userInfo._id });
    }
    return res;
  },
};
