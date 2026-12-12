'use strict';

module.exports = {
  /**
   * 我的邮件规则列表
   * @url mail/kh/ruleList 前端调用的url参数地址
   */
  main: async (event) => {
    const { userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };

    const result = await vk.daoCenter.mailRuleDao.select({
      pageSize: -1,
      whereJson: { user_id: userInfo._id },
      sortArr: [
        { name: 'priority', type: 'asc' },
        { name: '_add_time', type: 'asc' },
      ],
    });
    res.rows = result.rows || [];
    return res;
  },
};
