'use strict';

const vk = uniCloud.vk;
const db = uniCloud.database();
const _ = db.command;
const { getMailConfig } = require('../../mail/util/config.js');

const BATCH = 100;

/**
 * 清理邮件附件缓存：删除超过 cacheDays 的云存储文件，避免营销邮件附件长期占用空间
 */
module.exports = async function () {
  const res = { code: 0, msg: '' };
  const config = getMailConfig();
  const cacheDays = Math.max(1, Number(config.attachment && config.attachment.cacheDays) || 3);
  const cutoff = Date.now() - cacheDays * 24 * 60 * 60 * 1000;

  const selected = await vk.daoCenter.mailLogDao.select({
    pageSize: BATCH,
    whereJson: { type: 'attachment', _add_time: _.lt(cutoff) },
    fieldJson: { _id: 1, detail: 1 },
    sortArr: [{ name: '_add_time', type: 'asc' }],
  });
  const rows = selected.rows || [];
  if (!rows.length) {
    res.deleted = 0;
    return res;
  }

  const fileList = rows.map((row) => String(row.detail || '')).filter((fileID) => fileID.startsWith('cloud://'));
  if (fileList.length) {
    try {
      await vk.deleteFile({ fileList });
    } catch (err) {
      console.error('mail cleanup delete file error', err);
    }
  }

  const ids = rows.map((row) => row._id).filter(Boolean);
  if (ids.length) {
    await vk.daoCenter.mailLogDao.del({ _id: _.in(ids) });
  }

  res.deleted = fileList.length;
  res.cacheDays = cacheDays;
  return res;
};
