#!/usr/bin/env bash
# 文档数据门禁：Markdown 源存在时，生成的 catalog / 三语数据必须可重复生成。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"

echo '== 文档数据 =='
if [ ! -d docs ]; then
  echo '  SKIP  没有 docs（干净项目）'
elif [ ! -f .agents/tools/docs/build-docs.mjs ]; then
  echo '  FAIL  缺少 .agents/tools/docs/build-docs.mjs'
  echo 'DOCS CHECK: FAIL'
  exit 1
elif [ ! -d node_modules/markdown-it ]; then
  echo '  WARN  根目录依赖未安装，跳过数据重新生成校验（先 npm install）'
elif node .agents/tools/docs/build-docs.mjs --check; then
  echo '  PASS  文档数据可重复生成'
else
  echo '  FAIL  文档数据与 Markdown 源不一致，运行 npm run docs:data'
  echo 'DOCS CHECK: FAIL'
  exit 1
fi

echo '== 多语言 key =='
python3 - <<'PY'
import json
from pathlib import Path

files = ['locale/zh-Hans.json', 'locale/zh-Hant.json', 'locale/en.json']
if not all(Path(name).is_file() for name in files):
    raise SystemExit('缺少 locale 三语文件')
data = {name: set(json.loads(Path(name).read_text(encoding='utf-8'))) for name in files}
base = data[files[0]]
for name in files[1:]:
    missing = base - data[name]
    extra = data[name] - base
    if missing or extra:
        raise SystemExit(f'{name}: missing={sorted(missing)} extra={sorted(extra)}')
print(f'  PASS  {len(base)} 个 key 三语对齐')
PY
echo 'DOCS CHECK: PASS'
