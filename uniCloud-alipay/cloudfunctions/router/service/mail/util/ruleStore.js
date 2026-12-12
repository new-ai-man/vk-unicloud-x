'use strict';

/**
 * 读取某个账号可用的启用规则
 */
async function loadRules(vk, account) {
  const res = await vk.daoCenter.mailRuleDao.select({
    pageSize: -1,
    whereJson: { user_id: account.user_id },
    sortArr: [{ name: 'priority', type: 'asc' }],
  });
  return (res.rows || []).filter((rule) => {
    if (rule.enabled === false) return false;
    return !rule.account_id || rule.account_id === account._id;
  });
}

module.exports = {
  loadRules,
};
