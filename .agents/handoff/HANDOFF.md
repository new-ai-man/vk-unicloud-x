---
status: active
updated: 2026-12-11T11:42:56+0800
branch: main
base_commit: 2ca665e
next: "浏览器验证文档站大纲与 Markdown 示例页；Markdown 主题跟随项目；解析契约一致性测试"
---

# 交接说明

## 目标 / 非目标

完成 Markdown 渲染组件化：解析层、递归渲染层、目录组件分层落地，并把文档站目录统一到 `uvx-markdown-toc`。

非目标：不引入 HTML / rich-text 渲染；不改文档站三栏布局与构建期 Block JSON 方案。

## 当前状态

- 更新时间：2026-12-11 11:42
- 分支：main
- 最近提交：2ca665e feat(markdown): 新增 uvx-markdown 渲染组件并统一文档站目录实现
- 工作区：仅交接文件待提交
- 能否运行：`npm test`、`npm run test:mp`、`npm run test:platform`、`npm run test:docs` 全部 PASS
- 静态地址：`https://env-00jy5y14aq5l-static.normal.cloudstatic.cn/`（服务空间 `mytest002` / `env-00jy5y14aq5l`）
- SSR 结论：已探索并标记不可用；相关实现已移除，记录见下方

## 已完成

- Markdown 组件化（本轮）：
  - `uvx-markdown` 门面：解析调度、流式节流、主题、事件聚合、锚点滚动、`getToc` / `scrollToAnchor`
  - 内部 `uvx-markdown/blocks/` 递归渲染层：`md-content-node` 递归处理列表 / 引用 / callout，代码、表格、公式、Mermaid、图片为独立叶子块；依赖方向 `uvx-markdown → blocks → lib` 单向
  - 运行时 GFM 子集解析器输出 Block JSON，与构建期 markdown-it 共用契约；支持代码高亮、表格、任务列表、脚注、行内/块级公式、Mermaid、安全过滤
  - `uvx-markdown-toc` 独立展示组件，`title` 与展开/收起接入组件库语言包；文档站右侧大纲改用它，删除重复的 `doc-toc.uvue`
  - 新增 Markdown 示例页、组件文档、KaTeX / Mermaid 离线资源、解析器回归测试与展示预览图
  - 代码块：自动换行、独立语义高亮色板、400px 折叠、行首缩进保留；移动端标题字号与页面边距调整，示例页目录默认折叠

