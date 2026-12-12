'use strict';

const vk = uniCloud.vk;
const { getMailConfig } = require('../../mail/util/config.js');
const { syncAll } = require('../../mail/util/sync.js');

/**
 * 邮件同步：按账号拉取 IMAP 新邮件，解析入库，并执行确定性规则
 */
module.exports = async function (event) {
  const res = { code: 0, msg: '' };
  const mailConfig = getMailConfig();
  const summary = await syncAll({ vk, mailConfig });

  if (summary.error) {
    res.code = -1;
    res.msg = summary.error;
  }
  res.summary = summary;
  return res;
};
