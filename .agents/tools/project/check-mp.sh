#!/usr/bin/env bash
# 小程序编译门禁：只编译，不启动微信开发者工具。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
export PROJECT_ROOT="$ROOT"
source "$ROOT/.agents/tools/cloud/common.sh"
cd "$ROOT"

echo '== 小程序编译 =='
if [ ! -x "$CLI" ]; then
  echo '  SKIP  没有 HBuilderX CLI'
  echo 'MP CHECK: PASS (skipped)'
  exit 0
fi
LOG="$ROOT/.agents/evals/runs/full/mp-weixin.log"
mkdir -p "$(dirname "$LOG")"
set +e
"$CLI" launch mp-weixin --project "$ROOT" --compile true --continue-on-error true >"$LOG" 2>&1
code=$?
set -e
if [ "$code" -eq 0 ] && grep -q '编译成功' "$LOG"; then
  echo '  PASS  mp-weixin 编译成功'
  echo 'MP CHECK: PASS'
else
  echo "  FAIL  mp-weixin 编译（exit=$code）"
  tail -40 "$LOG"
  echo 'MP CHECK: FAIL'
  exit 1
fi