- A：`pages-template` 按 `components` / `blocks` / `templates` / `showcase` / `docs` 分层
- B：三个独立入口、差异化详情、84 张卡片预览图、模块/页面代码面板与复制
- 入口页移除「组件 / 模块 / 页面」类型标签栏，改由顶部导航切换三类
- 首页改为「uni-vk-x 模板项目」，用 4 张简洁卡片进入组件/模块/页面/文档
- 详情页面包屑固定在主内容顶部，使用 16px「返回组件/模块/页面」胶囊，点击返回对应汇总页，并与左侧「演示列表」垂直居中对齐
- 文档详情改为固定三栏（左目录 / 中正文 / 右大纲），去掉重复描述和桌面目录按钮，提升正文与标题字号；文档页加入免登录白名单
- 抽取共享三栏外壳 `pages-template/showcase/components/split-layout.uvue`（`#side/#main/#aside` 插槽、左栏拖拽、宽度持久化、H5 pointer + 非 H5 touch），组件详情与文档详情共用；文档左栏默认 240（可拖 200–360），组件左栏默认 220（180–420），右栏宽度由各自页面传入
- 移除文档汇总页 `pages-template/docs/index.uvue`：首页文档卡片、顶部「文档」、页脚「文档」直接进入三栏文档详情；未带 slug 时默认打开首篇指南。`config/showcase.manifest.json` 的 docs 分包已同步删除 index 路由
- 组件详情并入文档页：组件卡片统一跳 `/pages-template/docs/detail`；组件文档右侧显示实时预览（共享 `demo-preview.uvue`），指南文档仍显示大纲。移除 `pages-template/components/detail.uvue` 与路由，`demo-detail-page.uvue` 只服务模块/页面详情
- 文档大纲改为卡片式（参考 Velora）：右栏左侧留 14px 间距，卡片内边距 16px，标题加粗，目录项加大行距，三级标题缩进；不再使用整列左边框
- 左侧目录分类标题加粗提色，并用 `uvx-sticky` 实现滚动吸顶（吸顶位置 = 状态栏 + 61px 导航栏高度）；移动端抽屉里通过 `:sticky="false"` 关闭吸顶
- 移除文档详情、文档组件库、文档搜索和组件/模块/页面汇总页底部的 `site-footer`，并删除未再使用的 `components/site-footer`；这些容器补充了底部留白
- 文档底部改为参考稿的上一篇/下一篇卡片：左右等宽、带边框圆角，上一篇左对齐、下一篇右对齐，缺一篇时保留占位
- 移除 VitePress 集成：删除 `docs/.vitepress`、`docs/package*.json`、`.env.example`、`index.md`、`demo.md`、`public`，移除根脚本 `docs:install/dev/build`；保留 `docs/guide`、`components`、`i18n`、`site.manifest.json` 作为 App 内文档站内容源
- Web SEO 基础：`index.html` 增加 `<!--head-meta-->`；文档详情用 `page-meta` 输出 title / description / keywords / canonical / OG；新增 `config/seo.js`、`common/seo/url.js`、`.agents/tools/docs/build-seo.mjs` 与 `vite.config.js`，支持 `npm run seo:build` 生成 sitemap/robots 并复制到 Web 发行目录。`SITE_ORIGIN` 需部署前填写
- 部署配置收敛到 `config/deploy.js`（mode / hosting / base / origin / ssrBase）：`vite.config.js` 据此计算路由资源基址，`build-seo.mjs` 校验 origin 与 base 一致；新增 `check-deploy.mjs`、`npm run deploy:check` 并接入 `npm test`，按云厂商与托管方式校验路由模式，并输出 uniCloud / Nginx / Apache 回退配置
- Web 路由改为 `hash`：支付宝云前端网页托管不支持 history 深链回退，子路径会被 302 到 `index.html`/`404.html` 且原始路径丢失（`document.referrer` 为空），无法用脚本还原；hash 路由下刷新和分享均可用。`index.html` 把 `/index.html` 归一化为 `/`；前端托管「网站首页」「404 页面」均配置为 `index.html`。需要 history 与更强 SEO 时改用 Nginx/Apache、预渲染或独立文档站
- 已用 `cli publish web --webHosting true --provider alipay --spaceId env-00jy5y14aq5l` 上传 370 个文件到前端托管，线上验证首页、文档 hash 深链、canonical、组件 iframe 预览与 sitemap 均正常
- 文档页布局按平台区分：仅 Web 宽屏（`#ifdef H5` + `isWide >= 900`，`useWideLayout`）保留左目录 / 正文 / 右预览三栏；小程序、App、手机 H5 不再渲染 side/aside，正文直接展示。修复了手机 H5 被 390px 手机壳预览挤占页面的问题
- 组件文档恢复面包屑：`‹ 返回组件 / 分类` 跳回组件汇总页；有面包屑时不再重复渲染分组 eyebrow
- Web 宽屏组件文档右侧已有实时预览，正文隐藏重复的「打开示例」卡片（`doc-content` 新增 `hideDemo`）；移动端仍保留该卡片
- 顶部 Web 导航栏移除移动端返回按钮（`web-back`）：窄屏只保留品牌入口回首页，避免与文档面包屑/悬浮球重复；`web-header` 删除 `showBack` 属性与 `goBack`
- 移动端（小程序 / App / 手机 H5）右下角单个悬浮球改为向上展开的 speed-dial：汉堡图标点击后变 X，操作项「示例 / 目录」以胶囊形态向上浮出（带过渡动画）；支持拖拽（H5 用 pointer 同时兼容鼠标/触摸，小程序与 App 用 touch）、松手吸附左右边缘，闲置 5 秒自动隐藏为边缘窄条，点击窄条恢复。移除顶部原「目录」按钮
- 移动端 H5 打开示例改为 `uni.navigateTo` 同页入栈，示例页返回会回到当前组件文档；宽屏 H5 仍用新标签页打开。App / 小程序继续用 `vk.navigateTo` 保留页面栈
- 文档渲染增强（继续使用构建期 block JSON，不引入 HTML/rich-text）：
  - 代码高亮：`build-docs.mjs` 用 `highlight.js` 把代码块转成带语义的 token（keyword/string/comment/function 等），运行期用原生 `text` 着色；`uts` 映射 TypeScript、`vue/uvue` 映射 XML
  - Markdown 补全：删除线、任务列表（`[ ]` / `[x]`）、表格列对齐、行内图片拆成独立 image block
  - 标题锚点：每个 h2/h3 显示 `#`，点击复制 `?slug=...&anchor=...` 链接并滚动到该标题；`onLoad` 支持 anchor 直接定位
  - TOC 联动：滚动文档时根据标题位置高亮右侧当前章节（H5 宽屏）
  - 图片预览：文档图片点击调用 `uni.previewImage`
  - 表格：按列数设置最小宽度，窄屏保持横向滚动，支持列对齐
  - 表格样式修正：单元格改为 flex 等分并填充整行，首列加权（1.8）避免文字挤压，表头加粗；修复右侧留空和首列过窄
  - 引用/提示样式修正：`::: warning` 改为中性灰提示条（危险仍红色、tip 用强调色）；blockquote 改为浅底色 + 圆角 + 灰条
  - 标题锚点改为紧贴标题文字，默认低透明度，Web 悬停高亮，不再悬浮在内容最右侧
  - 新增构建依赖 `highlight.js`（已登记 deps-allowlist）
