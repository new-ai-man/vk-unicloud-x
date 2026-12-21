#!/usr/bin/env bash
# Electron 桌面壳门禁：检查入口文件、安全基线、构建配置、静态服务器行为与文档契约。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"

STATUS=0
pass() { printf '  PASS  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; STATUS=1; }

echo '== Electron 桌面壳 =='

for f in electron/package.json electron/main.js electron/preload.js electron/server.js electron/electron-builder.yml electron/README.md; do
  if [ -f "$f" ]; then
    pass "存在 $f"
  else
    fail "缺少 $f"
  fi
done

if python3 - <<'PY'
import json
import re
from pathlib import Path

errors = []

def read(rel):
    path = Path(rel)
    if not path.is_file():
        errors.append(f'缺少 {rel}')
        return ''
    return path.read_text(encoding='utf-8')

try:
    pkg = json.loads(read('electron/package.json') or '{}')
except json.JSONDecodeError as error:
    errors.append(f'electron/package.json 不是合法 JSON：{error}')
    pkg = {}

if pkg:
    if pkg.get('main') != 'main.js':
        errors.append(f"electron/package.json main={pkg.get('main')!r}，应为 'main.js'")
    deps = pkg.get('devDependencies', {})
    for name in ('electron', 'electron-builder'):
        if name not in deps:
            errors.append(f'electron/package.json 缺少 devDependency {name}')
    scripts = pkg.get('scripts', {})
    for name in ('start', 'dev', 'smoke', 'pack', 'dist'):
        if not scripts.get(name):
            errors.append(f'electron/package.json 缺少脚本 {name}')

main = read('electron/main.js')
preload = read('electron/preload.js')
server = read('electron/server.js')
builder = read('electron/electron-builder.yml')
readme = read('electron/README.md')

checks = [
    ('main.js', main, [
        ('contextIsolation: true', '开启 contextIsolation'),
        ('nodeIntegration: false', '关闭 nodeIntegration'),
        ('sandbox: true', '开启 sandbox'),
        ('webSecurity: true', '保留 webSecurity'),
        ('setWindowOpenHandler', '拦截 window.open 并交给系统浏览器'),
        ('will-navigate', '拦截站外跳转'),
        ('requestSingleInstanceLock', '单实例锁'),
        ('startStaticServer', '通过本地静态服务器加载页面'),
        ('process.resourcesPath', '打包后从 resources/web 读取产物'),
    ]),
    ('preload.js', preload, [
        ('contextBridge.exposeInMainWorld', '通过 contextBridge 暴露只读桥接'),
    ]),
    ('server.js', server, [
        ('127.0.0.1', '默认监听回环地址'),
        ('closeAllConnections', '关闭时释放连接'),
    ]),
]
for label, text, items in checks:
    for needle, desc in items:
        if needle not in text:
            errors.append(f'electron/{label} 缺少 {desc}（{needle}）')

forbidden = [
    ('main.js', main, r'nodeIntegration\s*:\s*true', '禁止 nodeIntegration: true'),
    ('main.js', main, r'webSecurity\s*:\s*false', '禁止 webSecurity: false'),
    ('main.js', main, r'allowRunningInsecureContent\s*:\s*true', '禁止 allowRunningInsecureContent'),
    ('preload.js', preload, r"\brequire\s*\(\s*['\"]fs['\"]\s*\)", 'preload 不直接暴露 Node 模块'),
]
for label, text, pattern, desc in forbidden:
    if re.search(pattern, text):
        errors.append(f'electron/{label} {desc}')

if '../unpackage/dist/build/web' not in builder or 'to: web' not in builder:
    errors.append('electron-builder.yml 需要把 ../unpackage/dist/build/web 打进 resources/web')
if 'asar: true' not in builder:
    errors.append('electron-builder.yml 需要开启 asar')

for needle, desc in [
    ('57322', '默认端口 57322'),
    ('57321', '开发预览端口 57321'),
    ('unpackage/dist/build/web', 'Web 构建产物目录'),
    ('本地云函数', '本地云函数说明'),
    ('npm --prefix electron install', '安装依赖说明'),
    ('--smoke', '冒烟命令说明'),
]:
    if needle not in readme:
        errors.append(f'electron/README.md 缺少 {desc}（{needle}）')

if errors:
    for item in errors:
        print(f'FAIL  {item}')
    raise SystemExit(1)
print('入口文件、安全基线与构建配置一致')
PY
then
  pass '入口与配置检查'
else
  fail '入口与配置检查'
fi

if node --check electron/main.js >/dev/null && node --check electron/preload.js >/dev/null && node --check electron/server.js >/dev/null; then
  pass 'Electron 脚本语法'
else
  fail 'Electron 脚本语法'
fi

# 静态服务器行为测试：不依赖 electron 包，直接测 server.js。
if node - <<'JS'
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { startStaticServer } = require('./electron/server.js');

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'electron-server-'));
  try {
    fs.mkdirSync(path.join(root, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(root, 'index.html'), '<!doctype html><title>smoke</title><div id="app">ok</div>');
    fs.writeFileSync(path.join(root, 'assets', 'app.js'), 'console.log(1)');

    const server = await startStaticServer({ root, port: 0 });
    const get = async (urlPath, init) => {
      const res = await fetch(server.origin + urlPath, init);
      return { status: res.status, type: res.headers.get('content-type') || '', body: await res.text() };
    };

    const home = await get('/');
    if (home.status !== 200 || !home.body.includes('id="app"')) throw new Error('首页加载失败');
    const asset = await get('/assets/app.js');
    if (asset.status !== 200 || !asset.type.includes('javascript')) throw new Error('静态资源 MIME 错误');
    const route = await get('/pages/foo/bar');
    if (route.status !== 200 || !route.body.includes('id="app"')) throw new Error('history 路由回退失败');
    const missing = await get('/missing.js');
    if (missing.status !== 404) throw new Error('缺失资源应返回 404');
    const traversal = await get('/..%2f..%2fpackage.json');
    if (traversal.status !== 403) throw new Error('路径穿越应返回 403');
    const head = await get('/', { method: 'HEAD' });
    if (head.status !== 200 || head.body !== '') throw new Error('HEAD 请求失败');
    const post = await get('/', { method: 'POST' });
    if (post.status !== 405) throw new Error('非 GET/HEAD 应返回 405');
    await server.close();

    const scoped = await startStaticServer({ root, port: 0, base: '/docs' });
    const scopedHome = await fetch(scoped.origin + '/docs/');
    if (scopedHome.status !== 200) throw new Error('--base 首页加载失败');
    const scopedAsset = await fetch(scoped.origin + '/docs/assets/app.js');
    if (scopedAsset.status !== 200) throw new Error('--base 静态资源加载失败');
    const outside = await fetch(scoped.origin + '/other');
    if (outside.status !== 404) throw new Error('--base 之外路径应返回 404');
    await scoped.close();

    console.log('  PASS  静态服务器：首页 / 资源 / 路由回退 / 404 / 穿越拦截 / HEAD / 405 / base');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
})().catch((error) => {
  console.error(`  FAIL  静态服务器：${error.message}`);
  process.exit(1);
});
JS
then
  :
else
  fail '静态服务器行为'
fi

exit "$STATUS"
