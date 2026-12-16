'use strict';

const { getMailSettings, isAiOn } = require('../util/settings.js');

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

    const _ = db.command;
    const pageSize = Number(data.pageSize) > 0 ? Math.min(Number(data.pageSize), 50) : 20;

    let whereJson = { user_id: userInfo._id };
    if (data.account_id) whereJson.account_id = data.account_id;
    if (data.status) whereJson.status = data.status;
    if (data.category) whereJson['ai.category'] = data.category;
    if (data.starred) whereJson.starred = true;
    if (data.need_reply || data.need_draft) whereJson.need_draft = true;
    if (data.ai_status) whereJson.ai_status = data.ai_status;
    if (data.keyword) {
      whereJson.subject = db.RegExp({ regexp: escapeRegExp(data.keyword), options: 'i' });
    }

    // 游标分页：以 date + _id 作为位置标记，避免同步任务写入新邮件后页码偏移导致重复或漏行
    const cursor = data.cursor && typeof data.cursor === 'object' ? data.cursor : null;
    const cursorDate = cursor ? Number(cursor.date) || 0 : 0;
    const cursorId = cursor ? String(cursor._id || '') : '';
    if (cursorDate && cursorId) {
      whereJson = _.and(whereJson, _.or([
        { date: _.lt(cursorDate) },
        { date: _.eq(cursorDate), _id: _.lt(cursorId) },
      ]));
    }

    const result = await vk.daoCenter.mailMessageDao.select({
      pageIndex: 1,
      pageSize,
      getCount: false,
      hasMore: true,
      whereJson,
      fieldJson: { text: false, html: false, draft: false },
      sortArr: [
        { name: 'date', type: 'desc' },
        { name: '_id', type: 'desc' },
      ],
    });

    res.rows = result.rows || [];
    res.hasMore = Boolean(result.hasMore);
    res.pageSize = pageSize;
    const lastRow = res.rows.length ? res.rows[res.rows.length - 1] : null;
    res.nextCursor = lastRow ? { date: Number(lastRow.date) || 0, _id: lastRow._id } : null;

    // AI 摘要关闭时不下发摘要文本，避免前端各自判断
    const settings = await getMailSettings(vk, userInfo._id);
    if (!isAiOn(settings, 'summary')) {
      res.rows.forEach((row) => {
        if (row.ai) delete row.ai.summary;
      });
    }
    return res;
  },
};
