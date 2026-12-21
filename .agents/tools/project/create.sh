#!/usr/bin/env bash
# 从当前模板创建一个新项目：复制模板、写入新项目路径、校验云函数。
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_ROOT="$(cd "$SCRIPT_DIR/../../.." && pwd)"

usage() {
  cat <<'EOF'
用法：bash .agents/tools/project/create.sh <目标目录> [--name 项目名] [--design 设计系统] [--demo] [--force]

示例：
  bash .agents/tools/project/create.sh ../my-vk-app
  bash .agents/tools/project/create.sh ../my-app --design product-console
  bash .agents/tools/project/create.sh ../my-app --demo
  bash .agents/tools/project/create.sh /Users/me/HBuilderProjects/my-vk-app --name my-vk-app

行为：
  - 默认生成干净项目：移除 pages-template 下的展示、模块、页面入口、文档与组件示例
  - --demo：保留展示、模块、页面入口和组件示例（业务页面始终保留）
  - 复制模板（排除 .git、unpackage、node_modules、.tmp、本地配置、验收报告和 Electron 打包产物）
  - 应用设计系统（字体/密度/圆角/布局 + 主题色）
  - 把 AGENTS.md 环境块改写成新项目的绝对路径
  - 确保 CLAUDE.md 引用 AGENTS.md
  - 运行云函数静态门禁

--force  目标目录已存在时先删除（危险，仅用于重建）
EOF
}

TARGET=""
NAME=""
DESIGN=""
FORCE=0
DEMO=0
while [ $# -gt 0 ]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --name)
      [ $# -ge 2 ] || { printf 'ERROR: --name 需要参数\n' >&2; exit 2; }
      NAME="$2"; shift 2 ;;
    --design)
      [ $# -ge 2 ] || { printf 'ERROR: --design 需要参数\n' >&2; exit 2; }
      DESIGN="$2"; shift 2 ;;
    --demo) DEMO=1; shift ;;
    --no-demo) DEMO=0; shift ;;
    --force) FORCE=1; shift ;;
    -*) printf 'ERROR: 未知参数 %s\n' "$1" >&2; usage >&2; exit 2 ;;
    *)
      [ -z "$TARGET" ] || { printf 'ERROR: 只能指定一个目标目录\n' >&2; exit 2; }
      TARGET="$1"; shift ;;
  esac
done

[ -n "$TARGET" ] || { usage >&2; exit 2; }
case "$TARGET" in
  /*) ;;
  *) TARGET="$PWD/$TARGET" ;;
esac
TARGET="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$TARGET")"
[ -n "$NAME" ] || NAME="$(basename "$TARGET")"

case "$TARGET/" in
  "$TEMPLATE_ROOT/"*)
    printf 'ERROR: 目标不能位于模板目录内：%s\n' "$TARGET" >&2
    exit 1
    ;;
esac
[ "$TARGET" != "/" ] || { printf 'ERROR: 不能创建到 /\n' >&2; exit 1; }
[ -d "$TEMPLATE_ROOT/.agents/docs/vk-unicloud/docs" ] || {
  printf 'ERROR: 模板缺少 .agents/docs 快照\n' >&2
  exit 1
}
if [ -n "$DESIGN" ] && [ ! -f "$TEMPLATE_ROOT/.agents/design-systems/$DESIGN/manifest.json" ]; then
  printf 'ERROR: 设计系统不存在：%s\n可选：\n' "$DESIGN" >&2
  bash "$TEMPLATE_ROOT/.agents/tools/project/design.sh" list >&2 || true
  exit 2
fi

if [ -e "$TARGET" ]; then
  if [ "$FORCE" -ne 1 ]; then
    printf 'ERROR: 目标已存在：%s（加 --force 重建）\n' "$TARGET" >&2
    exit 1
  fi
  case "$TARGET" in
    "$HOME"|"$HOME/"|"$TEMPLATE_ROOT"|"$TEMPLATE_ROOT/")
      printf 'ERROR: 拒绝删除受保护目录：%s\n' "$TARGET" >&2
      exit 1
      ;;
  esac
  printf '删除已存在目标：%s\n' "$TARGET"
  rm -rf -- "$TARGET"
fi

mkdir -p "$(dirname "$TARGET")"

printf '模板：%s\n' "$TEMPLATE_ROOT"
printf '目标：%s\n' "$TARGET"
printf '名称：%s\n\n' "$NAME"

printf '== 1/4 复制模板 ==\n'
rsync -a \
  --exclude='.git/' \
  --exclude='.tmp/' \
  --exclude='.agents/cli/' \
  --exclude='cli/' \
  --exclude='unpackage/' \
  --exclude='node_modules/' \
  --exclude='__pycache__/' \
  --exclude='*.pyc' \
  --exclude='.DS_Store' \
  --exclude='.agents/config.local.json' \
  --exclude='.agents/evals/runs/' \
  --exclude='electron/release/' \
  "$TEMPLATE_ROOT/" "$TARGET/"

printf '== 2/4 整理演示与设计系统 ==\n'
if [ "$DEMO" -eq 0 ]; then
  command -v node >/dev/null || { printf 'ERROR: 需要 Node.js 来清理演示\n' >&2; exit 2; }
  node "$TARGET/.agents/tools/project/remove-demo.js" --root "$TARGET"
else
  printf '保留展示、模块、页面与组件示例（--demo）\n'
fi
if [ -n "$DESIGN" ]; then
  bash "$TARGET/.agents/tools/project/design.sh" use "$DESIGN"
else
  printf '使用模板默认设计：%s\n' "$(cat "$TARGET/.agents/design-systems/current")"
fi

printf '== 3/4 初始化新项目配置 ==\n'
PRJ_NAME="$NAME" PROJECT_ROOT="$TARGET" bash "$TARGET/.agents/tools/cloud/init.sh"

printf '\n== 4/4 检查残留路径 ==\n'
if grep -R --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents/docs \
  -n "$TEMPLATE_ROOT" "$TARGET" >/dev/null 2>&1; then
  printf 'WARN: 新项目仍有模板绝对路径残留，请检查：\n' >&2
  grep -R --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.agents/docs \
    -n "$TEMPLATE_ROOT" "$TARGET" >&2 || true
else
  printf 'PASS  无模板绝对路径残留\n'
fi

cat <<EOF

CREATE: PASS
新项目：$TARGET

下一步：
  cd "$TARGET"
  # 用 HBuilderX 打开并绑定服务空间后：
  bash .agents/evals/scripts/run.sh
EOF
