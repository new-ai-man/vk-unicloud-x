#!/usr/bin/env bash
# 增量验收：只跑与本次改动相关的门禁；默认不启动、不重启 HBuilderX。
# 用法：
#   bash .agents/tools/project/check-changed.sh [--dry-run] [--mp] [--full]
#   CHECK_BASE=origin/main bash ...   # 指定比较基线，默认 HEAD
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
export PROJECT_ROOT="$ROOT"
source "$ROOT/.agents/tools/cloud/common.sh"
cd "$ROOT"

BASE="${CHECK_BASE:-HEAD}"
DRY=0
RUN_MP=0
FULL=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY=1 ;;
    --mp) RUN_MP=1 ;;
    --full) FULL=1 ;;
    -h|--help)
      sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "未知参数: $arg" >&2; exit 2 ;;
  esac
done

changed=()
if [ "$FULL" -eq 1 ]; then
  changed=("__full__")
elif git -C "$ROOT" rev-parse --git-dir >/dev/null 2>&1; then
  while IFS= read -r -d '' rel; do
    [ -n "$rel" ] && changed+=("$rel")
  done < <(git -C "$ROOT" diff --name-only -z "$BASE" --)
  while IFS= read -r -d '' rel; do
    [ -n "$rel" ] && changed+=("$rel")
  done < <(git -C "$ROOT" ls-files -z --others --exclude-standard)
else
  changed=("__full__")
fi

# 去重
if [ ${#changed[@]} -gt 0 ]; then
  dedup=()
  while IFS= read -r line; do dedup+=("$line"); done < <(printf '%s\n' "${changed[@]}" | sort -u)
  changed=("${dedup[@]}")
fi

NEED_CLOUD=0 NEED_DOCS=0 NEED_CLI=0 NEED_DESIGN=0 NEED_PAGES=0 NEED_DEPS=0 NEED_MP=$RUN_MP
APP_CHANGED=0
for f in "${changed[@]}"; do
  case "$f" in
    __full__) NEED_CLOUD=1 NEED_DOCS=1 NEED_CLI=1 NEED_DESIGN=1 NEED_PAGES=1 NEED_DEPS=1 APP_CHANGED=1 NEED_MP=1 ;;
    uniCloud-*|.agents/db/*|uni_modules/vk-unicloud/*) NEED_CLOUD=1 ;;
    docs/*|locale/*|i18n.ts|common/docs/*) NEED_DOCS=1 ;;
    .agents/cli/*|.agents/templates/*|.agents/tools/project/create.sh) NEED_CLI=1 ;;
    package.json|pnpm-lock.yaml|package-lock.json|uni_modules/*) NEED_DEPS=1 ;;
    pages.json|app.config.*|manifest.json) NEED_PAGES=1; APP_CHANGED=1 ;;
    pages/*|pages-template/*|components/*|common/*|App.uvue|main.ts|index.html|static/*) NEED_DESIGN=1 NEED_PAGES=1 APP_CHANGED=1 ;;
    *.uvue|*.vue|*.css|*.scss) NEED_DESIGN=1; APP_CHANGED=1 ;;
    README.md|AGENTS.md|.agents/*) : ;;
  esac
done

if [ ${#changed[@]} -eq 0 ]; then
  echo "== 增量验收 =="
  echo "  PASS  没有改动（基线 ${BASE}）"
  exit 0
fi

echo "== 增量验收：${#changed[@]} 个改动（基线 ${BASE}）=="
printf '  %s\n' "${changed[@]}" | head -20
[ ${#changed[@]} -gt 20 ] && echo "  ... 其余 $(( ${#changed[@]} - 20 )) 个"

selected=()
add() { selected+=("$1"); }
# 静态检查便宜且防回归；设计只查改动文件。
add "check-web"
add "check-layout"
add "check-platform"
add "check-pages"
add "check-deps"
add "check-secrets"
[ "$NEED_DESIGN" -eq 1 ] && add "check-design --changed"
[ "$NEED_CLOUD" -eq 1 ] && add "check-cloud"
[ "$NEED_DOCS" -eq 1 ] && add "check-docs"
[ "$NEED_CLI" -eq 1 ] && add "check-cli"
[ "$NEED_MP" -eq 1 ] && add "check-mp"

PREVIEW_OK=0
if bash "$ROOT/.agents/tools/project/dev.sh" status >/tmp/vk-preview-status.txt 2>&1; then
  PREVIEW_OK=1
fi
if [ "$APP_CHANGED" -eq 1 ]; then
  if [ "$PREVIEW_OK" -eq 1 ]; then add "browser-smoke(reuse)"; else add "browser-smoke(skip: 未运行预览，先问用户)"; fi
fi
if [ "$PREVIEW_OK" -eq 1 ]; then
  echo "  预览：复用 $(grep -o 'http://[^ ]*' /tmp/vk-preview-status.txt | head -1)（不重启）"
else
  echo "  预览：未运行；跳过编译/浏览器，需用户确认后再启动"
fi

if [ "$DRY" -eq 1 ]; then
  printf '  RUN  %s\n' "${selected[@]}"
  exit 0
fi

for item in "${selected[@]}"; do
  case "$item" in
    check-web) echo '== Web =='; bash "$ROOT/.agents/tools/project/check-web.sh" ;;
    check-layout) echo '== 布局 =='; bash "$ROOT/.agents/tools/project/check-layout.sh" ;;
    check-platform) echo '== 平台 API =='; bash "$ROOT/.agents/tools/project/check-platform.sh" ;;
    check-pages) echo '== 页面 =='; bash "$ROOT/.agents/tools/project/check-pages.sh" ;;
    check-deps) echo '== 依赖 =='; bash "$ROOT/.agents/tools/project/check-deps.sh" ;;
    check-secrets) echo '== 密钥 =='; bash "$ROOT/.agents/tools/project/check-secrets.sh" ;;
    check-design\ --changed) echo '== 设计（改动文件）=='; bash "$ROOT/.agents/tools/project/check-design.sh" --changed ;;
    check-cloud) echo '== 云函数 =='; bash "$ROOT/.agents/tools/cloud/check-cloud.sh" ;;
    check-docs) echo '== 文档 =='; bash "$ROOT/.agents/tools/project/check-docs.sh" ;;
    check-cli) echo '== CLI =='; bash "$ROOT/.agents/tools/project/check-cli.sh" ;;
    check-mp) echo '== 小程序 =='; bash "$ROOT/.agents/tools/project/check-mp.sh" ;;
    browser-smoke\(reuse\)) echo '== 浏览器（复用预览）=='; python3 "$ROOT/.agents/evals/scripts/browser_smoke.py" ;;
    browser-smoke\(skip*) echo '  SKIP  浏览器：预览未运行，先问用户是否启动 HBuilderX' ;;
  esac
done
echo "CHANGED CHECK: PASS"
