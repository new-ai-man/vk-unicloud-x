#!/usr/bin/env bash
# 云函数静态门禁：语法、router.param.json、service 方法、schema/index、调试残留。
# 用法：./.agents/tools/cloud/check-cloud.sh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
CLOUD="$ROOT/$CLOUD_DIR/cloudfunctions/$ROUTER"
PARAM="$CLOUD/router.param.json"
DB_DIR="$ROOT/$CLOUD_DIR/database"
FAIL=0
PASS=0

pass() {
  PASS=$((PASS + 1))
  if [ "${VERBOSE:-0}" = "1" ]; then
    printf '  PASS  %s\n' "$*"
  fi
}
fail() { printf '  FAIL  %s\n' "$*" >&2; FAIL=1; }

echo '== 云函数语法 =='
while IFS= read -r file; do
  rel="${file#"$ROOT"/}"
  if node --check "$file" >/dev/null 2>&1; then
    pass "语法 $rel"
  else
    fail "语法 $rel"
  fi
done < <(find "$CLOUD/service" -type f -name '*.js' | sort)

while IFS= read -r file; do
  rel="${file#"$ROOT"/}"
  if node --check "$file" >/dev/null 2>&1; then
    pass "语法 $rel"
  else
    fail "语法 $rel"
  fi
done < <(find "$CLOUD/dao" -type f -name '*.js' | sort)

echo '== DAO 引用 =='
while IFS= read -r service; do
  rel="${service#"$ROOT"/}"
  daos="$(grep -oE 'vk\.daoCenter\.[A-Za-z0-9_]+' "$service" 2>/dev/null | sed 's/.*\.//' | sort -u || true)"
  if [ -z "$daos" ]; then
    continue
  fi
  while IFS= read -r dao; do
    [ -n "$dao" ] || continue
    if [ -f "$CLOUD/dao/modules/$dao.js" ]; then
      pass "$rel -> $dao"
    else
      fail "$rel 引用了不存在的 $dao.js"
    fi
  done <<< "$daos"
done < <(find "$CLOUD/service/client" -maxdepth 1 -type f -name '*.js' | sort)

echo '== 权限前缀 =='
if python3 - "$CLOUD" "$SCRIPT_DIR/prefix-allowlist.txt" <<'PY'
import re
import sys
from pathlib import Path

cloud = Path(sys.argv[1])
allow_file = Path(sys.argv[2])
allowed_legacy = set()
if allow_file.is_file():
    for line in allow_file.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if line and not line.startswith('#'):
            allowed_legacy.add(line)
roots = [cloud / 'service' / 'client', cloud / 'service' / 'admin']
errors = []
checked = 0
method_re = re.compile(r'^  ([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(?:async\s+)?function\b', re.M)
for base in roots:
    if not base.is_dir():
        continue
    for path in sorted(base.rglob('*.js')):
        rel = path.relative_to(cloud).as_posix()
        text = path.read_text(encoding='utf-8')
        for name in method_re.findall(text):
            if name.startswith('_'):
                continue
            checked += 1
            if f'{rel}:{name}' in allowed_legacy:
                continue
            if base.name == 'admin':
                allowed = name.startswith('sys_')
            else:
                allowed = name.startswith(('pub_', 'kh_', 'sys_'))
            if not allowed:
                errors.append(f'{rel}: {name} 缺少 pub_/kh_/sys_ 前缀')
if errors:
    print('  FAIL  方法权限前缀')
    for item in errors[:20]:
        print(f'    {item}')
    raise SystemExit(1)
print(f'  PASS  方法权限前缀（{checked} 个，历史白名单 {len(allowed_legacy)} 个）')
PY
then
  pass '方法权限前缀'
else
  fail '方法权限前缀'
fi

echo '== 本地运行参数 =='
if [ ! -f "$PARAM" ]; then
  fail "缺少 $PARAM"
else
  if python3 - "$PARAM" "$ROOT" "$CLOUD" <<'PY'
import json
import re
import sys
from pathlib import Path

param_path = Path(sys.argv[1])
root = Path(sys.argv[2])
cloud = Path(sys.argv[3])
try:
    with param_path.open(encoding='utf-8') as f:
        obj = json.load(f)
