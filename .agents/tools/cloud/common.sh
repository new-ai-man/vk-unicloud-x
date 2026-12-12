#!/usr/bin/env bash
# 云函数工具公共配置：零配置自动探测，config.local.json 只用于覆盖。
# 可用环境变量覆盖：PROJECT_ROOT、CLOUD_CONFIG、UNI_CLOUD_DIR、ROUTER_NAME、PROVIDER、HBuilderX_CLI、PRJ_NAME、FUNCTION_NAME。

ROOT="${PROJECT_ROOT:-$(cd "$SCRIPT_DIR/../../.." && pwd)}"
CONFIG="${CLOUD_CONFIG:-$ROOT/.agents/config.local.json}"

if [ -f "$CONFIG" ] && ! python3 -m json.tool "$CONFIG" >/dev/null 2>&1; then
  printf 'ERROR: 配置文件不是合法 JSON: %s\n' "$CONFIG" >&2
  exit 1
fi

cfg() {
  [ -f "$CONFIG" ] || return 0
  python3 - "$CONFIG" "$1" <<'PY'
import json
import sys

path, key = sys.argv[1], sys.argv[2]
try:
    with open(path, encoding='utf-8') as f:
        obj = json.load(f)
except Exception as exc:
    print(f'ERROR: 配置文件不是合法 JSON: {path}: {exc}', file=sys.stderr)
    raise SystemExit(1)

cur = obj
for part in key.split('.'):
    if not isinstance(cur, dict) or part not in cur:
        raise SystemExit(0)
    cur = cur[part]
if cur is not None:
    print(cur)
PY
}

detect_cloud_dir() {
  local dir
  for dir in "$ROOT"/uniCloud-*; do
    [ -d "$dir" ] || continue
    basename "$dir"
    return 0
  done
  return 0
}

detect_provider() {
  case "$1" in
    *alipay*) printf 'alipay\n' ;;
    *aliyun*) printf 'aliyun\n' ;;
    *tcb*) printf 'tcb\n' ;;
    *) printf 'alipay\n' ;;
  esac
}

detect_router() {
  local dir
  [ -n "${CLOUD_DIR:-}" ] || return 0
  # 同目录下可能还有 ai-gateway 等基础设施函数，优先使用 router
  if [ -d "$ROOT/$CLOUD_DIR/cloudfunctions/router" ]; then
    printf 'router\n'
    return 0
  fi
  for dir in "$ROOT/$CLOUD_DIR/cloudfunctions"/*; do
    [ -d "$dir" ] || continue
    basename "$dir"
    return 0
  done
  return 0
}

detect_cli() {
  local path
  for path in \
    "/Applications/HBuilderX.app/Contents/MacOS/cli" \
    "$HOME/Applications/HBuilderX.app/Contents/MacOS/cli"; do
    if [ -x "$path" ]; then
      printf '%s\n' "$path"
      return 0
    fi
  done
  if command -v cli >/dev/null 2>&1; then
    command -v cli
    return 0
  fi
  if command -v mdfind >/dev/null 2>&1; then
    path="$(mdfind -name HBuilderX.app 2>/dev/null | head -1)"
    if [ -n "$path" ] && [ -x "$path/Contents/MacOS/cli" ]; then
      printf '%s\n' "$path/Contents/MacOS/cli"
      return 0
    fi
  fi
  printf '%s\n' "/Applications/HBuilderX.app/Contents/MacOS/cli"
}

CLOUD_DIR="${UNI_CLOUD_DIR:-$(cfg uniCloud.dir)}"
CLOUD_DIR="${CLOUD_DIR:-$(detect_cloud_dir)}"
CLOUD_DIR="${CLOUD_DIR:-uniCloud-alipay}"
ROUTER="${ROUTER_NAME:-$(cfg uniCloud.router)}"
ROUTER="${ROUTER:-$(detect_router)}"
ROUTER="${ROUTER:-router}"
PROVIDER="${PROVIDER:-$(cfg uniCloud.provider)}"
PROVIDER="${PROVIDER:-$(detect_provider "$CLOUD_DIR")}"
CLI="${HBuilderX_CLI:-$(cfg hbuilderx.cli)}"
CLI="${CLI:-$(detect_cli)}"
PRJ="${PRJ_NAME:-$(cfg project.name)}"
PRJ="${PRJ:-$(basename "$ROOT")}"
FUNCTION_NAME="${FUNCTION_NAME:-$(cfg uniCloud.functionName)}"
FUNCTION_NAME="${FUNCTION_NAME:-$ROUTER}"
DOCS_ROOT="${DOCS_ROOT:-$ROOT/.agents/docs/vk-unicloud/docs}"
if [ ! -d "$DOCS_ROOT" ]; then
  DOCS_ROOT="$ROOT/../vk-unicloud-docs/docs"
fi

export ROOT CONFIG CLOUD_DIR ROUTER PROVIDER CLI PRJ FUNCTION_NAME DOCS_ROOT
