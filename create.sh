#!/usr/bin/env bash
# 模板项目 CLI 入口。
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec bash "$ROOT/.agents/tools/project/create.sh" "$@"
