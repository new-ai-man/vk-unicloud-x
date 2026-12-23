<!-- vk-unicloud-skills:rules:start -->

## 1、环境变量

- `uniCloud目录`：`uniCloud-alipay`（相对项目根目录；用 `create.sh` 创建的新项目会写入本机绝对路径）
- `router主函数名`：`router`
- `文档根目录`: `.agents/docs/vk-unicloud/docs`（相对项目根目录）

**注意**：

- `uniCloud目录` 为后端代码所在目录，且后端默认使用 `router主函数`，位于 `${uniCloud目录}/cloudfunctions/${router主函数名}` 目录下，当需要编写云函数、云对象等后端代码时，默认均写在此目录下
- 在所有的 `skills` 中，当有写 `${uniCloud目录}/cloudfunctions/${router主函数名}` 这样的方式时，最终文件地址需要替换为绝对路径拼接

<!-- vk-unicloud-skills:rules:end -->

# vk-unicloud-x 项目 Agent 入口

- 技术栈：uni-app x（uvue / UTS）+ vk-unicloud 3.x + uniCloud 支付宝云。
- 云函数：单 `router` 云函数，业务写在 `uniCloud-alipay/cloudfunctions/router/service/`。
- 开发规范：`.agents/skills/vk-dev/SKILL.md`。
- 官方文档检索：`.agents/skills/uni-docs/SKILL.md`。
- 设计系统与 uvx 调用：`.agents/docs/design/README.md`；设计系统在 `.agents/design-systems/`，当前选择看 `.agents/design-systems/current`。页面根节点统一用 `themeClass`，主题入口 `components/theme-switcher`。
- 新建页面先读当前设计系统的 `DESIGN.md`，只用 `--color-*` / `--text-*` / `--space-*` / `--radius-*` 语义 token，不写硬编码色值；提交前跑 `bash .agents/tools/project/check-design.sh --files <页面>`。
- 新增页面必须给可见入口：在 `config/showcase.manifest.json` 的 `templates` 里登记（Web 顶部「页面」分组自动出现卡片），并在 `config/pages.demo.json` 的 `pages` 里注册主包页面；改完跑 `npm run showcase:build && npm run pages:demo`。不要手改 `pages.json`，它由 `config/pages.demo.json` 生成。
- Web / 样式隔离：`manifest.json` 固定 `styleIsolationVersion: "2"`；不用 `:deep`、`v-once`、`v-memo`、`$root`、`$parent`；`window` / `document` 只能包在 `#ifdef H5` 或 `#ifdef WEB`；保留 `App.uvue` + `index.html`，不要 `app.vue`。提交前跑 `bash .agents/tools/project/check-web.sh`。页面路由参数用 `onLoad(options)` 读取；`pages.json` 注册的页面统一写 `defineOptions({ inheritAttrs: false })`（根为 `uvx-page` 时由它兜底），多根组件同样要关闭 attrs 透传，避免 Web 路由 query 触发 `Extraneous non-props attributes` 警告。
- 跨端布局：按窗口宽度断点，不按平台写多套布局。页面用 `common/layout` 的 `useWindowSize`，并在顶层调用 `usePageWindowSize()`（App 端靠页面 `onResize` 同步）；结构用 `windowClass` / `isWideScreen` 切换。`px` 优先，`rpx` 只用于宽/高，字号/间距/圆角/边框用 px 或 token；应用页面不要写 `@media` 宽度查询。基础样式先写 compact 单列，`.is-medium` / `.is-wide` 只做增强；多列宽度（`calc(...%)`、`grid-template-columns`）只能写在 `.is-*` 选择器内。提交前跑 `bash .agents/tools/project/check-layout.sh`（已接入 `npm test`）。
- H5 滚动：页面高度 `100%` 时不要用 `overflow: hidden` 裁切内容；应用页用 `scroll-view`，`uvx-page` 的 H5 分支必须保持 `overflow: visible` / `flex-shrink: 0`，内容超过一屏必须能滚动。提交前跑 `bash .agents/tools/project/check-layout.sh`。
- 跨端 API：不要假设某端一定存在某个 API，平台差异用 `#ifdef` 或能力检测。`uni.getLocale` / `uni.setLocale` / `uni.onLocaleChange` 仅 Web 和小程序支持，App 端用 `uni.getAppBaseInfo().appLanguage` / `uni.getDeviceInfo().osLanguage`；系统主题监听分别放在 `#ifdef APP` / `#ifdef MP`。多语言初始化在 `i18n.ts`，App 启动时 `App.uvue` 调 `initAppLocale()`。提交前跑 `bash .agents/tools/project/check-platform.sh`（已接入 `npm test`）。
- 交接：换模型、换窗口或让其他 agent 接手前，先更新 `.agents/handoff/HANDOFF.md`；可用 `npm run handoff` 生成骨架，写清目标、当前状态、验证结果、下一步和坑。交接后运行 `npm run handoff:check` 和 `npm run handoff:stale`；任务完成用 `npm run handoff:archive -- <slug>` 归档。接手方先读该文件。
- 云函数工具：`.agents/tools/cloud/`；模板：`.agents/templates/cloud/`。
- 官方文档快照：`.agents/docs/`（随模板复制，不依赖同级仓库）。
- 新建项目：`npx create-vk-unicloud-x ../my-app --design product-console`（或模板内 `bash .agents/tools/project/create.sh ../my-app --design product-console`）。
- Electron 桌面壳：位于 `electron/`（独立 `package.json`，依赖只装在那里），主进程通过仅监听 `127.0.0.1` 的本地静态服务器加载 Web 构建产物；改壳或打包配置后跑 `npm run electron:check`（已接入 `npm test`）。
- 全流程验收：`bash .agents/evals/scripts/run.sh`。
- 提交门禁：本仓库 `core.hooksPath=.agents/hooks`，pre-commit 自动跑个人全局检查 + `.agents/tools/project/check-changed.sh --staged`（门禁清单在 `.agents/gates/manifest.mjs`，统一由 `.agents/gates/runner.mjs` 调度；`check-code.sh` 查模板事件/本地 import，`check-gates.sh` 查门禁登记/接线/脚本健康；预览在运行时自动跑 `browser_smoke`，覆盖 375/768/1440 且控制台 Vue warn/error 判失败）。门禁矩阵与增量触发见 `.agents/docs/gates.md`；常用命令：`npm test`、`npm run test:changed -- --dry-run`、`npm run gates:check`、`npm run gates:list`。新克隆先跑 `bash .agents/tools/project/install-hook.sh` 启用；不要只靠手跑 `npm test`。

脚本默认自动探测项目名、`uniCloud-*` 目录、router 和 HBuilderX CLI；只有需要覆盖时才创建 `.agents/config.local.json`（从 `.agents/config.example.json` 复制）。不要把本机绝对路径写进代码或文档。
