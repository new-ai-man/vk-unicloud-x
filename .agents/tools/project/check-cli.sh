#!/usr/bin/env bash
# CLI 模板集成门禁：构建模板 → 新建干净项目 → 新建演示项目 → 各自跑静态检查。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
CLI_DIR="$ROOT/.agents/cli"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/vk-cli.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT
FAIL=0
pass() { printf '  PASS  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAIL=1; }

echo '== CLI 模板集成 =='
if [ ! -f "$CLI_DIR/package.json" ] || [ ! -f "$CLI_DIR/bin/create-vk-unicloud-x.js" ]; then
  echo '  SKIP  没有 .agents/cli（非模板仓库）'
  echo 'CLI CHECK: PASS (skipped)'
  exit 0
fi

if npm --prefix "$CLI_DIR" run build-template >/tmp/vk-cli-build.log 2>&1; then
  pass 'template.tar.gz 构建'
else
  fail 'template.tar.gz 构建'
  tail -30 /tmp/vk-cli-build.log >&2 || true
fi

check_project() {
  local name="$1" target="$2"; shift 2
  if node "$CLI_DIR/bin/create-vk-unicloud-x.js" "$target" --name "$name" --design product-console "$@" >/tmp/vk-cli-create.log 2>&1; then
    pass "创建 $name"
  else
    fail "创建 $name"
    cat /tmp/vk-cli-create.log >&2 || true
    return
  fi
  if [ ! -f "$target/pages.json" ] || ! python3 -m json.tool "$target/pages.json" >/dev/null 2>&1; then
    fail "$name pages.json"
    return
  fi
  if (cd "$target" && bash .agents/evals/scripts/check.sh >/tmp/vk-cli-check.log 2>&1); then
    pass "$name 静态门禁"
  else
    fail "$name 静态门禁"
    grep -n 'FAIL' /tmp/vk-cli-check.log | tail -20 >&2 || tail -30 /tmp/vk-cli-check.log >&2 || true
  fi
}

check_project 'CLI Clean' "$TMP/clean"
check_project 'CLI Demo' "$TMP/demo" --demo

echo
if [ "$FAIL" -eq 0 ]; then
  echo 'CLI CHECK: PASS'
else
  echo 'CLI CHECK: FAIL'
  exit 1
fi