- 修复窄屏内容无法滚动：H5 窄窗口给 `doc-stage` 明确高度 `calc(100vh - 61px)`，避免 flex 高度链失效；`common/layout` 新增 `viewportSize` / `windowHeight` 并随窗口尺寸同步
- SSR 探索（已标记不可用，相关实现已移除）：
  - 尝试 uni-app x Web SSR：服务端能输出正确 HTML（title/description/canonical/正文），但客户端 `router.isReady()` 始终不 resolve，`#app.__vue_app__` 不存在，页面不 hydration
  - 已排除：router base `/site/` 与 `/`、安装/跳过 vk、Pinia store 适配、`onAppRoute` 延后注册、CORS 与资源 404
  - 结论：HBuilderX 5.39 + 支付宝云环境下 uni-app x SSR 客户端 runtime 问题；`uni_modules/uni-ssr`、SSR 兼容补丁、云函数与 `/site` URL 化均已移除
  - 后续再遇到 SSR：先读本条，不要直接重试；优先 Nginx/Apache history、预渲染/独立文档站，或升级 HBuilderX 后用官方最小示例验证
- C：`config/showcase.manifest.json` 作为单一源
  - 生成 `common/demo/catalog.js`
  - 生成 `config/pages.demo.json` 的 subPackages
  - 校验所有页面文件与预览图存在
  - `npm test` 执行 `showcase:check`，防止清单与生成物漂移
- 组件清单从 78 个条目筛到 76 个可运行示例；`intro`（总览）和 `page`（无演示）只保留在文档中
- 清洁项目会删除演示资产、manifest、生成器和相关 npm 命令

## 关键决策

- components 仍以文档 `<h5-demo src>` 为路由来源，manifest 只补充规则和排除项，避免复制 76 条路由
- blocks/templates 的全部元数据、代码片段、预览开关放在 manifest
- 生成物 `common/demo/catalog.js` 与 `config/pages.demo.json` 标注“请勿手改”
- 生成器同时检查页面文件和预览图，缺一张就失败

## 改动文件

```text
config/showcase.manifest.json
.agents/tools/project/build-showcase.mjs
.agents/tools/project/capture-showcase.py
common/demo/catalog.js（生成物）
config/pages.demo.json（生成物）
pages.json
static/showcase/**（84 张 jpg）
pages-template/components/{index,detail}.uvue
pages-template/blocks/{index,detail}.uvue
pages-template/templates/{index,detail}.uvue
pages-template/showcase/components/{demo-index-page,demo-browser,demo-detail-page,demo-preview,split-layout}.uvue
components/web-header/web-header.uvue
locale/{zh-Hans,zh-Hant,en}.json
.agents/tools/project/{pages-mode.js,remove-demo.js,check-layout.sh,create.sh}
.agents/cli/lib/create.js
.agents/evals/scripts/{check.sh,browser_smoke.py}
app.config.js / package.json / README.md
```

### 本轮改动文件

```text
uni_modules/uvx-ui/components/uvx-markdown/**（uvx-markdown.uvue、blocks/、lib/、types/）
uni_modules/uvx-ui/components/uvx-markdown-toc/uvx-markdown-toc.uvue
uni_modules/uvx-ui/locales/{zh-cn,zh-tw,en}.json
pages-template/components/other/markdown/markdown.uvue
pages-template/docs/detail.uvue
pages-template/docs/components/{doc-content,doc-code-block,doc-table-block}.uvue
pages-template/docs/components/{doc-span.js,doc-breadcrumb.uvue}
pages-template/docs/components/{doc-toc,components}.uvue（删除）
pages-template/docs/data/**（重新生成）
docs/components/markdown.md
static/markdown/**、static/showcase/components/markdown.jpg
.agents/evals/scripts/{check.sh,check-markdown.mjs}
.agents/tools/docs/build-docs.mjs
common/css/themes.css / pages.json / package.json
```

## 验证结果

