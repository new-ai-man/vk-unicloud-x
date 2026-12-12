'use strict';

module.exports = {
  /**
   * 删除邮箱账号及其邮件、规则、日志
   * @url mail/kh/accountRemove 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少账号ID' };

    const account = await vk.daoCenter.mailAccountDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!account) return { code: -1, msg: '账号不存在' };

    await vk.daoCenter.mailMessageDao.del({ account_id: data._id, user_id: userInfo._id });
    await vk.daoCenter.mailRuleDao.del({ account_id: data._id, user_id: userInfo._id });
    await vk.daoCenter.mailLogDao.del({ account_id: data._id, user_id: userInfo._id });
    await vk.daoCenter.mailAccountDao.deleteById(data._id);
    return res;
  },
};
