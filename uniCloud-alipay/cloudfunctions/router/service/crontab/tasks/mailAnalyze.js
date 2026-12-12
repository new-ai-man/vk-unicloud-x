'use strict';

const vk = uniCloud.vk;
const db = uniCloud.database();
const _ = db.command;
const { getMailConfig } = require('../../mail/util/config.js');
const { analyzePending } = require('../../mail/util/analyze.js');

/**
 * 邮件分析：取待分析队列调用 AI 网关，再执行依赖 AI 结果的规则
 */
module.exports = async function (event) {
  const res = { code: 0, msg: '' };
  const mailConfig = getMailConfig();
  const summary = await analyzePending({ vk, _, mailConfig });
  res.summary = summary;
  return res;
};
