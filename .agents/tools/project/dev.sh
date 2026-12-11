#!/usr/bin/env bash
# HBuilderX 预览守护：先检测已有服务，默认不重启、不停止。
# 用法：
#   bash .agents/tools/project/dev.sh status   # 有: 打印 URL 退出 0；无: 退出 3
#   bash .agents/tools/project/dev.sh start    # 仅在确认没有预览时启动
#   bash .agents/tools/project/dev.sh doctor   # 只检查失联的 HBuilderX 子进程
#   bash .agents/tools/project/dev.sh clean    # 结束失联的 HBuilderX 子进程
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

main_pids() {
  pgrep -f '/Applications/HBuilderX.app/Contents/MacOS/HBuilderX' 2>/dev/null || true
}

subtree_pids() {
  local parent="$1" child
  echo "$parent"
  for child in $(pgrep -P "$parent" 2>/dev/null || true); do
    subtree_pids "$child"
  done
}

# HBuilderX 主进程异常退出时，plugin-manager 子进程可能变成孤儿并 100% CPU 空转。
# 只处理 --hostProcessId 已不在当前 HBuilderX 进程列表里的 manager。
clean_orphans() {
  local dry="${1:-0}"
  local mains host pid
  mains="$(main_pids)"
  local targets=()

  for pid in $(pgrep -f 'HBuilderX.app/Contents/HBuilderX/plugins/plugin-manager/out.js' 2>/dev/null || true); do
    host="$(ps -p "$pid" -o command= 2>/dev/null | sed -n 's/.*--hostProcessId \([0-9][0-9]*\).*/\1/p')"
    [ -n "$host" ] || continue
    if printf '%s\n' "$mains" | grep -qx "$host"; then
      continue
    fi
    targets+=("$pid")
    echo "ORPHAN pid=$pid host=$host $(ps -p "$pid" -o etime=,pcpu= 2>/dev/null | awk '{print "etime="$1" cpu="$2"%"}')"
  done

  if [ ${#targets[@]} -eq 0 ]; then
    echo 'OK 没有发现失联的 HBuilderX 子进程'
    return 0
  fi

  if [ "$dry" -eq 1 ]; then
    echo "发现 ${#targets[@]} 个失联进程；运行 bash .agents/tools/project/dev.sh clean 结束它们"
    return 0
  fi

  local all=()
  for pid in "${targets[@]}"; do
    while IFS= read -r line; do
      [ -n "$line" ] && all+=("$line")
    done < <(subtree_pids "$pid")
  done

  kill -TERM "${all[@]}" 2>/dev/null || true
  sleep 2

  local alive=()
  for pid in "${all[@]}"; do
    if kill -0 "$pid" 2>/dev/null; then alive+=("$pid"); fi
  done
  if [ ${#alive[@]} -gt 0 ]; then
    kill -9 "${alive[@]}" 2>/dev/null || true
  fi
  echo "CLEAN: 已结束 ${#targets[@]} 个失联 manager 及其子进程"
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
      echo "PREVIEW: RUNNING ${url}（不重复启动）"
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
  doctor)
    clean_orphans 1
    ;;
  clean)
    clean_orphans 0
    ;;
  *)
    echo "用法: $0 [status|start|doctor|clean]" >&2
    exit 2
    ;;
esac
