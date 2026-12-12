'use strict';

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  /**
   * 邮件列表（不含正文）
   * @url mail/kh/messageList 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk, db } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };

    const pageIndex = Number(data.pageIndex) > 0 ? Number(data.pageIndex) : 1;
    const pageSize = Number(data.pageSize) > 0 ? Math.min(Number(data.pageSize), 50) : 20;

    const whereJson = { user_id: userInfo._id };
    if (data.account_id) whereJson.account_id = data.account_id;
    if (data.status) whereJson.status = data.status;
    if (data.category) whereJson['ai.category'] = data.category;
    if (data.starred) whereJson.starred = true;
    if (data.need_reply || data.need_draft) whereJson.need_draft = true;
    if (data.ai_status) whereJson.ai_status = data.ai_status;
    if (data.keyword) {
      whereJson.subject = db.RegExp({ regexp: escapeRegExp(data.keyword), options: 'i' });
    }

    const result = await vk.daoCenter.mailMessageDao.select({
      pageIndex,
      pageSize,
      getCount: false,
      hasMore: true,
      whereJson,
      fieldJson: { text: false, html: false, draft: false },
      sortArr: [{ name: 'date', type: 'desc' }],
    });

    res.rows = result.rows || [];
    res.hasMore = Boolean(result.hasMore);
    res.pageIndex = pageIndex;
    res.pageSize = pageSize;
    return res;
  },
};
