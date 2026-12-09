#!/usr/bin/env bash
# HBuilderX 预览守护：先检测已有服务，默认不重启、不停止。
# 用法：
#   bash .agents/tools/project/dev.sh status   # 有: 打印 URL 退出 0；无: 退出 3
#   bash .agents/tools/project/dev.sh start    # 仅在确认没有预览时启动
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
PROJECT_ROOT="$ROOT"; source "$ROOT/.agents/tools/cloud/common.sh"
CMD="${1:-status}"
PORTS="${PREVIEW_PORTS:-5173 5174}"

find_preview() {
  for port in $PORTS; do
    if curl -fsS --max-time 2 "http://127.0.0.1:${port}/" >/dev/null 2>&1; then
      local pid
      pid="$(lsof -nP -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null | head -1 || true)"
      echo "http://127.0.0.1:${port} pid=${pid:-unknown}"
      return 0
    fi
  done
  return 1
}

case "$CMD" in
  status)
    if url="$(find_preview)"; then
      echo "PREVIEW: RUNNING $url"
      echo "提示：可直接复用；不要重新运行 HBuilderX，也不要在脚本退出时 stop。"
      exit 0
    fi
    echo "PREVIEW: NOT_RUNNING"
    echo "提示：需要先让用户在 HBuilderX 里运行到浏览器，或显式允许临时无头启动。"
    exit 3
    ;;
  start)
    if url="$(find_preview)"; then
      echo "PREVIEW: RUNNING $url（不重复启动）"
      exit 0
    fi
    if [ ! -x "$CLI" ]; then
      echo "HBuilderX CLI 不存在: $CLI" >&2
      exit 2
    fi
    echo "启动 HBuilderX Web（仅此次；不会自动停止）..."
    "$CLI" launch web --project "$ROOT" --compile false --continue-on-error true >/tmp/vk-hbuilderx-preview.log 2>&1 &
    for _ in $(seq 1 60); do
      if url="$(find_preview)"; then
        echo "PREVIEW: RUNNING $url"
        exit 0
      fi
      sleep 1
    done
    echo "启动超时，日志: /tmp/vk-hbuilderx-preview.log" >&2
    exit 1
    ;;
  *)
    echo "用法: $0 [status|start]" >&2
    exit 2
    ;;
esac
