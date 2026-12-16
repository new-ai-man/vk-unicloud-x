'use strict';

const { PAID_CONTENT_ID, getContentView } = require('../util/content.js');

module.exports = {
  /**
   * 获取当前账号有权查看的正文 HTML（按免费试读比例返回试读或全文，不提供公开地址）
   * @url ssr/kh/content 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo } = event;
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };

    const contentId = String(data.contentId || PAID_CONTENT_ID);
    const view = await getContentView({ userInfo, contentId });
    if (!view.found) {
      return {
        code: 0,
        msg: view.reason || '内容不存在或暂未开放',
        allowed: false,
        contentId,
        title: '',
        html: '',
      };
    }

    return {
      code: 0,
      msg: '',
      allowed: true,
      contentId: view.contentId,
      title: view.title,
      access: view.access,
      html: view.html,
      meta: view.meta,
      paywall: view.paywall,
    };
  },
};
