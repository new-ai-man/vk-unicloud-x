#!/usr/bin/env node
'use strict';

// 页面配置开关：app = 只保留真实业务；demo = 真实业务 + 项目演示 + 官方组件示例。
// 唯一完整源是 config/pages.demo.json，pages.json 由本脚本生成，不要手改 pages.json。

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../../..');
const sourcePath = path.join(root, 'config/pages.demo.json');
const pagesPath = path.join(root, 'pages.json');
const demoConfigPath = path.join(root, 'config/demo.js');

const DEMO_ROOTS = new Set([
  'pages/demo',
  'pages/basic',
  'pages/other',
  'pages/data',
  'pages/form',
  'pages/feedback',
  'pages/layout',
  'pages/navigation',
]);

function fail(message) {
  console.error(`PAGES MODE: ${message}`);
  process.exit(1);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function baseConfig(demo) {
  const pages = clone(demo);
  pages.pages = (pages.pages || []).filter((page) => {
    const route = String(page && page.path || '');
    return !Array.from(DEMO_ROOTS).some((rootPath) => route === rootPath || route.startsWith(`${rootPath}/`));
  });
  pages.subPackages = (pages.subPackages || []).filter((pkg) => pkg && !DEMO_ROOTS.has(pkg.root));
  return pages;
}

function writeJson(file, value) {
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function writeDemoFlag(enabled) {
  fs.writeFileSync(
    demoConfigPath,
    `// 演示区开关：首页只在 true 时显示“进入演示”；由 pages-mode.js 切换。
export const DEMO_ENABLED = ${enabled ? 'true' : 'false'};
`,
    'utf8',
  );
}

function currentMode() {
  if (!fs.existsSync(pagesPath)) return 'missing';
  const pages = readJson(pagesPath);
  const roots = new Set((pages.subPackages || []).map((item) => item && item.root));
  return roots.has('pages/demo') ? 'demo' : 'app';
}

function main() {
  const mode = process.argv[2];
  if (mode === 'status') {
    const pages = readJson(pagesPath);
    console.log(`PAGES MODE: ${currentMode()}`);
    console.log(`PAGES MODE: ${(pages.pages || []).length} 个主页面，${(pages.subPackages || []).length} 个分包`);
    return;
  }
  if (mode !== 'app' && mode !== 'demo') {
    fail('用法：node .agents/tools/project/pages-mode.js <app|demo|status>');
  }
  if (!fs.existsSync(sourcePath)) {
    fail('缺少 config/pages.demo.json；这是页面配置的唯一完整源。');
  }

  const demo = readJson(sourcePath);
  const next = mode === 'demo' ? demo : baseConfig(demo);
  writeJson(pagesPath, next);
  writeDemoFlag(mode === 'demo');

  console.log(`PAGES MODE: ${mode} 已生成 pages.json（${(next.pages || []).length} 个主页面，${(next.subPackages || []).length} 个分包）`);
  if (mode === 'app') {
    console.log('PAGES MODE: pages/demo 与官方示例未注册；页面代码仍在磁盘，但不会进入 App 构建。');
  }
}

main();
