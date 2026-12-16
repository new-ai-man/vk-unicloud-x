#!/usr/bin/env bash
# HBuilderX 预览守护：先检测已有服务，默认不重启、不停止。
# 用法：
#   bash .agents/tools/project/dev.sh status   # 有: 打印 URL 退出 0；无: 退出 3；配置比进程新: 退出 4
#   bash .agents/tools/project/dev.sh start    # 仅在确认没有可用预览时启动（过期会自动重启）
#   bash .agents/tools/project/dev.sh restart  # 无条件结束现有预览并重新启动
#   bash .agents/tools/project/dev.sh doctor   # 只检查失联的 HBuilderX 子进程
#   bash .agents/tools/project/dev.sh clean    # 结束失联的 HBuilderX 子进程
#
# 为什么要有「过期」检测：
#   HBuilderX 的 HMR 只更新 window.__uniConfig，不会重建路由实例。所以改过
#   manifest.json 的 web.router.mode（hash <-> history）之后，旧预览会长期停留在旧模式里：
#   表现为 hash 地址、手机壳 iframe 全部回退到首页，外层却可能看起来正常。
#   旧预览服务不会自己退，必须重启。这里用「预览进程启动时间 vs manifest.json 修改时间」判定过期。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
PROJECT_ROOT="$ROOT"; source "$ROOT/.agents/tools/cloud/common.sh"
CMD="${1:-status}"
PORTS="${PREVIEW_PORTS:-5173 5174}"
# 影响前端路由/页面注册、且不会被 HMR 正确重建的输入文件。
ROUTE_FILES=("$ROOT/manifest.json")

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

port_of() { printf '%s' "$1" | sed -n 's|.*:\([0-9][0-9]*\)[^0-9]*$|\1|p'; }
pid_of() { printf '%s' "$1" | sed -n 's/.*pid=\([0-9][0-9]*\).*/\1/p'; }

# 进程已运行秒数（用 etime，避免 lstart 的本地化问题）。
uptime_seconds() {
  local pid="$1" e days=0 rest h=0 m=0 s=0
  e="$(ps -p "$pid" -o etime= 2>/dev/null | tr -d ' ')"
  [ -n "$e" ] || return 1
  rest="$e"
  case "$e" in *-*) days="${e%%-*}"; rest="${e#*-}";; esac
  local a b c
  IFS=: read -r a b c <<<"$rest"
  if [ -n "$c" ]; then h="$a"; m="$b"; s="$c"; else m="$a"; s="$b"; fi
  echo $(( 10#${days:-0} * 86400 + 10#${h:-0} * 3600 + 10#${m:-0} * 60 + 10#${s:-0} ))
}

# 若运行中的预览早于某个 ROUTE_FILES 的修改时间，打印该文件并返回 0。
stale_file() {
  local url="$1" pid start mtime f
  pid="$(pid_of "$url")"
  [ -n "$pid" ] || return 1
  local up
  up="$(uptime_seconds "$pid")" || return 1
  start=$(( $(date +%s) - up ))
  for f in "${ROUTE_FILES[@]}"; do
    [ -f "$f" ] || continue
    mtime="$(stat -f %m "$f" 2>/dev/null)" || continue
    # 5 秒宽限，避免刚启动/刚保存造成的边界抖动
    if [ "$mtime" -gt $(( start + 5 )) ]; then echo "$f"; return 0; fi
  done
  return 1
}

stop_preview() {
  local url="$1" port pid
  port="$(port_of "$url")"; pid="$(pid_of "$url")"
  [ -n "$pid" ] && kill "$pid" 2>/dev/null || true
  for _ in $(seq 1 30); do
    if ! curl -fsS --max-time 1 "http://127.0.0.1:${port:-5173}/" >/dev/null 2>&1; then return 0; fi
    sleep 0.5
  done
  [ -n "$pid" ] && kill -9 "$pid" 2>/dev/null || true
  sleep 1
}

launch_preview() {
  if [ ! -x "$CLI" ]; then
    echo "HBuilderX CLI 不存在: $CLI" >&2
    exit 2
  fi
  echo "启动 HBuilderX Web（仅此次；不会自动停止）..."
  "$CLI" launch web --project "$ROOT" --compile false --continue-on-error true >/tmp/vk-hbuilderx-preview.log 2>&1 &
  local url
  for _ in $(seq 1 60); do
    if url="$(find_preview)"; then
      echo "PREVIEW: RUNNING $url"
      return 0
    fi
    sleep 1
  done
  echo "启动超时，日志: /tmp/vk-hbuilderx-preview.log" >&2
  exit 1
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
      if f="$(stale_file "$url")"; then
        echo "PREVIEW: STALE $url"
        echo "原因：$f 比预览进程新，路由模式等配置未生效，手机壳/路由可能回退到首页。"
        echo "修复：bash .agents/tools/project/dev.sh restart"
        exit 4
      fi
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
      if f="$(stale_file "$url")"; then
        echo "PREVIEW: STALE ${url}（${f} 比预览新），自动重启..."
        stop_preview "$url"
      else
        echo "PREVIEW: RUNNING ${url}（不重复启动）"
        exit 0
      fi
    fi
    launch_preview
    ;;
  restart)
    if url="$(find_preview)"; then
      echo "PREVIEW: 结束旧预览 $url"
      stop_preview "$url"
    fi
    launch_preview
    ;;
  doctor)
    clean_orphans 1
    ;;
  clean)
    clean_orphans 0
    ;;
  *)
    echo "用法: $0 [status|start|restart|doctor|clean]" >&2
    exit 2
    ;;
esac
