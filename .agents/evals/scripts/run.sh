#!/usr/bin/env bash
# 全流程验收：合并页面片段 → 静态检查 → HBuilderX CLI 编译 → 浏览器冒烟。
# 用法：bash .agents/evals/scripts/run.sh [--allow-headless] [--changed]
#   --changed         只跑改动相关门禁（推荐日常使用）
#   --allow-headless  没有 HBuilderX 预览时，允许脚本临时启动；否则直接退出 3
set -euo pipefail

if [ "${1:-}" = "--changed" ]; then
  shift
  ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
  exec bash "$ROOT/.agents/tools/project/check-changed.sh" "$@"
fi
ALLOW_HEADLESS=0
for arg in "$@"; do
  case "$arg" in
    --allow-headless) ALLOW_HEADLESS=1 ;;
    -h|--help) sed -n '2,6p' "$0"; exit 0 ;;
    *) echo "未知参数: $arg" >&2; exit 2 ;;
  esac
done

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
export PROJECT_ROOT="$ROOT"
source "$ROOT/.agents/tools/cloud/common.sh"
HB_CLI="$CLI"
cd "$ROOT"
PREVIEW_OK=0
if bash "$ROOT/.agents/tools/project/dev.sh" status >/tmp/vk-preview-status.txt 2>&1; then
  PREVIEW_OK=1
fi
if [ "$PREVIEW_OK" -eq 0 ] && [ "$ALLOW_HEADLESS" -eq 0 ]; then
  echo "NEED_CONFIRM: 没有检测到 HBuilderX Web 预览。"
  echo "请先在 HBuilderX 里运行到浏览器；或显式加 --allow-headless 允许临时启动。"
  exit 3
fi
if [ ! -x "$HB_CLI" ]; then
  echo "HBuilderX CLI 不存在或不可执行: $HB_CLI" >&2
  echo "可用 HBuilderX_CLI=/path/to/cli 指定" >&2
  exit 2
fi

echo '== 1/7 合并 pages.fragment.json =='
python3 .agents/evals/scripts/merge_pages.py

echo '== 2/7 静态验收 =='
bash .agents/evals/scripts/check.sh

echo '== 3/7 文档站构建 =='
bash "$ROOT/.agents/tools/project/check-docs.sh"

echo '== 4/7 CLI 模板集成 =='
bash "$ROOT/.agents/tools/project/check-cli.sh"

echo '== 5/7 HBuilderX 编译 =='
if [ "$PREVIEW_OK" -eq 1 ]; then
  echo "  REUSE 已有预览 $(grep -o 'http://[^ ]*' /tmp/vk-preview-status.txt | head -1)；跳过编译，不重启 HBuilderX"
else
  LOG=".agents/evals/runs/full/compile.log"
  mkdir -p "$(dirname "$LOG")"
  python3 - "$HB_CLI" "$ROOT" "$LOG" <<'PY'
import subprocess
import sys
from pathlib import Path

cli, root, log = sys.argv[1:4]
cmd = [cli, "launch", "web", "--project", root, "--compile", "true", "--continue-on-error", "true"]
print("$ " + " ".join(cmd))
try:
    proc = subprocess.run(cmd, cwd=root, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=180)
except subprocess.TimeoutExpired as exc:
    output = exc.output or ""
    if isinstance(output, bytes):
        output = output.decode("utf-8", "replace")
    Path(log).write_text(output, encoding="utf-8")
    print(output[-4000:])
    print(f"编译超时（180s），日志: {log}", file=sys.stderr)
    raise SystemExit(124)

Path(log).write_text(proc.stdout, encoding="utf-8")
print(proc.stdout[-4000:])
print(f"exit={proc.returncode} 日志: {log}")
raise SystemExit(proc.returncode)
PY
fi

if ! python3 -c "import json; d=json.load(open('pages.json')); raise SystemExit(0 if any(x.get('root')=='pages-template/showcase' for x in d.get('subPackages',[])) else 1)"; then
  echo '== 6/7 浏览器冒烟（跳过：当前是 app 模式，未注册 pages-template/showcase）=='
  echo '== 7/7 小程序编译 =='
  bash "$ROOT/.agents/tools/project/check-mp.sh"
  echo 'FULL CHECK: PASS'
  exit 0
fi

echo '== 6/7 浏览器冒烟 =='
if [ "$PREVIEW_OK" -eq 1 ]; then
  echo "  REUSE 已有预览，不启动新的 HBuilderX"
  python3 .agents/evals/scripts/browser_smoke.py
else
  python3 .agents/evals/scripts/browser_smoke.py --allow-headless
fi

echo '== 7/7 小程序编译 =='
bash "$ROOT/.agents/tools/project/check-mp.sh"

echo 'FULL CHECK: PASS'
