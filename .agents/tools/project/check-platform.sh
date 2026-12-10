#!/usr/bin/env bash
# 跨端平台 API 门禁：语言、系统主题等有平台限制的 API 必须放在正确的条件编译分支。
# 只查应用代码；uni_modules / docs / pages-template/components（上游示例）不参与。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"

FAIL=0
pass() { printf '  PASS  %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAIL=1; }

echo '== 跨端平台 API =='

if python3 - <<'PY'
import json
import re
from pathlib import Path

root = Path('.')
skip_parts = {'uni_modules', 'docs', 'node_modules', 'unpackage', '.agents', '.tmp', '.git'}

files = set()
for pattern in (
    'pages/**/*.uvue',
    'pages-template/showcase/**/*.uvue',
    'pages-template/blocks/**/*.uvue',
    'pages-template/templates/**/*.uvue',
    'components/**/*.uvue',
    'components/**/*.vue',
    'components/**/*.ts',
    'components/**/*.js',
    'common/**/*.uvue',
    'common/**/*.ts',
    'common/**/*.js',
    'App.uvue',
    'main.ts',
    'i18n.ts',
):
    for path in root.glob(pattern):
        if any(part in skip_parts or part.startswith('uniCloud-') for part in path.parts):
            continue
        files.add(path)

errors = []
warnings = []


def directive(line: str) -> str:
    text = line.strip()
    for prefix in ('//', '/*', '*', '<!--'):
        if text.startswith(prefix):
            return text[len(prefix):].strip()
    return text


def tags_of(expr: str):
    return [item.strip() for item in re.split(r'\|\||\s+', expr) if item.strip()]


# scope: nonapp = 只允许 Web/小程序；app_only = 只允许 App；mp_only = 只允许小程序
RULES = [
    (re.compile(r'\buni\.getLocale\s*\('), 'nonapp',
     'uni.getLocale() 仅 Web/小程序支持；App 端请用 getAppBaseInfo().appLanguage 或 getDeviceInfo().osLanguage'),
    (re.compile(r'\buni\.setLocale\s*\('), 'nonapp',
     'uni.setLocale() 仅 Web/小程序支持，不能放在 App 也会编译的代码里'),
    (re.compile(r'\buni\.onLocaleChange\s*\('), 'nonapp',
     'uni.onLocaleChange() 仅 Web/小程序支持，不能放在 App 也会编译的代码里'),
    (re.compile(r'\buni\.onOsThemeChange\s*\('), 'app_only',
     'uni.onOsThemeChange() 仅 App 支持，请放进 #ifdef APP'),
    (re.compile(r'\buni\.onHostThemeChange\s*\('), 'mp_only',
     'uni.onHostThemeChange() 仅小程序支持，请放进 #ifdef MP'),
]

for path in sorted(files):
    try:
        lines = path.read_text(encoding='utf-8').splitlines()
    except UnicodeDecodeError:
        continue

    stack = []
    app_active = True
    nonapp_active = True
    mp_active = True

    for number, line in enumerate(lines, 1):
        text = directive(line)
        if text.startswith('#ifdef') or text.startswith('#ifndef'):
            kind = '#ifdef' if text.startswith('#ifdef') else '#ifndef'
            tags = tags_of(text[len(kind):])
            has_app = any(tag.startswith('APP') for tag in tags)
            has_mp = any(tag.startswith('MP') for tag in tags)
            if kind == '#ifdef':
                cond = (has_app, any(not tag.startswith('APP') for tag in tags), has_mp)
            elif has_app:
                cond = (False, True, True)
            else:
                cond = (True, True, not has_mp)
            stack.append((app_active, nonapp_active, mp_active, cond))
            app_active = app_active and cond[0]
            nonapp_active = nonapp_active and cond[1]
            mp_active = mp_active and cond[2]
            continue
        if text.startswith('#else'):
            if stack:
                parent_app, parent_nonapp, parent_mp, cond = stack[-1]
                app_active = parent_app and not cond[0]
                nonapp_active = parent_nonapp and not cond[1]
                mp_active = parent_mp and not cond[2]
            continue
        if text.startswith('#endif'):
            if stack:
                app_active, nonapp_active, mp_active, _ = stack.pop()
            continue

        stripped = line.strip()
        if stripped.startswith(('//', '/*', '*', '<!--')):
            continue

        for regex, scope, message in RULES:
            if not regex.search(line):
                continue
            if scope == 'nonapp':
                ok = nonapp_active and not app_active
            elif scope == 'app_only':
                ok = app_active and not nonapp_active
            else:
                ok = mp_active and not app_active
            if not ok:
                errors.append(f'{path}:{number}: {message}')

# 关键文件必须保留跨端分支，避免以后重构时丢掉 App 检测。
assertions = [
    ('i18n.ts', ['#ifdef APP', '#ifndef APP', 'getAppBaseInfo', 'getDeviceInfo']),
    ('common/theme/index.js', ['#ifdef WEB', '#ifdef APP', '#ifdef MP', 'onOsThemeChange', 'onHostThemeChange']),
    ('App.uvue', ['initAppLocale']),
    ('main.ts', ['app.use(i18n)']),
]
for name, needles in assertions:
    path = Path(name)
    if not path.is_file():
        errors.append(f'缺少 {name}')
        continue
    content = path.read_text(encoding='utf-8')
    for needle in needles:
        if needle not in content:
            errors.append(f'{name}: 缺少 {needle}')

# 文档代码示例里的 // #ifdef 会进入生成的 JS 字符串；
# 条件编译预处理器不区分字符串，裸指令会导致“缺少配对的 #endif”。
data_files = list(Path('pages-template/docs/data').glob('*.js'))
if Path('common/docs/catalog.js').is_file():
    data_files.append(Path('common/docs/catalog.js'))
for path in data_files:
    text = path.read_text(encoding='utf-8')
    if re.search(r'#(ifdef|ifndef|endif|else|elif)\b', text):
        errors.append(
            f'{path}: 生成数据包含裸条件编译指令，会被误判为真实指令；'
            '请在 build-docs.mjs 中用 \\u0023 转义后重新生成'
        )

try:
    manifest = json.loads(Path('manifest.json').read_text(encoding='utf-8'))
    if manifest.get('uni-app-x', {}).get('vapor') is not True:
        warnings.append('manifest.json 未开启 vapor；Android VDOM 模式下动态切换语言需改用 lime-i18n')
except (OSError, ValueError) as error:
    errors.append(f'manifest.json 读取失败: {error}')

for message in warnings:
    print(f'WARN  {message}')
if errors:
    for message in errors:
        print(f'FAIL  {message}')
    raise SystemExit(1)
print(f'扫描 {len(files)} 个文件，平台 API 均在正确条件编译分支内')
PY
then pass '语言/主题平台 API 分支'; else fail '发现平台 API 未放在正确条件编译分支'; fi

echo
if [ "$FAIL" -eq 0 ]; then
  echo 'PLATFORM CHECK: PASS'
else
  echo 'PLATFORM CHECK: FAIL'
  exit 1
fi