- Markdown 组件回归：`npm test`、`npm run test:mp`、`npm run test:platform`、`npm run test:docs` 全部 PASS
- 解析器用例覆盖标题 / 列表 / 表格 / 脚注 / 公式 / Mermaid / 安全过滤；小程序编译验证新组件路径与 easycom 注册
- 未验证：文档站右侧大纲与 Markdown 示例页的浏览器实机效果
- `npm test`：PASS（含 manifest 生成物校验）
- `npm run test:docs`：PASS（163 个 key 三语对齐）
- `npm run test:browser`：PASS（三入口切换、封面加载、组件卡片直达文档页、组件文档右侧预览、文档三栏与左栏拖拽、1440/375）
- 移动端布局回归：375 组件文档断言 `.split-aside` 不存在、正文/面包屑/单个悬浮球存在、无横向溢出；触摸滑动可滚动并能滚到底；悬浮球可拖拽吸边、菜单可打开目录抽屉、闲置后自动隐藏；示例页打开后返回仍停留在组件文档；所有页面顶部导航不再出现 `.web-back`
- 1440 组件文档断言右侧预览、面包屑存在且无「打开示例」卡片、无悬浮球
- 文档渲染回归：1440 断言代码高亮 token、标题锚点存在，滚动后 TOC 当前项高亮；375 断言标题锚点、表格宽度样式，表格可横向滚动；Modal 页人工核对表头加粗、首列加宽、warning 提示条为中性灰
- 注意：H5 同一路由仅 query 变化（如 docs/detail 换 slug）不会重新触发 `onLoad`，浏览器冒烟用 `navigate(force_reload=True)` 整页刷新规避
- Web 发行：`cli publish web` 成功（370 文件）；线上 `/#/pages-template/docs/detail?slug=guide-install` 标题/描述/canonical 正确，`/index.html#/...` 会归一化为 `/#/...`，组件文档 iframe 预览正常
- SEO：`SITE_ORIGIN=... npm run seo:build` 生成 hash 路由的 sitemap/robots，并已验证构建复制到 Web 发行目录根部与线上可访问
- 回退验证：hash 静态站重新上传 371 文件；`#/pages-template/docs/detail?slug=guide-install` 标题/正文正常，`#app.__vue_app__` 存在，桌面宽屏布局生效
- 部署门禁：根目录 uniCloud、子目录 `/docs/` + Nginx、SSR 配置均通过 `npm run deploy:check`；子目录 sitemap URL 已验证带 `/docs/` 前缀
- `npm run test:cli`：PASS（clean / demo）
- `npm run test:mp`：PASS
- `npm run showcase:check`：PASS（76 组件、4 模块、4 页面）
- `npm run showcase:previews`：PASS（84 张）

## 下一步（最多 3 条）

1. 浏览器验证文档站右侧大纲与 Markdown 示例页（含移动端目录折叠、代码块折叠）
2. Markdown 主题改为跟随项目：移除组件内 `.mode-dark` 等类名探测，`mode` 仅保留显式 light/dark
3. 补构建期 markdown-it 与运行时 parser 的 Block 类型契约一致性测试

## 坑 / 不要重试

- 不要给支付宝云前端托管使用 history 路由：其 404/首页都是 302，深链原始路径会丢失；静态托管默认保持 hash
- SSR 已标记不可用（HBuilderX 5.39 + 支付宝云 + uni-app x）：服务端 HTML 正常，但客户端 `router.isReady()` 不 resolve；`uni_modules/uni-ssr`、兼容补丁、云函数与 `/site` URL 化均已移除，重试前先升级或做官方最小示例验证
- 不要手改 `common/demo/catalog.js` 或 `config/pages.demo.json`，会被 `showcase:check` 拦下
- 改 manifest 后必须依次执行 `npm run showcase:build`、`npm run pages:demo`
- 新增条目必须准备 `static/showcase/<type>s/<slug>.jpg`，除非显式 `preview: false`
- `templates/index`、`templates/detail` 在 app 模式会被过滤；`templates/system/404` 保留
- `close-account` 受登录保护，保持占位封面
- 清洁项目会删除 manifest 和生成器，相关 npm 命令也会移除

## 环境与恢复命令

- 演示清单：`npm run showcase:build` / `npm run showcase:check`
- 预览图：`npm run showcase:previews`
- 页面注册：`npm run pages:demo` / `npm run pages:app`
- 全量静态：`npm test`
- 浏览器：`npm run test:browser`
- 交接：`npm run handoff:check` / `npm run handoff:stale`

## 相关链接

- `AGENTS.md`
- `.agents/handoff/TEMPLATE.md`
- `config/showcase.manifest.json`
- `.agents/tools/project/build-showcase.mjs`
- `.agents/tools/project/capture-showcase.py`
