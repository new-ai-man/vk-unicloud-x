#!/usr/bin/env bash
# 跨端布局门禁：断点统一、窗口尺寸读取收口、rpx 只用于宽高、多列只在断点内生效。
# 只查应用页面/组件/common；pages 下的官方示例目录不参与。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"

FAIL=0
pass() { printf '  PASS  %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAIL=1; }

echo '== 跨端布局 =='

if python3 - <<'PY'
import re
from pathlib import Path

root = Path('.')
# 应用页面/组件只用 common/layout 的 class 断点；pages-template/components 官方示例页不参与。
allowed_rpx_props = {
    'width', 'min-width', 'max-width',
    'height', 'min-height', 'max-height',
    'flex-basis',
}

page_files = list(root.glob('pages/**/*.uvue'))
page_files.extend(root.glob('pages-template/showcase/examples/**/*.uvue'))
page_files.extend(root.glob('pages-template/blocks/**/*.uvue'))
page_files.extend(root.glob('pages-template/templates/**/*.uvue'))
page_files.extend(root.glob('pages-template/docs/**/*.uvue'))

scan_files = list(page_files)
scan_files.extend(root.glob('pages-template/showcase/components/**/*.uvue'))
for pattern in ('components/**/*.uvue', 'common/**/*.uvue', 'common/**/*.js',
                'common/**/*.ts', 'common/**/*.css', 'common/**/*.scss'):
    scan_files.extend(root.glob(pattern))
if (root / 'App.uvue').is_file():
    scan_files.append(root / 'App.uvue')

errors = []

def directive(line: str) -> str:
    text = line.strip()
    for prefix in ('//', '/*', '*', '<!--'):
        if text.startswith(prefix):
            return text[len(prefix):].strip()
    return text

for path in sorted(set(scan_files)):
    try:
        lines = path.read_text(encoding='utf-8').splitlines()
    except UnicodeDecodeError:
        continue

    # 小程序端条件编译块内允许 rpx：小程序以手机为主，且胶囊等尺寸由平台控制。
    mp_stack = []
    mp_active = False
    selector = ''

    for number, line in enumerate(lines, 1):
        text = directive(line)
        if text.startswith('#ifdef'):
            condition = 'MP' in text
            mp_stack.append((mp_active, condition))
            mp_active = mp_active or condition
            continue
        if text.startswith('#ifndef'):
            condition = 'MP' not in text
            mp_stack.append((mp_active, condition))
            mp_active = mp_active or condition
            continue
        if text.startswith('#else'):
            if mp_stack:
                parent, condition = mp_stack[-1]
                mp_active = parent and not condition
            continue
        if text.startswith('#endif'):
            mp_active = mp_stack.pop()[0] if mp_stack else False
            continue

        stripped = line.strip()
        if stripped.startswith(('//', '/*', '*', '<!--')):
            continue

        # 记录当前规则的选择器，用于判断声明是否位于断点作用域。
        if '{' in line and not stripped.startswith('@'):
            selector = line.split('{', 1)[0].strip()

        # 1) rpx 只允许用于宽高；字号、间距、圆角、边框、阴影等用 px 或 token。
        if not mp_active:
            for match in re.finditer(r'(?<![\w-])([a-zA-Z-]+)\s*:\s*[^;{}]*?\brpx\b', line):
                prop = match.group(1).lower()
                if prop.startswith('--') or prop in allowed_rpx_props:
                    continue
                errors.append(
                    f'{path}:{number}: {prop} 使用 rpx；rpx 只用于宽/高，'
                    '字号/间距/圆角/边框请用 px 或设计 token'
                )

        # 2) 窗口宽度统一从 common/layout 读取，页面不要自己算断点。
        if path.as_posix() != 'common/layout/index.js' and re.search(
            r'\b(windowWidth|innerWidth|deviceType)\b', line
        ):
            errors.append(
                f'{path}:{number}: 不要直接读窗口宽度/设备类型；'
                '统一用 @/common/layout 的 useWindowSize'
            )

        # 3) 应用页面不要用 @media 宽度查询：各端支持版本不一致，断点统一走 windowClass。
        if re.search(r'@media[^{]*width', line):
            errors.append(
                f'{path}:{number}: 应用页面不要用 @media 宽度查询；'
                '改用 @/common/layout 的 windowClass（.is-wide / .is-content / .is-content-wide）'
            )

        # 4) 多列宽度和网格列数只能写在 .is-* 断点选择器里；compact 默认保持单列。
        #    否则桌面端的两列/四列会直接漏到手机上，卡片被拉成整屏宽的怪异比例。
        if re.search(r'(?:width|flex-basis)\s*:\s*calc\([^;{}]*%', line) or re.search(
            r'grid-template-columns\s*:', line
        ):
            if '.is-' not in selector:
                errors.append(
                    f'{path}:{number}: 多列宽度/网格列数必须写在 .is-* 断点选择器内；'
                    'compact 默认单列，桌面多列只做增强'
                )

        if '}' in line:
            selector = ''

# 5) 页面用了 JS 断点或 app-shell，就必须在页面顶层调用 usePageWindowSize()，
#    否则 App 端没有全局 onWindowResize，窗口变化后布局不会同步。
for path in page_files:
    try:
        content = path.read_text(encoding='utf-8')
    except UnicodeDecodeError:
        continue
    needs_sync = (
        'useWindowSize' in content
        or '<app-shell' in content
        or '<web-header' in content
    )
    if needs_sync and 'usePageWindowSize' not in content:
        errors.append(
            f'{path}: 使用了窗口断点或 app-shell，但未调用 usePageWindowSize()；'
            'App 端 onResize 不会同步布局'
        )

# 6) uvx-page 在 H5 是普通 view，必须允许内容撑开页面；
#    否则 uni-view 默认 overflow:hidden 会把超过一屏的内容直接裁掉，页面无法滚动。
uvx_page = root / 'uni_modules/uvx-ui/components/uvx-page/uvx-page.uvue'
if uvx_page.is_file():
    try:
        uvx_content = uvx_page.read_text(encoding='utf-8')
    except UnicodeDecodeError:
        uvx_content = ''
    for needle, note in (
        ('overflow: visible', 'H5 内容溢出被裁切'),
        ('flex-shrink: 0', 'H5 页面被 flex 压回一屏'),
        ('min-height: calc(100vh - 44px)', 'H5 页面最小高度缺失'),
    ):
        if needle not in uvx_content:
            errors.append(f'{uvx_page}: 缺少 {needle}（{note}）')

if errors:
    for message in errors:
        print(f'  - {message}')
    raise SystemExit(1)
print(f'扫描 {len(set(scan_files))} 个文件，断点/尺寸读取/rpx/滚动用法符合规范')
PY
then pass '应用页面响应式规则'; else fail '应用页面响应式规则'; fi

echo
if [ "$FAIL" -eq 0 ]; then
  echo 'LAYOUT CHECK: PASS'
else
  echo 'LAYOUT CHECK: FAIL'
  exit 1
fi
