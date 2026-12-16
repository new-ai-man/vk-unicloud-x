#!/usr/bin/env node
// 演示清单生成器：以 config/showcase.manifest.json 为单一源，生成
// common/demo/catalog.js 与 config/pages.demo.json 的 subPackages。
// 用法：node .agents/tools/project/build-showcase.mjs [--check]
'use strict';

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const MANIFEST_PATH = path.join(ROOT, 'config/showcase.manifest.json');
const DOCS_CATALOG_PATH = path.join(ROOT, 'common/docs/catalog.js');
const CATALOG_PATH = path.join(ROOT, 'common/demo/catalog.js');
const PAGES_PATH = path.join(ROOT, 'config/pages.demo.json');
const CHECK = process.argv.includes('--check');

function fail(message) {
  console.error(`SHOWCASE: ${message}`);
  process.exit(1);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function readDocsCatalog() {
  const text = fs.readFileSync(DOCS_CATALOG_PATH, 'utf8');
  const match = text.match(/export\s+const\s+DOC_CATALOG\s*=\s*([\s\S]*);\s*$/);
  if (!match) fail('common/docs/catalog.js 格式不符合预期');
  return JSON.parse(match[1]);
}

function relativeRoute(root, route) {
  const prefix = `${root}/`;
  if (!route || !route.startsWith(prefix)) return '';
  return route.slice(prefix.length);
}

function pageFile(root, pagePath) {
  return path.join(ROOT, root, `${pagePath}.uvue`);
}

function previewFile(type, slug) {
  return path.join(ROOT, 'static/showcase', `${type}s`, `${slug}.jpg`);
}

function categoryEntries(items, preferredOrder) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item.category, (counts.get(item.category) || 0) + 1);
  }
  const order = Array.isArray(preferredOrder) && preferredOrder.length
    ? preferredOrder.filter((id) => counts.has(id))
    : Array.from(counts.keys());
  return order.map((id) => ({ id, count: counts.get(id) }));
}

