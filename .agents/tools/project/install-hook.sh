#!/usr/bin/env bash
# 把本项目的 pre-commit 门禁挂到当前仓库（项目内 core.hooksPath，不改全局配置）。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"
[ -f .agents/hooks/pre-commit ] || { echo "缺少 .agents/hooks/pre-commit" >&2; exit 1; }
chmod +x .agents/hooks/pre-commit
git config core.hooksPath .agents/hooks
echo "已启用项目提交门禁: core.hooksPath=.agents/hooks"
echo "提交时会跑: 个人全局检查 + 项目增量门禁（check-changed.sh --staged）"
