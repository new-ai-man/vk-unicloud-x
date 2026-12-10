import { DEPLOY } from './deploy.js';

// 站点完整访问地址（含子目录），由 config/deploy.js 统一维护。
export const SITE_ORIGIN = String(DEPLOY.origin || '').replace(/\/+$/, '');

export const SITE_NAME = 'vk-unicloud-x';

export const SITE_DESCRIPTION = '基于 uni-app x 与 vk-unicloud 的模板项目文档。';
