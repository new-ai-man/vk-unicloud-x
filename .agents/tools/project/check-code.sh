#!/usr/bin/env bash
# 代码静态门禁：模板里的事件处理函数必须存在、项目内相对 import/a@ 别名必须可解析。
# 只查项目自有源码，不扫描 uni_modules / docs / 验收产物。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"

FAIL=0
pass() { printf '  PASS  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAIL=1; }

echo '== 代码静态检查 =='

if python3 - <<'PY'
import re
from pathlib import Path

skip_parts = {'uni_modules', 'node_modules', 'unpackage', '.git', '.agents', 'docs', 'static', 'dist'}

def project_files(suffixes):
    files = []
    for pattern in (f'**/*{ext}' for ext in suffixes):
        for path in Path('.').glob(pattern):
            if any(part in skip_parts for part in path.parts):
                continue
            files.append(path)
    return sorted(set(files))

event_errors = []
event_count = 0
for path in project_files(('.uvue', '.vue')):
    text = path.read_text(encoding='utf-8')
    template = re.search(r'<template>([\s\S]*)</template>', text)
    scripts = re.findall(r'<script[^>]*>([\s\S]*?)</script>', text)
    if not template or not scripts:
        continue
    template_body = re.sub(r'<!--[\s\S]*?-->', '', template.group(1))
    script_body = '\n'.join(scripts)
    script_body = re.sub(r'/\*[\s\S]*?\*/', '', script_body)
    script_body = re.sub(r'//[^\n]*', '', script_body)
    for match in re.finditer(r'@[A-Za-z][\w-]*(?:\.[\w-]+)*="([^"]+)"', template_body):
        expression = match.group(1).strip()
        if not re.fullmatch(r'[A-Za-z_$][\w$]*', expression):
            continue
        event_count += 1
        if not re.search(r'\b' + re.escape(expression) + r'\b', script_body):
            line = text[:match.start()].count('\n') + 1
            event_errors.append(f'{path}:{line}: 事件处理函数 `{expression}` 在脚本中不存在')

import_errors = []
import_count = 0
exts = ['', '.js', '.ts', '.uts', '.vue', '.uvue', '.json', '.css', '.scss', '.mjs']
for path in project_files(('.uvue', '.vue', '.ts', '.uts', '.js', '.mjs')):
    text = path.read_text(encoding='utf-8')
    if path.suffix in ('.uvue', '.vue'):
        scripts = re.findall(r'<script[^>]*>([\s\S]*?)</script>', text)
        if not scripts:
            continue
        code = '\n'.join(scripts)
    else:
        code = text
    code = re.sub(r'/\*[\s\S]*?\*/', '', code)
    code = re.sub(r'//[^\n]*', '', code)
    for match in re.finditer(r'''(?:\bfrom\s+|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]''', code):
        spec = match.group(1)
        if not (spec.startswith('.') or spec.startswith('@/')):
            continue
        import_count += 1
        clean = spec.split('?')[0].split('#')[0]
        base = Path('.') if clean.startswith('@/') else path.parent
        rel = clean[2:] if clean.startswith('@/') else clean
        target = base / rel
        found = any((target.parent / (target.name + ext)).exists() for ext in exts)
        found = found or any((target / ext).exists() for ext in exts)
        if not found:
            line = text[:match.start()].count('\n') + 1
            import_errors.append(f'{path}:{line}: 无法解析引用 `{spec}`')

errors = event_errors + import_errors
for message in errors:
    print(f'FAIL  {message}')
if errors:
    raise SystemExit(1)
print(f'模板事件引用: {event_count} 处处理函数均可解析')
print(f'本地模块引用: {import_count} 处路径均可解析')
PY
then pass '模板事件/本地引用静态扫描'; else fail '模板事件/本地引用静态扫描'; fi

echo
if [ "$FAIL" -eq 0 ]; then
  echo 'CODE CHECK: PASS'
else
  echo 'CODE CHECK: FAIL'
  exit 1
fi
