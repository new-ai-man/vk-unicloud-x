#!/usr/bin/env bash
# 门禁健康检查：统一校验 manifest、入口接线、pre-commit、平台矩阵与脚本语法。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
exec node "$ROOT/.agents/gates/validate.mjs"