except Exception as exc:
    print(f'  FAIL  router.param.json 不是合法 JSON: {exc}')
    sys.exit(1)

if not isinstance(obj, dict):
    print('  FAIL  router.param.json 根节点必须是对象')
    sys.exit(1)

url = obj.get('$url')
data = obj.get('data', {})
if (
    not isinstance(url, str)
    or not re.fullmatch(r'[A-Za-z0-9_./-]+', url)
    or ('.' not in url and '/' not in url)
):
    print(f'  FAIL  $url 不合法: {url}')
    sys.exit(1)
if not isinstance(data, dict):
    print('  FAIL  data 必须是对象')
    sys.exit(1)

if '.' in url:
    # 云对象：service.action
    service, method = url.rsplit('.', 1)
    if not re.fullmatch(r'[A-Za-z0-9_./-]+', service) or not re.fullmatch(r'[A-Za-z0-9_]+', method):
        print(f'  FAIL  $url 不合法: {url}')
        sys.exit(1)
    service_file = cloud / 'service' / f'{service}.js'
    if not service_file.is_file():
        print(f'  FAIL  service 文件不存在: {service_file.relative_to(root)}')
        sys.exit(1)
    text = service_file.read_text(encoding='utf-8')
    if not re.search(r'(^|\s)' + re.escape(method) + r'\s*:', text, re.M):
        print(f'  FAIL  service 中找不到方法: {method}')
        sys.exit(1)
else:
    # 单文件云函数：service/path/file
    service_file = cloud / 'service' / f'{url}.js'
    if not service_file.is_file():
        print(f'  FAIL  service 文件不存在: {service_file.relative_to(root)}')
        sys.exit(1)
    text = service_file.read_text(encoding='utf-8')
    if not re.search(r'(^|\s)main\s*[:=]', text, re.M):
        print('  FAIL  service 中找不到 main 导出')
        sys.exit(1)
print(f'  PASS  $url={url} 可解析')
PY
  then
    :
  else
    FAIL=1
  fi
fi

echo '== 数据表定义 =='
schema_count=0
while IFS= read -r schema; do
  schema_count=$((schema_count + 1))
  rel="${schema#"$ROOT"/}"
  if python3 - "$schema" <<'PY'
import json
import sys

with open(sys.argv[1], encoding='utf-8') as f:
    obj = json.load(f)
if not isinstance(obj, dict) or obj.get('bsonType') != 'object':
    raise SystemExit('schema 根节点必须是 bsonType=object')
PY
  then
    pass "schema $rel"
  else
    fail "schema $rel"
  fi

  index="${schema%.schema.json}.index.json"
  if [ -f "$index" ]; then
    if python3 - "$index" <<'PY'
import json
import sys

with open(sys.argv[1], encoding='utf-8') as f:
    obj = json.load(f)
if not isinstance(obj, (list, dict)):
    raise SystemExit('index 必须是数组或对象')
PY
    then
      pass "index ${index#"$ROOT"/}"
    else
      fail "index ${index#"$ROOT"/}"
    fi
  else
    fail "缺少 index: ${index#"$ROOT"/}"
  fi
done < <(find "$DB_DIR" -maxdepth 1 -type f -name '*.schema.json' | sort)

if [ "$schema_count" -eq 0 ]; then
  fail "未找到数据库 schema（$DB_DIR/*.schema.json）"
fi

echo '== 调试残留 =='
DEBUG_HITS=0
while IFS= read -r file; do
  if grep -nE 'console\.debug|debugger|FEEDBACK_LIST_ERROR' "$file" >/dev/null 2>&1; then
    printf '  FAIL  %s\n' "${file#"$ROOT"/}" >&2
    grep -nE 'console\.debug|debugger|FEEDBACK_LIST_ERROR' "$file" >&2 || true
    DEBUG_HITS=$((DEBUG_HITS + 1))
  fi
done < <(find "$CLOUD/service/client" -maxdepth 1 -type f -name '*.js' | sort)

if [ "$DEBUG_HITS" -eq 0 ]; then
  pass "client service 无调试残留"
else
  FAIL=1
fi

if [ "$FAIL" -ne 0 ]; then
  printf '\nCLOUD CHECK: FAIL\n' >&2
  exit 1
fi
printf '\nCLOUD CHECK: PASS（%d 项）\n' "$PASS"
