#!/usr/bin/env bash
# 全流程验收：合并页面片段 → 静态检查 → HBuilderX CLI 编译 → 浏览器冒烟。
# 用法：bash .agents/evals/scripts/run.sh
# 浏览器冒烟依赖：python3 -m pip install websocket-client
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
export PROJECT_ROOT="$ROOT"
source "$ROOT/.agents/tools/cloud/common.sh"
HB_CLI="$CLI"
cd "$ROOT"
if [ ! -x "$HB_CLI" ]; then
  echo "HBuilderX CLI 不存在或不可执行: $HB_CLI" >&2
  echo "可用 HBuilderX_CLI=/path/to/cli 指定" >&2
  exit 2
fi

echo '== 1/4 合并 pages.fragment.json =='
python3 .agents/evals/scripts/merge_pages.py

echo '== 2/4 静态验收 =='
bash .agents/evals/scripts/check.sh

echo '== 3/4 HBuilderX 编译 =='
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

if ! python3 -c "import json; d=json.load(open('pages.json')); raise SystemExit(0 if any(x.get('root')=='pages/demo' for x in d.get('subPackages',[])) else 1)"; then
  echo '== 4/4 浏览器冒烟（跳过：当前是 app 模式，未注册 pages/demo）=='
  echo 'FULL CHECK: PASS'
  exit 0
fi

echo '== 4/4 浏览器冒烟 =='
python3 .agents/evals/scripts/browser_smoke.py

echo 'FULL CHECK: PASS'
