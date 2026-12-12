#!/usr/bin/env bash
# 本地运行 vk 单路由云函数。
# 用法：./.agents/tools/cloud/run.sh client/feedback.pub_list '{"limit":5}'
# 说明：脚本会临时改写 router.param.json，执行结束后自动恢复。
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
PARAM="$ROOT/$CLOUD_DIR/cloudfunctions/$ROUTER/router.param.json"

usage() {
  cat <<'USAGE'
用法:
  ./.agents/tools/cloud/run.sh <url> [data-json]

示例:
  ./.agents/tools/cloud/run.sh client/feedback.pub_list '{"limit":5}'
  ./.agents/tools/cloud/run.sh client/feedback.pub_submit '{"nickname":"测试","content":"本地联调","rating":5}'
  ./.agents/tools/cloud/run.sh mail/kh/presetList '{}'

注意:
  kh/sys 接口需要在 router.param.json 里填入有效的 uniIdToken

环境变量:
  HBUILDERX_CLI  HBuilderX CLI 路径
  PRJ_NAME        HBuilderX 项目名（默认当前目录名）
  PROVIDER        云厂商（默认 alipay）
  FUNCTION_NAME   云函数名（默认 router）
USAGE
}

fail() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  usage
  exit 2
fi

URL="$1"
DATA_JSON="${2-}"
if [ -z "$DATA_JSON" ]; then
  DATA_JSON='{}'
fi

[[ "$URL" =~ ^[A-Za-z0-9_./-]+$ ]] || fail "URL 不合法: $URL"
[ -x "$CLI" ] || fail "找不到可执行的 HBuilderX CLI: $CLI"
[ -f "$PARAM" ] || fail "找不到 router.param.json: $PARAM"

if [[ "$URL" == *.* ]]; then
  # 云对象：service.action
  SERVICE_REL="${URL%.*}"
  METHOD="${URL##*.}"
  [[ "$METHOD" =~ ^[A-Za-z0-9_]+$ ]] || fail "方法名不合法: $METHOD"
  SERVICE_FILE="$ROOT/$CLOUD_DIR/cloudfunctions/$ROUTER/service/${SERVICE_REL}.js"
  [ -f "$SERVICE_FILE" ] || fail "service 文件不存在: $SERVICE_FILE"
  if ! grep -Eq "(^|[[:space:]])${METHOD}[[:space:]]*:" "$SERVICE_FILE"; then
    fail "service 中找不到方法: $METHOD ($SERVICE_FILE)"
  fi
else
  # 单文件云函数：service/path/file
  SERVICE_FILE="$ROOT/$CLOUD_DIR/cloudfunctions/$ROUTER/service/${URL}.js"
  [ -f "$SERVICE_FILE" ] || fail "service 文件不存在: $SERVICE_FILE"
  if ! grep -Eq '(^|[[:space:]])main[[:space:]]*[:=]' "$SERVICE_FILE"; then
    fail "service 中找不到 main 导出: $SERVICE_FILE"
  fi
fi

if ! printf '%s' "$DATA_JSON" | python3 -c 'import json,sys; d=json.load(sys.stdin); assert isinstance(d, dict)' 2>/dev/null; then
  fail "data 必须是 JSON 对象: $DATA_JSON"
fi

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/uni-cloud-run.XXXXXX")"
BACKUP="$TMP_DIR/router.param.json"
LOG="$TMP_DIR/run.log"
LOCK_DIR="$ROOT/.tmp/cloud-run.lock"
LOCK_ACQUIRED=0

cleanup() {
  if [ -f "$BACKUP" ]; then
    cp "$BACKUP" "$PARAM"
  fi
  rm -rf "$TMP_DIR"
  if [ "$LOCK_ACQUIRED" -eq 1 ]; then
    rmdir "$LOCK_DIR" 2>/dev/null || true
  fi
}
trap cleanup EXIT

mkdir -p "$ROOT/.tmp"
if ! mkdir "$LOCK_DIR" 2>/dev/null; then
  fail "另一个本地运行正在进行（锁: $LOCK_DIR）；确认没有进程后删除该目录"
fi
LOCK_ACQUIRED=1

cp "$PARAM" "$BACKUP"
python3 - "$PARAM" "$URL" "$DATA_JSON" <<'PY'
import json
import sys

path, url, data_json = sys.argv[1:4]
with open(path, encoding='utf-8') as f:
    obj = json.load(f)
obj['$url'] = url
obj['data'] = json.loads(data_json)
with open(path, 'w', encoding='utf-8') as f:
    json.dump(obj, f, ensure_ascii=False, indent=2)
    f.write('\n')
PY

printf '==> 本地运行 %s\n' "$URL"
printf '    prj=%s provider=%s function=%s\n' "$PRJ" "$PROVIDER" "$FUNCTION_NAME"

set +e
"$CLI" cloud functions --run cloudfunction \
  --prj "$PRJ" --provider "$PROVIDER" --name "$FUNCTION_NAME" 2>&1 | tee "$LOG"
STATUS=${PIPESTATUS[0]}
set -e

if [ "$STATUS" -ne 0 ]; then
  fail "HBuilderX CLI 退出码: $STATUS"
fi
if grep -Eq '运行异常|not found collection|Error:|失败' "$LOG"; then
  fail "云函数返回异常，完整输出见上方"
fi
if ! grep -Eq '"code"[[:space:]]*:[[:space:]]*0' "$LOG"; then
  fail "未检测到 code:0，按失败处理"
fi

RESULT_LINE="$(grep -E '执行结果|运行异常' "$LOG" | tail -1 || true)"
if [ -n "$RESULT_LINE" ]; then
  printf 'RESULT %s\n' "$RESULT_LINE"
fi
printf 'PASS 本地运行通过（router.param.json 已恢复）\n'
