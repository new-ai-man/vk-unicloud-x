#!/usr/bin/env bash
# 新建一整套 vk 业务骨架：service + dao + schema + index + 演示页面。
# 用法：./.agents/tools/cloud/new.sh <service> [table] [--force]
# 示例：./.agents/tools/cloud/new.sh client/article vk-article
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
TEMPLATE_DIR="$ROOT/.agents/templates/cloud"
FORCE=0
ARGS=()

for arg in "$@"; do
  if [ "$arg" = "--force" ]; then
    FORCE=1
  else
    ARGS+=("$arg")
  fi
done

usage() {
  cat <<USAGE
用法:
  ./.agents/tools/cloud/new.sh <service> [table] [--force]

示例:
  ./.agents/tools/cloud/new.sh client/article vk-article

产物:
  $CLOUD_DIR/cloudfunctions/$ROUTER/service/<service>.js
  $CLOUD_DIR/cloudfunctions/$ROUTER/dao/modules/<key>Dao.js
  $CLOUD_DIR/database/<table>.schema.json
  $CLOUD_DIR/database/<table>.index.json
  pages/demo/<name>/<name>.uvue

脚本不会自动改 pages.json / app.config.js / dao/config.js，只打印需要粘贴的片段。
USAGE
}

fail() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

if [ "${#ARGS[@]}" -lt 1 ] || [ "${#ARGS[@]}" -gt 2 ]; then
  usage
  exit 2
fi

SERVICE="${ARGS[0]}"
SERVICE="${SERVICE%.js}"
[[ "$SERVICE" =~ ^[a-z][a-z0-9_/-]*$ ]] || fail "service 不合法（小写字母开头，可含 _ / -）: $SERVICE"
SERVICE_NAME="${SERVICE##*/}"
SERVICE_KEY="$(printf '%s' "$SERVICE_NAME" | awk -F'[-_]' '{ out=$1; for (i=2; i<=NF; i++) out=out toupper(substr($i,1,1)) substr($i,2); print out }')"
DAO_CLASS="$(printf '%s' "$SERVICE_KEY" | awk '{ print toupper(substr($0,1,1)) substr($0,2) }')Dao"
TABLE="${ARGS[1]:-vk-$SERVICE_NAME}"
[[ "$TABLE" =~ ^[a-z][a-z0-9_-]*$ ]] || fail "table 不合法: $TABLE"
TITLE="${TITLE:-$SERVICE_NAME}"

SERVICE_FILE="$ROOT/$CLOUD_DIR/cloudfunctions/$ROUTER/service/$SERVICE.js"
DAO_FILE="$ROOT/$CLOUD_DIR/cloudfunctions/$ROUTER/dao/modules/${SERVICE_KEY}Dao.js"
SCHEMA_FILE="$ROOT/$CLOUD_DIR/database/$TABLE.schema.json"
INDEX_FILE="$ROOT/$CLOUD_DIR/database/$TABLE.index.json"
PAGE_DIR="$ROOT/pages/demo/$SERVICE_NAME"
PAGE_FILE="$PAGE_DIR/$SERVICE_NAME.uvue"

FILES=("$SERVICE_FILE" "$DAO_FILE" "$SCHEMA_FILE" "$INDEX_FILE" "$PAGE_FILE")
if [ "$FORCE" -ne 1 ]; then
  for file in "${FILES[@]}"; do
    [ ! -e "$file" ] || fail "文件已存在: ${file#"$ROOT"/}（确认覆盖加 --force）"
  done
fi

for template in service.js dao.js schema.json index.json page.uvue; do
  [ -f "$TEMPLATE_DIR/$template" ] || fail "缺少模板: $TEMPLATE_DIR/$template"
done

mkdir -p "$(dirname "$SERVICE_FILE")" "$(dirname "$DAO_FILE")" "$(dirname "$SCHEMA_FILE")" "$PAGE_DIR"

python3 - "$TEMPLATE_DIR/service.js" "$SERVICE_FILE" "$SERVICE" "$TABLE" "$TITLE" "${SERVICE_KEY}Dao" <<'PY'
import sys
from pathlib import Path

src, dst, service, table, title, dao_key = sys.argv[1:7]
text = Path(src).read_text(encoding='utf-8')
for key, value in {
    '__SERVICE__': service,
    '__TABLE__': table,
    '__TITLE__': title,
    '__DAO_KEY__': dao_key,
}.items():
    text = text.replace(key, value)
Path(dst).write_text(text, encoding='utf-8')
PY

python3 - "$TEMPLATE_DIR/dao.js" "$DAO_FILE" "$SERVICE_KEY" "$DAO_CLASS" <<'PY'
import sys
from pathlib import Path

src, dst, dao_key, class_name = sys.argv[1:5]
text = Path(src).read_text(encoding='utf-8')
for key, value in {
    '__DAO_KEY__': dao_key,
    '__CLASS_NAME__': class_name,
}.items():
    text = text.replace(key, value)
Path(dst).write_text(text, encoding='utf-8')
PY

cp "$TEMPLATE_DIR/schema.json" "$SCHEMA_FILE"
cp "$TEMPLATE_DIR/index.json" "$INDEX_FILE"

python3 - "$TEMPLATE_DIR/page.uvue" "$PAGE_FILE" "$SERVICE" "$TABLE" "$SERVICE_NAME" "$TITLE" <<'PY'
import sys
from pathlib import Path

src, dst, service, table, name, title = sys.argv[1:7]
text = Path(src).read_text(encoding='utf-8')
for key, value in {
    '__SERVICE__': service,
    '__TABLE__': table,
    '__SERVICE_NAME__': name,
    '__TITLE__': title,
    '{{TITLE}}': title,
}.items():
    text = text.replace(key, value)
Path(dst).write_text(text, encoding='utf-8')
PY

printf 'PASS 已创建:\n'
printf '  %s\n' "${FILES[@]#"$ROOT"/}"
printf '\n下一步 1/2：在 %s/cloudfunctions/%s/dao/config.js 增加表名（脚本不自动改全局配置）:\n' "$CLOUD_DIR" "$ROUTER"
printf '  %s: "%s", // %s表\n' "$SERVICE_KEY" "$TABLE" "$TITLE"
printf '  并在文件头 @property 增加: @property {string} %s - %s表\n' "$SERVICE_KEY" "$TITLE"
printf '\n下一步 2/2：在 pages.json 注册页面（脚本不自动改全局配置）:\n'
printf '  {\n'
printf '    "path": "pages/demo/%s/%s",\n' "$SERVICE_NAME" "$SERVICE_NAME"
printf '    "style": { "navigationBarTitleText": "%s" }\n' "$TITLE"
printf '  }\n'
printf '\n本地联调（确认上面两处已配置后）:\n'
printf "  ./.agents/tools/cloud/check-cloud.sh\n"
printf "  ./.agents/tools/cloud/run.sh %s.pub_list '{}'\n" "$SERVICE"
