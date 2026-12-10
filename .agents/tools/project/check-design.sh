#!/usr/bin/env bash
# 页面设计门禁：硬编码色值、紫色渐变、emoji、过小字号、直接写死的圆角/阴影。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
FILES=()
ALLOW=()
PACKS_ONLY=0
CHANGED=0
ALL_APP=0

usage() {
  cat <<'EOF'
用法：
  bash .agents/tools/project/check-design.sh --files pages/foo/foo.uvue [--files ...]
  bash .agents/tools/project/check-design.sh --packs
  bash .agents/tools/project/check-design.sh --changed   # 只查本次改动
  bash .agents/tools/project/check-design.sh --all-app  # 查全部应用页面（跳过官方示例）
  bash .agents/tools/project/check-design.sh --files pages/foo.uvue --allow brand-logo

规则：
  - 禁止紫色/彩色渐变、emoji 当图标或标题
  - 页面里禁止硬编码 #hex / rgb()/rgba() 颜色
  - 正文字号不得小于 14px，meta/辅助字号不得小于 12px；圆角/阴影必须用 token
  - --allow <关键词> 跳过包含该关键词的行（用于品牌 logo、第三方色板）
  - --packs 只校验 .agents/design-systems 的包结构
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --files)
      [ $# -ge 2 ] || { echo "--files 需要路径" >&2; exit 2; }
      shift
      while [ $# -gt 0 ] && [ "${1#--}" = "$1" ]; do
        FILES+=("$1")
        shift
      done
      ;;
    --allow)
      [ $# -ge 2 ] || { echo "--allow 需要关键词" >&2; exit 2; }
      ALLOW+=("$2")
      shift 2
      ;;
    --packs) PACKS_ONLY=1; shift ;;
    --changed) CHANGED=1; shift ;;
    --all-app) ALL_APP=1; shift ;;
    *) echo "未知参数：$1" >&2; usage >&2; exit 2 ;;
  esac
done

if [ "$PACKS_ONLY" -eq 1 ]; then
  exec bash "$ROOT/.agents/tools/project/design.sh" check
fi

if [ "$CHANGED" -eq 1 ]; then
  FILES=()
  if git -C "$ROOT" rev-parse --git-dir >/dev/null 2>&1; then
    while IFS= read -r rel; do
      [ -f "$ROOT/$rel" ] || continue
      case "$rel" in
        pages-template/components/*) continue ;;
        *.uvue|*.vue|*.css) FILES+=("$ROOT/$rel") ;;
      esac
    done < <({ git -C "$ROOT" diff --name-only HEAD; git -C "$ROOT" ls-files --others --exclude-standard; } | sort -u)
  else
    ALL_APP=1
  fi
fi

if [ "$ALL_APP" -eq 1 ]; then
  FILES=()
  while IFS= read -r file; do
    FILES+=("$file")
  done < <({ find "$ROOT/pages" -type f -name '*.uvue'; find "$ROOT/pages-template/showcase" "$ROOT/pages-template/blocks" "$ROOT/pages-template/templates" "$ROOT/pages-template/docs" -type f -name '*.uvue'; } 2>/dev/null || true)
fi

if [ ${#FILES[@]} -eq 0 ]; then
  if [ "$CHANGED" -eq 1 ]; then
    echo 'DESIGN PAGE CHECK: PASS (无本次应用页面改动)'
    exit 0
  fi
  echo "至少给一个 --files 路径；只校验设计包用 --packs。" >&2
  exit 2
fi

set +u
python3 - "$ROOT" "${ALLOW[@]}" -- "${FILES[@]}" <<'PY'
import re
import sys
from pathlib import Path

root = Path(sys.argv[1])
rest = sys.argv[2:]
if "--" not in rest:
    sys.exit("内部参数错误")
sep = rest.index("--")
allows = [x for x in rest[:sep] if x]
files = [Path(x) if Path(x).is_absolute() else root / x for x in rest[sep + 1:]]

emoji = re.compile(
    "[\U0001F300-\U0001FAFF\U00002600-\U000027BF\U0001F1E6-\U0001F1FF]"
)
purple = re.compile(r"#(?:8b5cf6|a855f7|7c3aed|6d28d9|9333ea|8a2be2|9400d3)\b", re.I)
color = re.compile(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)")
gradient = re.compile(r"(?:linear|radial)-gradient\s*\(", re.I)
font_small = re.compile(r"font-size\s*:\s*(\d+(?:\.\d+)?)(px|rpx)", re.I)
radius_px = re.compile(r"border-radius\s*:\s*\d+(?:\.\d+)?px", re.I)
shadow = re.compile(r"box-shadow\s*:\s*(?!none\b)[^;]+", re.I)

errors = []
warnings = []
for path in files:
    if not path.is_file():
        errors.append(f"{path}: 文件不存在")
        continue
    if path.suffix not in {".uvue", ".vue", ".css", ".uts", ".js"}:
        warnings.append(f"{path}: 跳过非页面文件")
        continue
    for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if any(token and token in line for token in allows):
            continue
        # 注释里的示例不参与硬编码色值检查
        stripped = line.strip()
        if stripped.startswith(("//", "/*", "*", "<!--")):
            continue
        # 设计 token 定义本身允许写具体色值，页面使用处必须 var(--...)
        if re.match(r"^--[\w-]+\s*:", stripped):
            continue
        if purple.search(line):
            errors.append(f"{path}:{lineno}: 紫色主题色/渐变禁用")
        if gradient.search(line) and not any(t in line for t in allows):
            errors.append(f"{path}:{lineno}: 渐变禁用（设计系统不使用渐变）")
        if emoji.search(line) and not any(ch in line for ch in ("★", "☆")):
            errors.append(f"{path}:{lineno}: emoji 不能当图标/标题/列表符号")
        if color.search(line):
            errors.append(f"{path}:{lineno}: 硬编码颜色，改用 var(--color-*)")
        m = font_small.search(line)
        if m:
            size = float(m.group(1))
            unit = m.group(2)
            equivalent = size if unit == "px" else size / 2
            if equivalent < 12:
                errors.append(f"{path}:{lineno}: 字号 {m.group(1)}{unit} 小于 12px")
        if radius_px.search(line):
            errors.append(f"{path}:{lineno}: 圆角直接写 px，改用 var(--radius-*)")
        if shadow.search(line) and "var(" not in line:
            errors.append(f"{path}:{lineno}: 阴影直接写值，改用 var(--shadow-card) 或去掉")

if errors:
    print("DESIGN PAGE CHECK: FAIL")
    for e in errors:
        print(f"  - {e}")
    sys.exit(1)
for w in warnings:
    print(f"WARN {w}")
print(f"DESIGN PAGE CHECK: PASS ({len(files)} files)")
PY
