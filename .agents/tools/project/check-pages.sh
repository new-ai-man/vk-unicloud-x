#!/usr/bin/env bash
# 页面注册与路由门禁：pages.json 合法、页面文件都有路由、导航目标存在。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"
FAIL=0
pass() { printf '  PASS  %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAIL=1; }

echo '== 页面注册与路由 =='

if python3 - <<'PY'
import json
import re
from pathlib import Path

root = Path('.')
pages_json = root / 'pages.json'
try:
    config = json.loads(pages_json.read_text(encoding='utf-8'))
except Exception as exc:
    raise SystemExit(f'pages.json 不是合法 JSON: {exc}')

routes = []
for page in config.get('pages', []):
    routes.append(page.get('path', ''))
for sub in config.get('subPackages', []):
    base = sub.get('root', '').rstrip('/')
    for page in sub.get('pages', []):
        routes.append(f"{base}/{page.get('path', '')}".strip('/'))

invalid = [r for r in routes if not r or r.startswith('/') or '..' in r.split('/')]
if invalid:
    raise SystemExit(f'路由格式不合法: {invalid[:5]}')

duplicates = sorted({r for r in routes if routes.count(r) > 1})
if duplicates:
    raise SystemExit(f'路由重复: {duplicates}')

route_set = set(routes)
missing_files = []
for route in routes:
    if not (root / f'{route}.uvue').is_file():
        missing_files.append(route)
if missing_files:
    raise SystemExit(f'路由文件不存在: {missing_files}')

# 页面目录下的 components/common 不是路由；其余页面文件必须注册。
page_files = []
page_roots = [root / 'pages', root / 'pages-template']
for base in page_roots:
  for path in base.rglob('*.uvue'):
    rel = path.relative_to(root).with_suffix('').as_posix()
    parts = rel.split('/')
    if 'components' in parts or 'common' in parts:
        continue
    page_files.append(rel)

orphans = sorted(set(page_files) - route_set)
if orphans:
    raise SystemExit(f'页面文件未注册到 pages.json: {orphans}')

# app.config.js 的登录页清单不能指向不存在的路由。
app_config = root / 'app.config.js'
if app_config.is_file():
    text = app_config.read_text(encoding='utf-8')
    marker = text.find('checkTokenPages')
    if marker >= 0:
        tail = text[marker:].split('checkSharePages', 1)[0]
        paths = re.findall(r'["\'](/pages(?:-template)?/[^"\']+)["\']', tail)
        bad = []
        for p in paths:
            route = p.lstrip('/').rstrip('/')
            if '*' in route:
                prefix = route.split('*', 1)[0].rstrip('/')
                if not any(r == prefix or r.startswith(prefix + '/') for r in route_set):
                    bad.append(p)
            elif route not in route_set:
                bad.append(p)
        if bad:
            raise SystemExit(f'checkTokenPages 指向不存在的路由: {sorted(set(bad))}')

# 扫描静态导航目标；动态拼接和外部 URL 不在本门禁范围。
nav_re = re.compile(r'["\'](/pages(?:-template)?/[^"\']+)["\']')
missing_targets = []
for base in page_roots:
  for path in base.rglob('*.uvue'):
    for lineno, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        for target in nav_re.findall(line):
            clean = target.split('?', 1)[0].split('#', 1)[0].rstrip('/')
            route = clean.lstrip('/')
            if route not in route_set:
                missing_targets.append(f'{path}:{lineno}: {target}')
if missing_targets:
    raise SystemExit('导航目标不存在:\n  ' + '\n  '.join(missing_targets[:20]))

print(f'路由 {len(routes)} 条，页面文件 {len(page_files)} 个，导航目标均可解析')
PY
then
  pass 'pages.json / 页面文件 / 导航目标'
else
  fail '页面注册或路由检查失败'
fi

echo
if [ "$FAIL" -eq 0 ]; then
  echo 'PAGES CHECK: PASS'
else
  echo 'PAGES CHECK: FAIL'
  exit 1
fi
