'use strict';

const DEFAULT_AI_FEATURES = {
  analysis: true,
  summary: true,
  translate: true,
  draft: true,
  // 自动整理：AI 分析置信度高时按建议自动星标 / 归档
  autoOrganize: false,
};

function normalizeFeatures(input) {
  const source = input && typeof input === 'object' ? input : {};
  const result = {};
  Object.keys(DEFAULT_AI_FEATURES).forEach((key) => {
    result[key] = source[key] === undefined ? DEFAULT_AI_FEATURES[key] : Boolean(source[key]);
  });
  return result;
}

/**
 * 读取用户级邮件设置，AI 开关与具体邮箱账号无关，缺省全部开启
 */
async function getMailSettings(vk, userId) {
  if (!userId) return { ai: { ...DEFAULT_AI_FEATURES } };
  const row = await vk.daoCenter.mailSettingDao.findByWhereJson({ user_id: userId });
  return { ai: normalizeFeatures(row && row.ai) };
}

/**
 * 保存 AI 功能开关，不存在时自动创建
 */
async function saveAiSettings(vk, userId, ai) {
  const features = normalizeFeatures(ai);
  const existing = await vk.daoCenter.mailSettingDao.findByWhereJson({ user_id: userId });
  if (existing) {
    await vk.daoCenter.mailSettingDao.updateById({
      id: existing._id,
      dataJson: { ai: features, _update_time: Date.now() },
    });
  } else {
    await vk.daoCenter.mailSettingDao.add({ user_id: userId, ai: features });
  }
  return features;
}

function isAiOn(settings, feature) {
  return Boolean(settings && settings.ai && settings.ai[feature]);
}

module.exports = {
  DEFAULT_AI_FEATURES,
  getMailSettings,
  saveAiSettings,
  isAiOn,
};
