#!/usr/bin/env bash
# 依赖门禁：package.json 的 npm 依赖必须在 allowlist 内。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"
ALLOW="$ROOT/.agents/tools/project/deps-allowlist.txt"

echo '== 依赖白名单 =='
if python3 - "$ALLOW" <<'PY'
import json
import sys
from pathlib import Path

allow_file = Path(sys.argv[1])
allowed = {line.strip() for line in allow_file.read_text(encoding='utf-8').splitlines() if line.strip() and not line.startswith('#')}
errors = []
checked = 0
for name in ('package.json', '.agents/cli/package.json', 'electron/package.json'):
    path = Path(name)
    if not path.is_file():
        continue
    data = json.loads(path.read_text(encoding='utf-8'))
    deps = set(data.get('dependencies', {})) | set(data.get('devDependencies', {}))
    for dep in sorted(deps):
        checked += 1
        if dep not in allowed:
            errors.append(f'{name}: 未登记依赖 {dep}')
if errors:
    for item in errors:
        print(f'  FAIL  {item}')
    raise SystemExit(1)
print(f'  PASS  {checked} 个依赖均在白名单内')
PY
then
  echo 'DEPS CHECK: PASS'
else
  echo 'DEPS CHECK: FAIL'
  exit 1
fi
