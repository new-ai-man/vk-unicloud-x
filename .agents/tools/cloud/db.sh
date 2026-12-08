#!/usr/bin/env bash
# 校验并上传 uniCloud 数据表 schema/index。
# 用法：./.agents/tools/cloud/db.sh vk-feedback
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
DB_DIR="$ROOT/$CLOUD_DIR/database"

usage() {
  cat <<USAGE
用法:
  ./.agents/tools/cloud/db.sh <table>

示例:
  ./.agents/tools/cloud/db.sh vk-feedback

约定文件:
  $CLOUD_DIR/database/<table>.schema.json
  $CLOUD_DIR/database/<table>.index.json
USAGE
}

fail() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

if [ "$#" -ne 1 ]; then
  usage
  exit 2
fi

TABLE="$1"
[[ "$TABLE" =~ ^[a-z][a-z0-9_-]*$ ]] || fail "表名不合法: $TABLE"
[ -x "$CLI" ] || fail "找不到可执行的 HBuilderX CLI: $CLI"

SCHEMA="$DB_DIR/$TABLE.schema.json"
INDEX="$DB_DIR/$TABLE.index.json"
[ -f "$SCHEMA" ] || fail "缺少 schema: $SCHEMA"
[ -f "$INDEX" ] || fail "缺少 index: $INDEX"

python3 -m json.tool "$SCHEMA" >/dev/null || fail "schema 不是合法 JSON: $SCHEMA"
python3 -m json.tool "$INDEX" >/dev/null || fail "index 不是合法 JSON: $INDEX"
python3 - "$SCHEMA" <<'PY'
import json
import sys

with open(sys.argv[1], encoding='utf-8') as f:
    schema = json.load(f)
if schema.get('bsonType') != 'object':
    raise SystemExit('schema 根节点必须是 bsonType=object')
PY

printf '==> 上传数据表 %s (%s)\n' "$TABLE" "$PROVIDER"
printf '    schema=%s\n' "${SCHEMA#$ROOT/}"
printf '    index =%s\n' "${INDEX#$ROOT/}"

set +e
OUT="$("$CLI" cloud functions --upload db \
  --prj "$PRJ" --provider "$PROVIDER" --name "$TABLE.schema.json" 2>&1)"
STATUS=$?
set -e

printf '%s\n' "$OUT"
if [ "$STATUS" -ne 0 ]; then
  fail "HBuilderX CLI 退出码: $STATUS"
fi

if printf '%s' "$OUT" | grep -Eq '失败|Error|error'; then
  if printf '%s' "$OUT" | grep -Eq '已存在|already exists|exists'; then
    printf 'INFO 表已存在，按幂等成功处理\n'
  else
    fail "上传数据表失败"
  fi
fi

if ! printf '%s' "$OUT" | grep -Eq '成功|OK'; then
  fail "未检测到上传成功标记"
fi

printf 'PASS 数据表 Schema 已上传: %s\n' "$TABLE"
printf 'WARN 索引文件未由 CLI 5.38 单独上传；请在 uniCloud 控制台确认 %s.index.json 已生效。\n' "$TABLE"
printf '     下一步: ./.agents/tools/cloud/run.sh client/<service>.<action> '"'"'{"..."}'"'"'\n'
