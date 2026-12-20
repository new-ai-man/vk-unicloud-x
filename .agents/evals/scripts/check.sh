#!/usr/bin/env bash
# 全量静态门禁薄包装：门禁清单在 .agents/gates/manifest.mjs，由统一 runner 调度。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
exec node "$ROOT/.agents/gates/runner.mjs" --stage=full "$@"