function build() {
  const manifest = readJson(MANIFEST_PATH);
  const docs = readDocsCatalog();
  const types = manifest.types || [];
  const componentType = types.find((item) => item.id === 'component');
  if (!componentType) fail('manifest 缺少 component 类型');

  const excluded = new Set(manifest.components.excludeSlugs || []);
  const components = (docs.components || [])
    .filter((item) => item.demo && item.demo.startsWith(`${manifest.components.root}/`))
    .filter((item) => !excluded.has(item.slug))
    .map((item) => ({ ...item, type: 'component' }));

  const blocks = (manifest.blocks || []).map((item) => ({ ...item, type: 'block' }));
  const templates = (manifest.templates || []).map((item) => ({ ...item, type: 'template' }));

  if (!components.length) fail('没有解析到组件示例');
  if (!blocks.length) fail('manifest 没有 blocks');
  if (!templates.length) fail('manifest 没有 templates');

  const subPackages = types.map((type) => {
    const pages = [{ path: 'index', style: { navigationBarTitleText: type.indexTitle } }];
    if (type.detail !== false) {
      pages.push({ path: 'detail', style: { navigationBarTitleText: type.detailTitle } });
    }

    if (type.id === 'component') {
      for (const item of components) {
        pages.push({
          path: relativeRoute(type.root, item.demo),
          style: {
            navigationBarTitleText: item.title['zh-Hans'],
            navigationStyle: 'default',
          },
        });
      }
    } else {
      const items = type.id === 'block' ? blocks : templates;
      for (const item of items) {
        const relative = relativeRoute(type.root, item.demo);
        // 指向主包业务页（如 pages/mail）时只登记目录，不重复生成演示分包页面
        if (!relative) continue;
        pages.push({
          path: relative,
          style: { navigationBarTitleText: item.title['zh-Hans'] },
        });
      }
    }

    for (const extra of type.extraPages || []) {
      pages.push({ path: extra.path, style: extra.style });
    }

    const seen = new Set();
    for (const page of pages) {
      if (!page.path) fail(`${type.root} 存在空路由`);
      if (seen.has(page.path)) fail(`${type.root} 路由重复：${page.path}`);
      seen.add(page.path);
      if (!fs.existsSync(pageFile(type.root, page.path))) {
        fail(`页面文件不存在：${type.root}/${page.path}.uvue`);
      }
    }

    return { root: type.root, pages };
  });

  for (const pkg of manifest.fixedPackages || []) {
    for (const page of pkg.pages || []) {
      if (!fs.existsSync(pageFile(pkg.root, page.path))) {
        fail(`页面文件不存在：${pkg.root}/${page.path}.uvue`);
      }
    }
    subPackages.push(pkg);
  }

  for (const item of components) {
    if (!fs.existsSync(previewFile('component', item.slug))) {
      fail(`缺少组件预览图：static/showcase/components/${item.slug}.jpg`);
    }
  }
  for (const item of [...blocks, ...templates]) {
    if (item.preview === false) continue;
    if (!fs.existsSync(previewFile(item.type, item.slug))) {
      fail(`缺少预览图：static/showcase/${item.type}s/${item.slug}.jpg`);
    }
  }

  const demoTypes = types.map((item) => ({ id: item.id, labelKey: item.labelKey }));
  const demoCategories = {
    component: categoryEntries(components, (docs.categories || []).map((item) => item.id)),
    block: categoryEntries(blocks),
    template: categoryEntries(templates),
  };

  const catalogText = `// 由 .agents/tools/project/build-showcase.mjs 生成，请勿手改。
export const DEMO_TYPES = ${JSON.stringify(demoTypes, null, 2)};

const BLOCKS = ${JSON.stringify(blocks, null, 2)};

const TEMPLATES = ${JSON.stringify(templates, null, 2)};

const COMPONENTS = ${JSON.stringify(components, null, 2)};

export const DEMO_ITEMS = [...COMPONENTS, ...BLOCKS, ...TEMPLATES];

export const DEMO_CATEGORIES = ${JSON.stringify(demoCategories, null, 2)};

export function getDemoItems(type) {
  return DEMO_ITEMS.filter((item) => item.type === type);
}

export function getDemoItem(type, slug) {
  return DEMO_ITEMS.find((item) => item.type === type && item.slug === slug) || null;
}

export function localizeDemo(record, locale) {
  if (!record) return '';
  return record[locale] || record['zh-Hans'] || '';
}

export function demoPreview(item) {
  if (!item || item.preview === false) return '';
  return \`/static/showcase/\${item.type}s/\${item.slug}.jpg\`;
}
`;

  const pages = readJson(PAGES_PATH);
  const pagesNext = {
    easycom: pages.easycom,
    pages: pages.pages,
    subPackages,
    globalStyle: pages.globalStyle,
  };
  const pagesText = `${JSON.stringify(pagesNext, null, 2)}\n`;

  if (CHECK) {
    const catalogCurrent = fs.readFileSync(CATALOG_PATH, 'utf8');
    const pagesCurrent = fs.readFileSync(PAGES_PATH, 'utf8');
    const stale = [];
    if (catalogCurrent !== catalogText) stale.push('common/demo/catalog.js');
    if (pagesCurrent !== pagesText) stale.push('config/pages.demo.json');
    if (stale.length) {
      console.error(`SHOWCASE: FAIL 生成物已过期：${stale.join(', ')}`);
      console.error('运行 npm run showcase:build 更新。');
      process.exit(1);
    }
    console.log(`SHOWCASE: PASS（${components.length} 个组件，${blocks.length} 个模块，${templates.length} 个页面）`);
    return;
  }

  fs.writeFileSync(CATALOG_PATH, catalogText, 'utf8');
  fs.writeFileSync(PAGES_PATH, pagesText, 'utf8');
  console.log(`SHOWCASE: 已生成 ${components.length} 个组件、${blocks.length} 个模块、${templates.length} 个页面`);
  console.log('下一步：npm run pages:demo 重新生成 pages.json');
}

build();
