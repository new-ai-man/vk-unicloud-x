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
  'pages-template/vk/docs',
  'pages-template/vk/demo',
  'pages-template/uvx/basic',
  'pages-template/uvx/other',
  'pages-template/uvx/data',
  'pages-template/uvx/form',
  'pages-template/uvx/feedback',
  'pages-template/uvx/layout',
  'pages-template/uvx/navigation',
];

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
  pages.subPackages = pages.subPackages.filter((item) => item && !roots.has(item.root));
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

for (const demoRoot of DEMO_ROOTS) {
  fs.rmSync(path.join(root, demoRoot), { recursive: true, force: true });
}
fs.rmSync(path.join(root, 'pages-template/uvx'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'docs'), { recursive: true, force: true });
fs.rmSync(path.join(root, '.agents', 'tools', 'docs'), { recursive: true, force: true });
fs.rmSync(path.join(root, 'config', 'pages.demo.json'), { force: true });
fs.rmSync(path.join(root, '.agents', 'tools', 'project', 'pages-mode.js'), { force: true });

const packagePath = path.join(root, 'package.json');
if (fs.existsSync(packagePath)) {
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  if (pkg.scripts) {
    delete pkg.scripts['pages:app'];
    delete pkg.scripts['pages:demo'];
    delete pkg.scripts['pages:status'];
    delete pkg.scripts['demo:remove'];
    delete pkg.scripts['docs:install'];
    delete pkg.scripts['docs:dev'];
    delete pkg.scripts['docs:build'];
    delete pkg.scripts['docs:data'];
    if (pkg.scripts['design:check']) {
      pkg.scripts['design:check'] = 'bash .agents/tools/project/design.sh check';
    }
  }
  fs.writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
}

console.log('DEMO REMOVE: 已删除 pages-template 下的演示、文档和 78 个 uvx 示例，并关闭演示入口。');
console.log('DEMO REMOVE: pages-template/vk 下的登录、注册、注销和 404 保留。');
