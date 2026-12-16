#!/usr/bin/env bash
# uni-docs 场景静态验收。只做静态检查，编译由 HBuilderX CLI 另行执行。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
export PROJECT_ROOT="$ROOT"
source "$ROOT/.agents/tools/cloud/common.sh"
CLOUD_PATH="$ROOT/$CLOUD_DIR/cloudfunctions/$ROUTER"
cd "$ROOT"

FAIL=0
DEMO_PRESENT=0
if [ -f pages.json ] && python3 -c "import json; d=json.load(open('pages.json')); raise SystemExit(0 if any(x.get('root')=='pages-template/showcase' for x in d.get('subPackages',[])) else 1)" 2>/dev/null; then
  DEMO_PRESENT=1
fi
pass() { printf '  PASS  %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; FAIL=1; }

check_file() {
  if [ -f "$1" ]; then pass "存在 $1"; else fail "缺少 $1"; fi
}

# 新项目模板不夹带验收报告；报告存在时严格检查，不存在时只提示。
check_optional() {
  if [ -f "$1" ]; then pass "存在 $1"; else warn "未生成 $1（新项目首次验收可忽略）"; fi
}

check_contains() {
  if [ ! -f "$1" ]; then fail "无法检查 $1（文件不存在）"; return; fi
  if grep -q -- "$2" "$1"; then pass "$1 包含 $3"; else fail "$1 缺少 $3"; fi
}

echo '== 场景文件 =='
check_file .agents/evals/scenarios/01-page.md
check_file .agents/evals/scenarios/02-cloud-function.md
check_file .agents/evals/scenarios/03-component.md

if bash "$ROOT/.agents/tools/project/check-web.sh"; then
  pass 'Web/样式隔离门禁'
else
  fail 'Web/样式隔离门禁'
fi

if bash "$ROOT/.agents/tools/project/check-layout.sh"; then
  pass '跨端布局门禁'
else
  fail '跨端布局门禁'
fi

if bash "$ROOT/.agents/tools/project/check-platform.sh"; then
  pass '跨端平台 API 门禁'
else
  fail '跨端平台 API 门禁'
fi

if bash "$ROOT/.agents/tools/project/check-pages.sh"; then
  pass '页面注册与路由门禁'
else
  fail '页面注册与路由门禁'
fi

if bash "$ROOT/.agents/tools/project/check-deps.sh"; then
  pass '依赖白名单'
else
  fail '依赖白名单'
fi

if bash "$ROOT/.agents/tools/project/check-secrets.sh"; then
  pass '密钥扫描'
else
  fail '密钥扫描'
fi

echo '== Markdown 解析器 =='
if node "$ROOT/.agents/evals/scripts/check-markdown.mjs" >/tmp/vk-markdown-check.log 2>&1; then
  pass 'Markdown 解析器'
else
  fail 'Markdown 解析器'
  tail -30 /tmp/vk-markdown-check.log >&2 || true
fi

if [ "$DEMO_PRESENT" = 1 ]; then
  echo '== 场景 01 页面 =='
  check_file pages-template/components/index.uvue
  check_file pages-template/showcase/components/demo-index-page.uvue
  check_file pages-template/showcase/components/demo-browser.uvue
  check_file pages-template/showcase/components/demo-detail-page.uvue
  check_file static/showcase/components/button.jpg
  check_file static/showcase/blocks/request-form.jpg
  check_file static/showcase/templates/login.jpg
  check_file pages-template/docs/detail.uvue
  check_file pages-template/docs/search.uvue
  check_contains pages-template/docs/detail.uvue 'doc-toc-side' '固定右侧大纲'
  check_contains pages-template/docs/detail.uvue 'defaultSlug' '文档默认首篇'
  check_contains pages-template/docs/detail.uvue 'doc-pager-empty' '上一篇下一篇占位'
  check_contains pages-template/docs/detail.uvue 'useWideLayout' '文档三栏仅 Web 宽屏'
  check_contains pages-template/docs/detail.uvue 'doc-fab' '移动端悬浮球入口'
  check_contains pages-template/docs/detail.uvue 'doc-stage' '移动端滚动容器明确高度'
  check_contains pages-template/docs/detail.uvue 'doc-breadcrumb' '组件文档面包屑'
  check_contains pages-template/docs/detail.uvue 'hideInlineDemo' '宽屏隐藏重复示例卡片'
  check_contains pages-template/docs/detail.uvue 'page-meta' '页面级 SEO'
  check_file config/deploy.js
  check_file config/seo.js
  check_file common/seo/url.js
  check_file vite.config.js
  check_file .agents/tools/docs/build-seo.mjs
  if python3 - <<'PY'
import json
from pathlib import Path
manifest = json.loads(Path('manifest.json').read_text(encoding='utf-8'))
assert manifest.get('web', {}).get('router', {}).get('mode') in ('hash', 'history'), manifest.get('web', {})
PY
  then pass '路由模式'; else fail '路由模式'; fi
  check_contains docs/README.md 'SITE_ORIGIN' 'SEO 域名配置'
  check_file common/docs/catalog.js
  check_file pages-template/docs/components/doc-content.uvue
  check_file pages-template/docs/components/doc-code-block.uvue
  check_contains pages-template/docs/components/doc-code-block.uvue 'doc-token-' '代码块语法高亮'
  check_contains pages-template/docs/components/doc-code-block.uvue 'white-space: pre-wrap' '代码自动换行'
  check_contains pages-template/docs/components/doc-code-block.uvue 'doc-code-token' '代码缩进保留'
  check_contains pages-template/docs/components/doc-code-block.uvue 'maxHeight' '代码最大高度'
  check_contains pages-template/docs/components/doc-code-block.uvue 'doc-code-footer' '长代码折叠'
  check_file pages-template/docs/components/doc-table-block.uvue
  check_contains pages-template/docs/components/doc-table-block.uvue 'doc-table' '表格块'
  check_file pages-template/docs/components/doc-breadcrumb.uvue
  check_contains pages-template/docs/components/doc-breadcrumb.uvue 'doc-breadcrumb-md' '面包屑尺寸'
  check_file pages-template/docs/components/doc-span.js
  check_contains pages-template/docs/components/doc-span.js 'spanClass' '行内 span 样式映射'
  check_file uni_modules/uvx-ui/components/uvx-markdown/uvx-markdown.uvue
  check_file uni_modules/uvx-ui/components/uvx-markdown/lib/markdown-parser.js
  check_file uni_modules/uvx-ui/components/uvx-markdown-toc/uvx-markdown-toc.uvue
  check_contains uni_modules/uvx-ui/components/uvx-markdown/uvx-markdown.uvue 'streaming' 'Markdown 流式解析'
  check_contains uni_modules/uvx-ui/components/uvx-markdown/uvx-markdown.uvue 'scrollToAnchor' 'Markdown 锚点跳转'
  check_contains pages-template/docs/components/doc-content.uvue 'doc-anchor' '标题锚点'
  check_contains pages-template/docs/components/doc-content.uvue 'doc-task-box' '任务列表'
  check_contains pages-template/docs/components/doc-content.uvue 'block.k' '文档块稳定 key'
  check_contains .agents/tools/docs/build-docs.mjs 'highlight.js' '构建期代码高亮'
  check_file pages-template/docs/components/doc-sidebar.uvue
  check_contains pages-template/docs/components/doc-sidebar.uvue 'uvx-sticky' '分类标题吸顶'
  check_contains pages-template/docs/components/doc-sidebar.uvue 'doc-side-sticky-head' '吸顶标题样式'
  check_contains pages-template/docs/detail.uvue 'uvx-markdown-toc' '文档大纲复用 uvx-markdown-toc'
  check_contains uni_modules/uvx-ui/components/uvx-markdown-toc/uvx-markdown-toc.uvue 'uvx-md-toc-item-active' 'TOC 当前项高亮'
  check_file pages-template/blocks/request/request.uvue
  check_file pages-template/showcase/examples/pinia/pinia.uvue
  check_file pages-template/showcase/examples/pinia/sync.uvue
  check_file pages-template/blocks/feedback/feedback.uvue
  check_file pages-template/blocks/design-system/design.uvue
  check_file pages-template/components/basic/button/button.uvue
  check_file pages-template/components/form/input/input.uvue
  check_file pages-template/components/feedback/toast/toast.uvue
  check_file common/demo.scss
  check_file docs/components/button.md
  check_file docs/guide/intro.md
  check_file docs/site.manifest.json
  check_contains pages.json '"root": "pages-template/components"' '组件示例分包'
  if python3 - <<'PY'
import json
from pathlib import Path
pkg = json.loads(Path('package.json').read_text(encoding='utf-8'))
deps = {item.get('id'): item.get('version') for item in pkg.get('uni_modules', {}).get('dependencies', [])}
assert deps.get('uvx-ui') == '1.0.2', deps
assert deps.get('uvx-tools') == '1.0.0', deps
print('uvx 版本已锁定')
PY
  then pass 'uvx 版本锁定'; else fail 'uvx 版本未锁定'; fi
  check_optional .agents/evals/runs/page/pages.fragment.json
  check_contains pages-template/blocks/feedback/feedback.uvue 'client/feedback.pub_submit' '提交接口'
  check_contains pages-template/blocks/feedback/feedback.uvue 'client/feedback.pub_list' '列表接口'
  check_contains pages-template/blocks/feedback/feedback.uvue 'vk.callFunction' 'vk 调用'
  check_contains pages-template/blocks/feedback/feedback.uvue '<script setup>' 'script setup'
  check_contains pages-template/showcase/components/demo-index-page.uvue 'demo.type.' '类型标题'
  check_contains pages-template/showcase/components/demo-browser.uvue 'demo-search' '搜索框'
  check_contains pages-template/showcase/components/demo-browser.uvue 'demo-chips' '分类筛选'
  check_file pages-template/showcase/components/demo-preview.uvue
  check_contains pages-template/showcase/components/demo-preview.uvue 'demo-preview-host' '宽屏预览容器'
  check_contains pages-template/showcase/components/demo-detail-page.uvue 'detail-main-head' '固定面包屑'
  check_contains pages-template/docs/detail.uvue 'previewSrc' '组件文档实时预览'
  check_contains pages-template/showcase/components/demo-detail-page.uvue 'demo.detail.components' '模块组成'
  check_contains pages-template/blocks/request/request.uvue '本次请求' '请求结果区'

  echo '== 主题系统 =='
  check_file common/theme/index.js
  check_file common/css/themes.css
  check_file components/theme-switcher/theme-switcher.uvue
  check_file .agents/docs/design/README.md
  check_contains common/theme/index.js 'resolvedMode' '明暗模式解析'
  check_contains components/theme-switcher/theme-switcher.uvue 'theme.mode.' '明暗模式入口'
  check_contains common/css/themes.css '.mode-dark' '暗色变量覆盖'
  check_contains App.uvue 'initThemeMode' '启动时初始化明暗模式'
  check_contains pages/index/index.uvue 'themeClass' '首页主题绑定'
  check_contains pages-template/blocks/design-system/design.uvue 'themeClass' '设计页主题绑定'
  check_contains pages-template/blocks/design-system/design.uvue 'uvx-button' '设计页 uvx 按钮'
  check_contains pages-template/blocks/design-system/design.uvue 'uvx-switch' '设计页 uvx 开关'

  echo '== Web 导航 =='
  check_file components/web-header/web-header.uvue
  check_file static/custom-icon.ttf
  check_contains components/web-header/web-header.uvue 'web-header' 'Web 导航栏'
  check_contains components/web-header/web-header.uvue 'reLaunch' '品牌回首页'
  check_contains pages.json '"navigationStyle": "custom"' '全局自定义导航'
  for file in \
    pages/index/index.uvue \
    pages-template/docs/detail.uvue \
    pages-template/docs/search.uvue \
    pages-template/showcase/components/demo-index-page.uvue \
    pages-template/showcase/components/demo-detail-page.uvue \
    pages-template/blocks/request/request.uvue \
    pages-template/showcase/examples/pinia/pinia.uvue \
    pages-template/showcase/examples/pinia/sync.uvue \
    pages-template/blocks/star-rating/star-rating.uvue \
    pages-template/blocks/feedback/feedback.uvue \
    pages-template/blocks/design-system/design.uvue \
    pages-template/templates/auth/index/index.uvue \
    pages-template/templates/auth/register/register.uvue \
    pages-template/templates/auth/forget/forget.uvue \
    pages-template/templates/account/closeAccount.uvue; do
    check_contains "$file" '<web-header' 'Web 导航栏挂载'
  done
  if grep -q 'web-back' components/web-header/web-header.uvue; then
    fail 'Web 导航栏不应再渲染返回按钮'
  else
    pass 'Web 导航栏不显示返回按钮'
  fi
else
  warn 'pages-template/showcase 不存在（--no-demo），跳过页面场景'
fi

if [ "$DEMO_PRESENT" = 1 ]; then
  echo '== 演示清单 =='
  if node .agents/tools/project/build-showcase.mjs --check; then
    pass 'manifest 与生成物一致'
  else
    fail 'manifest 与生成物不一致'
  fi
fi

echo '== 场景 02 云函数 =='
check_file $CLOUD_PATH/service/client/feedback.js
check_file $CLOUD_PATH/dao/modules/feedbackDao.js
check_contains $CLOUD_PATH/service/client/feedback.js 'isCloudObject' 'cloudObject 标记'
check_contains $CLOUD_PATH/service/client/feedback.js 'feedback.pub_submit' 'submit 注释/路由'
check_contains $CLOUD_PATH/service/client/feedback.js 'feedback.pub_list' 'list 注释/路由'
check_contains $CLOUD_PATH/dao/config.js 'feedback' '反馈表名配置'
if node --check $CLOUD_PATH/service/client/feedback.js >/dev/null 2>&1; then pass 'service 语法'; else fail 'service 语法'; fi
if node --check $CLOUD_PATH/dao/modules/feedbackDao.js >/dev/null 2>&1; then pass 'dao 语法'; else fail 'dao 语法'; fi

if [ "$DEMO_PRESENT" = 1 ]; then
  echo '== 场景 03 组件 =='
  check_file pages-template/blocks/star-rating/components/star-rating.uvue
  check_file pages-template/blocks/star-rating/star-rating.uvue
  check_optional .agents/evals/runs/component/pages.fragment.json
  check_contains pages-template/blocks/star-rating/components/star-rating.uvue 'defineProps' 'props'
  check_contains pages-template/blocks/star-rating/components/star-rating.uvue 'defineEmits' 'emits'
  check_contains pages-template/blocks/star-rating/components/star-rating.uvue 'update:modelValue' 'v-model 事件'
  check_contains pages-template/blocks/star-rating/star-rating.uvue 'star-rating' '组件引用'
else
  warn 'pages-template/showcase 不存在（--no-demo），跳过组件场景'
fi

echo '== 报告与引用 =='
for report in page cloud-function component; do
  f=".agents/evals/runs/$report/REPORT.md"
  check_optional "$f"
  if [ -f "$f" ]; then
    check_contains "$f" 'uni_docs.py' 'skill 命令'
    check_contains "$f" '@' 'commit 引用'
  fi
done

echo '== JSON 片段 =='
for f in .agents/evals/runs/page/pages.fragment.json .agents/evals/runs/component/pages.fragment.json; do
  if [ ! -f "$f" ]; then
    warn "未生成 ${f}（新项目首次验收可忽略）"
  elif python3 -m json.tool "$f" >/dev/null 2>&1; then
    pass "$f 合法"
  else
    fail "$f 不是合法 JSON"
  fi
done

if [ "$DEMO_PRESENT" = 1 ]; then
  echo '== pages.json 集成 =='
  if python3 - <<'PY'
import json
from pathlib import Path

pages = json.loads(Path('pages.json').read_text(encoding='utf-8'))
expected = {
    'pages-template/components': {'index'},
    'pages-template/blocks': {'index', 'detail', 'request/request', 'feedback/feedback', 'star-rating/star-rating', 'design-system/design'},
    'pages-template/templates': {'index', 'detail', 'auth/index/index', 'auth/register/register', 'auth/forget/forget', 'account/closeAccount', 'system/404'},
    'pages-template/showcase': {'examples/pinia/pinia', 'examples/pinia/sync'},
    'pages-template/docs': {'detail', 'search'},
}
roots = {p.get('root'): {x.get('path') for x in p.get('pages', [])} for p in pages.get('subPackages', [])}
for root, paths in expected.items():
    missing = paths - roots.get(root, set())
    if missing:
        raise SystemExit(f"{root} 缺少: {sorted(missing)}")
print('展示/模块/页面分包已注册:', ', '.join(sorted(expected)))
PY
  then pass 'pages.json 注册 demo 分包'; else fail 'pages.json 未注册 demo 分包'; fi
fi

echo '== 部署配置 =='
if node .agents/tools/project/check-deploy.mjs >/tmp/vk-deploy-check.log 2>&1; then
  pass '部署配置'
else
  fail '部署配置'
  sed 's/^/  /' /tmp/vk-deploy-check.log
fi

echo '== 设计系统 =='
if bash "$ROOT/.agents/tools/project/design.sh" check; then
  pass '设计系统包结构'
else
  fail '设计系统包结构'
fi
if [ -f common/design/current.js ] && [ -f common/css/design-system.css ]; then
  pass '设计系统运行时文件'
else
  fail '缺少 common/design/current.js 或 common/css/design-system.css'
fi
if bash "$ROOT/.agents/tools/project/check-design.sh" --all-app; then
  pass '应用页面 token 门禁'
else
  fail '应用页面 token 门禁'
fi

echo '== 交接文件 =='
if bash "$ROOT/.agents/tools/project/handoff.sh" check; then
  pass '交接内容完整'
else
  fail '交接文件缺失或内容不完整'
fi

echo '== 云函数门禁 =='
if bash "$ROOT/.agents/tools/cloud/check-cloud.sh"; then
  pass '云函数门禁'
else
  fail '云函数门禁'
fi

echo '== 预览 =='
set +e
PREVIEW_OUT="$(bash "$ROOT/.agents/tools/project/dev.sh" status 2>&1)"
PREVIEW_CODE=$?
set -e
case "$PREVIEW_CODE" in
  0) pass "预览可用（$(printf '%s' "$PREVIEW_OUT" | head -1)）" ;;
  4) warn '运行中的预览早于 manifest.json：改过路由模式后旧预览会假装成路由故障，执行 npm run preview:start 重启' ;;
  *) pass '没有运行中的预览（跳过）' ;;
esac

echo
if [ "$FAIL" -eq 0 ]; then
  echo 'STATIC CHECK: PASS'
else
  echo 'STATIC CHECK: FAIL'
  exit 1
fi
