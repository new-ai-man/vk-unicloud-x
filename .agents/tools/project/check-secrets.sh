#!/usr/bin/env bash
# 密钥门禁：扫描项目自有代码，避免把 token / 私钥 / 真实云密钥提交。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"

echo '== 密钥扫描 =='
SCAN_PATHS=(
  App.uvue main.ts app.config.js manifest.json package.json
  pages pages-template common components config store static
  uniCloud-alipay
  .agents/tools .agents/cli/bin .agents/cli/lib .agents/cli/scripts .agents/cli/package.json
)
if python3 - "${SCAN_PATHS[@]}" <<'PY'
import re
import sys
from pathlib import Path

roots = [Path(item) for item in sys.argv[1:]]
skip = {'node_modules', '.git', 'unpackage', '.tmp', 'uni_modules', '__pycache__'}
patterns = [
    ('云厂商 AccessKey', re.compile(r'\b(?:AKID|LTAI)[A-Za-z0-9]{12,}\b')),
    ('OpenAI key', re.compile(r'\bsk-[A-Za-z0-9_-]{20,}\b')),
    ('GitHub token', re.compile(r'\bghp_[A-Za-z0-9]{20,}\b')),
    ('Slack token', re.compile(r'\bxox[baprs]-[A-Za-z0-9-]{10,}\b')),
    ('Google key', re.compile(r'\bAIza[0-9A-Za-z_-]{30,}\b')),
    ('私钥', re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----')),
    ('疑似明文密钥', re.compile(r'(?i)(?:^|\s)(?:password|passwd|secret|access[_-]?token|api[_-]?key)\s*[:=]\s*[\'"][^\'"\n]{8,}[\'"]')),
]

files = []
for root in roots:
    if root.is_file():
        files.append(root)
    elif root.is_dir():
        for path in root.rglob('*'):
            if path.is_file() and not any(part in skip for part in path.parts):
                if path.suffix.lower() in {'.js', '.ts', '.uts', '.uvue', '.vue', '.json', '.env', '.yml', '.yaml', '.md'}:
                    files.append(path)

hits = []
for path in sorted(set(files)):
    if path.name.endswith(('.example', '.sample')):
        continue
    try:
        lines = path.read_text(encoding='utf-8').splitlines()
    except (UnicodeDecodeError, OSError):
        continue
    for number, line in enumerate(lines, 1):
        # {{SECRET_xxx}} 是提交前脱敏留下的占位符，不是真实密钥
        if '{{SECRET_' in line:
            continue
        for label, pattern in patterns:
            if pattern.search(line):
                hits.append(f'{path}:{number}: {label}')
                break
if hits:
    for item in hits[:30]:
        print(f'  FAIL  {item}')
    raise SystemExit(1)
print(f'  PASS  扫描 {len(set(files))} 个文件，未发现明文密钥')
PY
then
  echo 'SECRETS CHECK: PASS'
else
  echo 'SECRETS CHECK: FAIL'
  exit 1
fi
