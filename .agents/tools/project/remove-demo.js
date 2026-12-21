#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const rootArg = process.argv.indexOf('--root');
const root = rootArg > 0
  ? path.resolve(process.argv[rootArg + 1])
  : path.resolve(__dirname, '../../..');
const pagesJsonPath = path.join(root, 'pages.json');
const demoConfigPath = path.join(root, 'config/demo.js');

const DEMO_ROOTS = [
  'pages-template/components',
  'pages-template/blocks',
  'pages-template/showcase',
  'pages-template/docs',
];

const DEMO_PAGES = new Map([
  ['pages-template/templates', new Set(['index', 'detail'])],
]);

function fail(message) {
  console.error(`DEMO REMOVE: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(pagesJsonPath)) fail('找不到 pages.json');

let pages;
try {
  pages = JSON.parse(fs.readFileSync(pagesJsonPath, 'utf8'));
} catch (error) {
  fail(`pages.json 不是合法 JSON：${error.message}`);
}

const roots = new Set(DEMO_ROOTS);
if (Array.isArray(pages.subPackages)) {
  pages.subPackages = pages.subPackages
    .filter((item) => item && !roots.has(item.root))
    .map((item) => {
      const hidden = DEMO_PAGES.get(item.root);
      if (!hidden) return item;
      return {
        ...item,
        pages: (item.pages || []).filter((page) => !hidden.has(page.path)),
      };
    });
}
if (Array.isArray(pages.pages)) {
  pages.pages = pages.pages.filter((item) => {
    const route = String(item && item.path || '');
    return !DEMO_ROOTS.some((demoRoot) => route === demoRoot || route.startsWith(`${demoRoot}/`));
  });
}
fs.writeFileSync(pagesJsonPath, `${JSON.stringify(pages, null, 2)}\n`, 'utf8');

if (fs.existsSync(demoConfigPath)) {
  fs.writeFileSync(demoConfigPath, "// 干净项目不包含演示区。\nexport const DEMO_ENABLED = false;\n", 'utf8');
}

const appConfigPath = path.join(root, 'app.config.js');
if (fs.existsSync(appConfigPath)) {
  let appConfig = fs.readFileSync(appConfigPath, 'utf8');
  for (const demoRoot of DEMO_ROOTS) {
    const route = `/${demoRoot}/*`;
    appConfig = appConfig.replace(new RegExp(`\\s*['"]${route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"],?`, 'g'), '');
  }
  for (const route of ['/pages-template/templates/index', '/pages-template/templates/detail']) {
    appConfig = appConfig.replace(new RegExp(`\\s*['"]${route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"],?`, 'g'), '');
  }
  fs.writeFileSync(appConfigPath, appConfig, 'utf8');
}

const vitePath = path.join(root, 'vite.config.js');
if (fs.existsSync(vitePath)) {
  let vite = fs.readFileSync(vitePath, 'utf8');
  vite = vite.replace("import { generateSsrSite } from './.agents/tools/docs/build-ssr.mjs';\n", '');
  vite = vite.replace(
    /\n\s*\/\/ 构建期预渲染公开文档与首页首屏；history 模式下再生成应用入口回退文件。\n\s*const result = await generateSsrSite\(\{ outDir \}\);\n\s*console\.log\(`SSR: 预渲染 \$\{result\.pages\} 个页面，生成 \$\{result\.routes\} 个路由回退文件`\);\n/,
    '\n',
  );
  fs.writeFileSync(vitePath, vite, 'utf8');
}

const homePath = path.join(root, 'pages', 'index', 'index.uvue');
if (fs.existsSync(homePath)) {
  let home = fs.readFileSync(homePath, 'utf8');
  home = home.replace(
    /\n\s*<view v-if="demoEnabled" class="home-grid">[\s\S]*?<\/view>\s*\n\s*<view v-else class="home-actions">/,
    '\n        <view class="home-actions">',
  );
  home = home.replace("  import { DEMO_ENABLED } from '@/config/demo.js';\n", '');
  home = home.replace('  const demoEnabled = DEMO_ENABLED;\n', '');
  home = home.replace(/\n  const entries = \[[\s\S]*?\n  \];\n/, '\n');
  home = home.replace(/\n  function openEntry\(entry\) \{[\s\S]*?\n  \}\n/, '\n');
  fs.writeFileSync(homePath, home, 'utf8');
}

for (const demoRoot of DEMO_ROOTS) {
  fs.rmSync(path.join(root, demoRoot), { recursive: true, force: true });
}
fs.rmSync(path.join(root, 'pages-template/components'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'pages-template/templates/index.uvue'), { force: true });
fs.rmSync(path.join(root, 'pages-template/templates/detail.uvue'), { force: true });
fs.rmSync(path.join(root, 'docs'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'static', 'showcase'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'common', 'demo'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'config', 'showcase.manifest.json'), { force: true });
fs.rmSync(path.join(root, '.agents', 'tools', 'project', 'build-showcase.mjs'), { force: true });
fs.rmSync(path.join(root, '.agents', 'tools', 'project', 'capture-showcase.py'), { force: true });
fs.rmSync(path.join(root, '.agents', 'tools', 'docs'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'config', 'pages.demo.json'), { force: true });
fs.rmSync(path.join(root, '.agents', 'tools', 'project', 'pages-mode.js'), { force: true });

const handoffPath = path.join(root, '.agents', 'handoff', 'HANDOFF.md');
if (fs.existsSync(handoffPath)) {
  const handoff = fs.readFileSync(handoffPath, 'utf8')
    .replace(/^status:.*$/m, 'status: done')
    .replace(/^base_commit:.*$/m, 'base_commit: 无')
    .replace(/^next:.*$/m, 'next: "无"');
  fs.writeFileSync(handoffPath, handoff, 'utf8');
}

const packagePath = path.join(root, 'package.json');
if (fs.existsSync(packagePath)) {
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  if (pkg.scripts) {
    delete pkg.scripts['pages:app'];
    delete pkg.scripts['pages:demo'];
    delete pkg.scripts['pages:status'];
    delete pkg.scripts['demo:remove'];
    delete pkg.scripts['docs:data'];
    delete pkg.scripts['seo:build'];
    delete pkg.scripts['ssr:build'];
    delete pkg.scripts['showcase:build'];
    delete pkg.scripts['showcase:check'];
    delete pkg.scripts['showcase:previews'];
    if (pkg.scripts['design:check']) {
      pkg.scripts['design:check'] = 'bash .agents/tools/project/design.sh check';
    }
  }
  fs.writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
}

console.log('DEMO REMOVE: 已删除 pages-template 下的展示、模块、页面入口、文档和组件示例，并关闭演示入口。');
console.log('DEMO REMOVE: pages-template/templates 下的登录、注册、注销和 404 保留。');
