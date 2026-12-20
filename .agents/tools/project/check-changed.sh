#!/usr/bin/env bash
# 增量门禁薄包装：按 manifest 的 triggers 选择门禁；不启动、不重启 HBuilderX。
# 用法：
#   bash .agents/tools/project/check-changed.sh [--dry-run] [--mp] [--full] [--staged] [--platform=web,app,mp]
#   CHECK_BASE=origin/main bash ...   # 指定比较基线，默认 HEAD
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
ARGS=(--stage=changed)

for arg in "$@"; do
  case "$arg" in
    --dry-run|--staged|--mp) ARGS+=("$arg") ;;
    --full) ARGS+=(--stage=full) ;;
    --changed) ARGS+=(--stage=changed) ;;
    --platform=*|--base=*) ARGS+=("$arg") ;;
    -h|--help)
      sed -n '2,6p' "$0"; exit 0 ;;
    *) echo "未知参数: $arg" >&2; exit 2 ;;
  esac
done

exec node "$ROOT/.agents/gates/runner.mjs" "${ARGS[@]}"
