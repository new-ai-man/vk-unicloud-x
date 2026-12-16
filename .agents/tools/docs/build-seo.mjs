#!/usr/bin/env node
// 生成 seo/sitemap.xml 与 seo/robots.txt。
// 公开文档使用构建期预渲染的真实路径（/docs/<slug>/、/zh-Hant/docs/<slug>/、/en/docs/<slug>/）。
// 应用页仅在 history 模式下写入 sitemap；hash 模式不提交 #/ 地址。
// 用法：SITE_ORIGIN=https://docs.example.com npm run seo:build

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const CATALOG = path.join(ROOT, 'common/docs/catalog.js');
const OUT_DIR = path.join(ROOT, 'seo');

const seoConfig = await import(pathToFileURL(path.join(ROOT, 'config/seo.js')).href);
const deployConfig = await import(pathToFileURL(path.join(ROOT, 'config/deploy.js')).href);
const origin = String(process.env.SITE_ORIGIN || seoConfig.SITE_ORIGIN || '').replace(/\/+$/, '');

if (!origin) {
  console.error('SEO: 缺少 SITE_ORIGIN。');
  console.error('请设置环境变量，例如：SITE_ORIGIN=https://docs.example.com npm run seo:build');
  process.exit(1);
}

const basePath = String(deployConfig.DEPLOY.base || '/').replace(/\/$/, '') || '/';
const originPath = new URL(origin).pathname.replace(/\/$/, '') || '/';
if (basePath !== originPath) {
  console.error(`SEO: SITE_ORIGIN 路径 ${originPath} 与 DEPLOY.base ${basePath} 不一致。`);
  console.error('请让 config/deploy.js 的 origin 包含 base 路径，或修正 base。');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const routerMode = manifest.web?.router?.mode === 'history' ? 'history' : 'hash';

const { DOC_CATALOG } = await import(pathToFileURL(CATALOG).href);
const today = new Date().toISOString().slice(0, 10);
const urls = [];

function add(pathname, priority, changefreq) {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const isStaticDoc = /^(?:en\/|zh-Hant\/)?docs\//.test(clean.replace(/^\/+/, ''));
  const loc = clean === '/' ? `${origin}/` : `${origin}${routerMode === 'hash' && !isStaticDoc ? '/#' : ''}${clean}`;
  urls.push({ loc, priority, changefreq });
}

const LOCALE_PREFIX = { 'zh-Hans': '', 'zh-Hant': 'zh-Hant/', en: 'en/' };
const docSlugs = [...(DOC_CATALOG.guides || []), ...(DOC_CATALOG.components || [])].map((item) => item.slug);

// 应用壳：只有 history 深链才需要服务器回退到 index.html；hash 模式的应用页不是独立 URL，不写入 sitemap。
add('/', '1.0', 'weekly');
if (routerMode === 'history') {
  add('/pages-template/components/index', '0.8', 'weekly');
  add('/pages-template/blocks/index', '0.8', 'weekly');
  add('/pages-template/templates/index', '0.8', 'weekly');
}

// 构建期预渲染的公开文档页：索引页与每个 slug 的真实路径。
for (const [locale, prefix] of Object.entries(LOCALE_PREFIX)) {
  add(`/${prefix}docs/`, locale === 'zh-Hans' ? '0.9' : '0.7', 'weekly');
  for (const slug of docSlugs) {
    add(`/${prefix}docs/${encodeURIComponent(slug)}/`, locale === 'zh-Hans' ? '0.8' : '0.6', 'monthly');
  }
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (item) => `  <url>
    <loc>${escapeXml(item.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml
`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(OUT_DIR, 'robots.txt'), robots, 'utf8');
console.log(`SEO: 已生成 ${urls.length} 条 ${routerMode} 路由 URL（文档为预渲染真实路径） → seo/sitemap.xml、seo/robots.txt`);
