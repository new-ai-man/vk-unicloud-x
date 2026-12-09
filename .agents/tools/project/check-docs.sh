#!/usr/bin/env bash
# 文档站构建门禁：docs 存在且依赖已安装时，必须能构建。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"
echo '== 文档站构建 =='
if [ ! -d docs ]; then
  echo '  SKIP  没有 docs（干净项目）'
  echo 'DOCS CHECK: PASS (skipped)'
  exit 0
fi
if [ ! -x docs/node_modules/.bin/vitepress ]; then
  echo '  WARN  docs 依赖未安装，跳过构建（先 npm run docs:install）'
  echo 'DOCS CHECK: PASS (skipped)'
  exit 0
fi
if npm --prefix docs run build >/tmp/vk-docs-build.log 2>&1; then
  echo '  PASS  vitepress build'
  echo 'DOCS CHECK: PASS'
else
  echo '  FAIL  vitepress build'
  tail -40 /tmp/vk-docs-build.log
  echo 'DOCS CHECK: FAIL'
  exit 1
fi
