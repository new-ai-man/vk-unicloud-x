'use strict';

const { sanitizeMailHtml } = require('../util/html');
const { getMailSettings, isAiOn } = require('../util/settings.js');

module.exports = {
  /**
   * 邮件详情，默认打开即标记已读
   * @url mail/kh/messageDetail 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    if (!data._id) return { code: -1, msg: '缺少邮件ID' };

    const message = await vk.daoCenter.mailMessageDao.findByWhereJson({
      _id: data._id,
      user_id: userInfo._id,
    });
    if (!message) return { code: -1, msg: '邮件不存在' };

    if (data.markRead !== false && message.status === 'unread') {
      await vk.daoCenter.mailMessageDao.updateById({
        id: message._id,
        dataJson: { status: 'read' },
      });
      message.status = 'read';
    }

    // 服务端统一清洗 HTML，旧邮件也不需要重新同步
    if (message.html) message.html = sanitizeMailHtml(message.html);
    delete message.html_rich;

    // AI 摘要关闭时不下发摘要文本
    const settings = await getMailSettings(vk, userInfo._id);
    if (message.ai && !isAiOn(settings, 'summary')) delete message.ai.summary;
    res.aiFeatures = settings.ai;

    // 已缓存的 cid 内嵌图片直接在详情里带回临时链接，前端无需再次请求
    const inlineImages = Array.isArray(message.inline_images) ? message.inline_images : [];
    const fileList = inlineImages.map((item) => String(item.file_id || '')).filter(Boolean);
    if (fileList.length) {
      try {
        const urlsRes = await uniCloud.getTempFileURL({ fileList });
        const fileUrls = {};
        (urlsRes.fileList || []).forEach((item, index) => {
          if (item && item.tempFileURL) fileUrls[fileList[index]] = item.tempFileURL;
        });
        const inlineUrls = {};
        inlineImages.forEach((item) => {
          const cid = String(item.cid || '');
          const fileId = String(item.file_id || '');
          if (cid && fileUrls[fileId]) inlineUrls[cid] = fileUrls[fileId];
        });
        if (Object.keys(inlineUrls).length) res.inlineUrls = inlineUrls;
      } catch (err) {
        console.error('获取内嵌图片临时链接失败', err);
      }
    }

    res.message = message;
    return res;
  },
};
