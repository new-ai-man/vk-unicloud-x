'use strict';

module.exports = {
  /**
   * 删除邮件规则
   * @url mail/kh/ruleRemove 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少规则ID' };

    const rule = await vk.daoCenter.mailRuleDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!rule) return { code: -1, msg: '规则不存在' };

    await vk.daoCenter.mailRuleDao.deleteById(data._id);
    return res;
  },
};
