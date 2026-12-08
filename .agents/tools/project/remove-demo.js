#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const rootArg = process.argv.indexOf('--root');
const root = rootArg > 0
  ? path.resolve(process.argv[rootArg + 1])
  : path.resolve(__dirname, '../../..');
const demoDir = path.join(root, 'pages/demo');
const pagesJsonPath = path.join(root, 'pages.json');
const demoConfigPath = path.join(root, 'config/demo.js');

function fail(message) {
  console.error(`DEMO REMOVE: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(demoDir)) {
  console.log('DEMO REMOVE: pages/demo 不存在，已经是移除状态。');
  process.exit(0);
}

if (!fs.existsSync(pagesJsonPath)) fail('找不到 pages.json');

let pages;
try {
  pages = JSON.parse(fs.readFileSync(pagesJsonPath, 'utf8'));
} catch (error) {
  fail(`pages.json 不是合法 JSON：${error.message}`);
}

const before = JSON.stringify(pages);
if (Array.isArray(pages.subPackages)) {
  pages.subPackages = pages.subPackages.filter((item) => item && item.root !== 'pages/demo');
}
if (Array.isArray(pages.pages)) {
  pages.pages = pages.pages.filter((item) => !String(item && item.path || '').startsWith('pages/demo/'));
}
if (JSON.stringify(pages) === before) {
  fail('pages.json 里没有找到 pages/demo 子包，已停止，避免误删目录。');
}
fs.writeFileSync(pagesJsonPath, `${JSON.stringify(pages, null, 2)}\n`, 'utf8');

if (fs.existsSync(demoConfigPath)) {
  fs.writeFileSync(demoConfigPath, "// 演示区已移除；保留这个开关，避免首页继续显示演示入口。\nexport const DEMO_ENABLED = false;\n", 'utf8');
}

fs.rmSync(demoDir, { recursive: true, force: true });
console.log('DEMO REMOVE: 已删除 pages/demo，并关闭首页演示入口。');
console.log('DEMO REMOVE: 登录、注册、注销和业务页面未改动。');
