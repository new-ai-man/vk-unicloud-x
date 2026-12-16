#!/usr/bin/env node
// 部署门禁：校验 config/deploy.js、路由模式、页面 head 与 SSR 配置。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const errors = [];
const warnings = [];
const infos = [];

const { DEPLOY } = await import(pathToFileURL(path.join(ROOT, 'config/deploy.js')).href);
const { SITE_ORIGIN } = await import(pathToFileURL(path.join(ROOT, 'config/seo.js')).href);

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function contains(rel, needle) {
  return exists(rel) && read(rel).includes(needle);
}

const modes = ['static', 'ssr'];
const hostings = ['unicloud', 'nginx', 'apache', 'other'];
if (!modes.includes(DEPLOY.mode)) {
  errors.push(`mode 必须是 ${modes.join('/')}，当前为 ${DEPLOY.mode}`);
}
if (!hostings.includes(DEPLOY.hosting)) {
  errors.push(`hosting 必须是 ${hostings.join('/')}，当前为 ${DEPLOY.hosting}`);
}

const base = String(DEPLOY.base || '/');
if (!base.startsWith('/') || !base.endsWith('/')) {
  errors.push(`base 必须以 / 开头并以 / 结尾，当前为 ${base}`);
}
const basePath = base.replace(/\/$/, '') || '/';
const origin = String(DEPLOY.origin || '').replace(/\/+$/, '');
const fallbackPath = base === '/' ? '/index.html' : `${base}index.html`;

if (origin) {
  try {
    const originPath = new URL(origin).pathname.replace(/\/$/, '') || '/';
    if (originPath !== basePath) {
      errors.push(`origin 路径 ${originPath} 与 base ${basePath} 不一致；origin 需要包含 base 路径`);
    }
  } catch (e) {
    errors.push(`origin 不是合法 URL：${origin}`);
  }
  if (SITE_ORIGIN !== origin) {
    warnings.push('config/seo.js 的 SITE_ORIGIN 与 config/deploy.js 的 origin 不一致');
  }
} else {
  warnings.push('未配置 origin：canonical / OG URL / sitemap 不会生成，部署前请填写 config/deploy.js');
}

if (DEPLOY.mode === 'ssr') {
  const ssrBase = String(DEPLOY.ssrBase || '');
  if (!ssrBase && !origin) {
    errors.push('SSR 模式至少需要配置 ssrBase 或 origin');
  }
  if (ssrBase) {
    try {
      new URL(ssrBase);
    } catch (e) {
      errors.push(`ssrBase 不是合法 URL：${ssrBase}`);
    }
  }
  infos.push('SSR：client 上传前端网页托管，server 部署 uni-ssr 云函数，并配置 URL 化域名与跨域');
} else {
  infos.push('静态模式：部署前运行 npm run seo:build，然后上传完整 Web 发行目录');
}

const provider = ['alipay', 'aliyun', 'tcb'].find((item) => exists(`uniCloud-${item}`)) || '';
const alipayStatic = DEPLOY.mode === 'static' && DEPLOY.hosting === 'unicloud' && provider === 'alipay';

if (exists('manifest.json')) {
  let manifest = null;
  try {
    manifest = JSON.parse(read('manifest.json'));
  } catch (e) {
    errors.push('manifest.json 不是合法 JSON');
  }
  if (manifest) {
    const routerMode = manifest.web?.router?.mode || '';
    if (alipayStatic) {
      if (routerMode === 'history') {
        if (!contains('vite.config.js', 'generateSsrSite')) {
          errors.push('history 模式必须接入构建期预渲染 / 路由回退文件生成（generateSsrSite）');
        } else {
          warnings.push(
            '支付宝云静态托管不保留原路径的历史深链回退；构建已生成路由回退文件与 404.html，但仍需改用支持 history fallback 的静态托管（Nginx / Cloudflare Pages 等）或确认测试通过后再切换',
          );
        }
      } else if (routerMode !== 'hash') {
        errors.push(`静态部署路由模式必须是 history 或 hash，当前为 ${routerMode || '未配置'}`);
      }
    } else if (DEPLOY.mode === 'ssr') {
      if (routerMode !== 'history') {
        errors.push('SSR 模式必须使用 history 路由');
      }
    } else if (routerMode !== 'history') {
      warnings.push(`当前路由模式为 ${routerMode || '未配置'}；${DEPLOY.hosting} 部署推荐 history 加服务器回退`);
    }
  }
} else {
  errors.push('缺少 manifest.json');
}

if (!contains('index.html', '<!--head-meta-->')) {
  errors.push('index.html 缺少 <!--head-meta-->');
}
if (exists('pages-template/docs/detail.uvue')) {
  if (!contains('pages-template/docs/detail.uvue', 'page-meta')) {
    errors.push('文档详情页缺少 page-meta（标题/描述/OG）');
  }
} else if (!exists('docs')) {
  warnings.push('当前项目不包含文档站，跳过文档页 SEO 检查');
} else {
  errors.push('缺少 pages-template/docs/detail.uvue');
}

if (!contains('vite.config.js', 'config/deploy.js')) {
  errors.push('vite.config.js 没有引用 config/deploy.js');
}
if (!contains('config/seo.js', 'DEPLOY')) {
  errors.push('config/seo.js 没有从 config/deploy.js 读取站点地址');
}
if (exists('docs/README.md') && !contains('docs/README.md', 'SITE_ORIGIN')) {
  warnings.push('docs/README.md 没有说明 SITE_ORIGIN 部署配置');
}

switch (DEPLOY.hosting) {
  case 'unicloud':
    if (provider === 'alipay') {
      infos.push('支付宝云前端网页托管：构建已生成 404.html 与预渲染文档；history 模式还会生成路由回退文件，hash 模式应用页使用 #/ 路由');
    } else {
      infos.push(`uniCloud 前端网页托管：404 页面配置为 ${fallbackPath}（阿里云）或 404 → ${fallbackPath} 重定向（腾讯云）`);
    }
    break;
  case 'nginx':
    infos.push(`Nginx：location / { try_files $uri $uri/ ${fallbackPath}; }`);
    break;
  case 'apache':
    infos.push(`Apache：FallbackResource ${fallbackPath}`);
    break;
  default:
    infos.push(`其他静态服务器：未匹配路径回退到 ${fallbackPath}`);
    break;
}

console.log('== 部署配置 ==');
console.log(`  模式：${DEPLOY.mode} / ${DEPLOY.hosting}`);
console.log(`  基址：${base}`);
console.log(`  站点：${origin || '(未配置)'}`);
for (const info of infos) console.log(`  INFO  ${info}`);
for (const warning of warnings) console.log(`  WARN  ${warning}`);
for (const error of errors) console.log(`  FAIL  ${error}`);
if (errors.length) {
  console.log('DEPLOY CHECK: FAIL');
  process.exit(1);
}
console.log('DEPLOY CHECK: PASS');
