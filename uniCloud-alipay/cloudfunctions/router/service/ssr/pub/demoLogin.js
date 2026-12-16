'use strict';

// 仅供模板演示页 ssr-probe 使用的测试账号登录入口。
// 线上正式项目应删除此 service，或改为只允许内网 / 测试环境访问。
const DEMO_USERNAME = 'ssr_demo_reader';
const DEMO_PASSWORD = 'DemoGuest_2026';

module.exports = {
  /**
   * 测试账号一键登录（公开接口）
   * @url ssr/pub/demoLogin 前端调用的url参数地址
   * @description 首次调用时自动创建仅用于演示的普通账号，之后直接返回该账号的登录 token。
   */
  main: async (event) => {
    const { util, originalParam } = event;
    const { uniID, vk } = util;

    const existing = await vk.daoCenter.userDao.findByWhereJson({
      username: DEMO_USERNAME,
    });

    let res;
    if (existing && existing._id) {
      res = await uniID.login({
        username: DEMO_USERNAME,
        password: DEMO_PASSWORD,
        queryField: ['username'],
      });
    } else {
      res = await uniID.register({
        username: DEMO_USERNAME,
        password: DEMO_PASSWORD,
      });
      // 并发首次调用时可能已被另一个请求创建，补一次登录。
      if ((!res || !res.token) && res && res.code !== 0) {
        res = await uniID.login({
          username: DEMO_USERNAME,
          password: DEMO_PASSWORD,
          queryField: ['username'],
        });
      }
    }

    if (!res || !res.token) {
      return {
        code: (res && res.code) || -1,
        msg: (res && res.msg) || '测试账号登录失败',
      };
    }

    try {
      const loginLogService = vk.require('service/user/util/loginLog');
      await loginLogService.add(
        {
          type: 'login',
          login_type: 'password',
          user_id: res.uid,
          context: originalParam.context,
        },
        util
      );
    } catch (e) {}

    return {
      code: 0,
      msg: '测试账号登录成功',
      token: res.token,
      tokenExpired: res.tokenExpired,
      uid: res.uid,
      userInfo: res.userInfo || {},
    };
  },
};
