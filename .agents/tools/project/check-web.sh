#!/usr/bin/env bash
# Web 兼容与样式隔离门禁。只检查项目代码，不扫描 uni_modules / docs / 验收产物。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"

FAIL=0
pass() { printf '  PASS  %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAIL=1; }

echo '== Web 与样式隔离 =='

# 1. 官方要求：vapor 必须用样式隔离 2.0；VDOM 也显式写 2，避免默认策略回退。
if python3 - <<'PY'
import json
from pathlib import Path

manifest = json.loads(Path('manifest.json').read_text(encoding='utf-8'))
config = manifest.get('uni-app-x', {})
version = str(config.get('styleIsolationVersion', ''))
if version != '2':
    raise SystemExit(f"styleIsolationVersion={version or '缺失'}，应为 2")
print(f"manifest: vapor={config.get('vapor')} styleIsolationVersion={version}")
PY
then pass 'manifest 样式隔离 2.0'; else fail 'manifest 未显式开启样式隔离 2.0'; fi

# 2. H5 入口文件；旧 app.vue 是官方 Web FAQ 里的典型失败点。
if [ -f App.uvue ] && [ -f index.html ]; then
  pass '存在 App.uvue 与 index.html'
else
  fail '缺少 App.uvue 或 index.html'
fi
if [ -f app.vue ]; then
  fail '存在旧 app.vue，会触发 Web 运行失败'
fi

# 3. 源码扫描：样式隔离 2.0 不支持的穿透写法、Web 不支持的 Vue 特性、平台差异。
if python3 - <<'PY'
import re
from pathlib import Path

root = Path('.')
skip_parts = {'uni_modules', 'docs', 'node_modules', 'unpackage', '.agents', '.tmp', '.git', 'vendor', 'electron'}
files = []
for pattern in ('**/*.uvue', '**/*.vue', '**/*.ts', '**/*.uts', '**/*.js'):
    for path in root.glob(pattern):
        if any(part in skip_parts or part.startswith('uniCloud-') for part in path.parts):
            continue
        files.append(path)

errors = []
warnings = []
deep_re = re.compile(r'(:deep\s*\(|::v-deep|/deep/)')
vue_once_re = re.compile(r'\bv-once\b|\bv-memo\b')
root_parent_re = re.compile(r'\$(root|parent)\b')
dom_re = re.compile(r'\b(window|document)\.')
fixed_re = re.compile(r'position\s*:\s*fixed')

for path in sorted(set(files)):
    try:
        lines = path.read_text(encoding='utf-8').splitlines()
    except UnicodeDecodeError:
        continue
    h5_stack = []
    h5_active = False
    for number, line in enumerate(lines, 1):
        stripped = line.strip()
        directive = stripped[3:].strip() if stripped.startswith('//') else stripped
        if directive.startswith('#ifdef'):
            condition = ('H5' in directive or 'WEB' in directive)
            h5_stack.append((h5_active, condition))
            h5_active = h5_active or condition
            continue
        if directive.startswith('#ifndef'):
            condition = not ('H5' in directive or 'WEB' in directive)
            h5_stack.append((h5_active, condition))
            h5_active = h5_active or condition
            continue
        if directive.startswith('#else'):
            if h5_stack:
                parent, condition = h5_stack[-1]
                h5_active = parent and not condition
            continue
        if directive.startswith('#endif'):
            h5_active = h5_stack.pop()[0] if h5_stack else False
            continue
        if stripped.startswith(('//', '*', '<!--')):
            continue
        if deep_re.search(line):
            errors.append(f'{path}:{number}: 样式隔离 2.0 下不要使用 :deep / ::v-deep / /deep/')
        if vue_once_re.search(line):
            errors.append(f'{path}:{number}: Web 端不支持 v-once / v-memo')
        if root_parent_re.search(line):
            errors.append(f'{path}:{number}: $root / $parent 在 Web 与 App 行为不同，禁止使用')
        if dom_re.search(line) and not h5_active:
            errors.append(f'{path}:{number}: window/document 只能在 #ifdef H5 内使用')
        if fixed_re.search(line):
            warnings.append(f'{path}:{number}: position: fixed 在 Web 相对视口、App 相对页面，确认是整页弹层')

for message in warnings:
    print(f'WARN  {message}')
if errors:
    for message in errors:
        print(f'FAIL  {message}')
    raise SystemExit(1)
print(f'源码扫描: {len(set(files))} 个文件，无禁用写法')
PY
then pass 'Web/样式隔离源码扫描'; else fail '发现 Web 或样式隔离禁用写法'; fi

# 4. 页面 attrs 透传：Web 路由 query 会作为 attrs 传给页面组件；页面必须关闭透传，
#    根为 uvx-page 时由 uvx-page 自身兜底。否则 Vue 会报 Extraneous non-props attributes。
if python3 - <<'PY'
import json, re
from pathlib import Path

data = json.loads(Path('pages.json').read_text(encoding='utf-8'))
paths = [item['path'] for item in data.get('pages', [])]
for pkg in data.get('subPackages', []):
    for item in pkg.get('pages', []):
        paths.append(f"{pkg['root']}/{item['path']}")

def script_code(text: str) -> str:
    match = re.search(r'<script[^>]*>([\s\S]*?)</script>', text)
    if not match:
        return ''
    code = match.group(1)
    code = re.sub(r'/\*[\s\S]*?\*/', '', code)
    return re.sub(r'//[^\n]*', '', code)

def disables_attrs(text: str) -> bool:
    return bool(re.search(r'defineOptions\s*\(\s*\{[\s\S]*?\binheritAttrs\s*:\s*false', script_code(text)))

uvx_page = Path('uni_modules/uvx-ui/components/uvx-page/uvx-page.uvue')
uvx_ok = uvx_page.exists() and disables_attrs(uvx_page.read_text(encoding='utf-8'))

errors = []
for path in paths:
    file = Path(path + '.uvue')
    if not file.exists():
        continue
    text = file.read_text(encoding='utf-8')
    if disables_attrs(text):
        continue
    tmpl = re.search(r'<template>([\s\S]*?)</template>', text)
    root = ''
    if tmpl:
        cleaned = re.sub(r'<!--[\s\S]*?-->', '', tmpl.group(1)).strip()
        first = re.match(r'<([a-zA-Z0-9_-]+)', cleaned)
        root = first.group(1) if first else ''
    if root == 'uvx-page':
        if not uvx_ok:
            errors.append(f'{file}: 根为 uvx-page，但 uvx-page 未设置 inheritAttrs: false')
        continue
    errors.append(f"{file}: 页面未设置 defineOptions({{ inheritAttrs: false }})；Web 路由 query 会作为 attrs 透传并触发 Vue 警告")

for message in errors:
    print(f'FAIL  {message}')
if errors:
    raise SystemExit(1)
print(f'页面 attrs 透传: {len(paths)} 个页面已关闭透传或由 uvx-page 兜底')
PY
then pass '页面 attrs 透传门禁'; else fail '页面 attrs 透传门禁'; fi

echo
if [ "$FAIL" -eq 0 ]; then
  echo 'WEB CHECK: PASS'
else
  echo 'WEB CHECK: FAIL'
  exit 1
fi
