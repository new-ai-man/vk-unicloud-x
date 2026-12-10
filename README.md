# vk-unicloud-x

个人维护的 **uni-app x + vk-unicloud** 模板，**不是 VK 官方项目**。

本仓库以 VK 的 [vk-unicloud-router-x](https://gitee.com/vk-uni/vk-unicloud-router-x) 为上游基础，保留其单 `router` 云函数、uni-id、vk API 和演示页面；在此基础上补充了：

- `.agents/`：AI 开发规范、官方文档检索 skill、云函数脚本、代码模板
- 官方文档离线快照：uni-app、uni-app x、uniCloud、HBuilderX、HBuilderV、vk-unicloud
- `create-vk-unicloud-x`：跨机器创建项目的 Node CLI
- `.agents/evals/`：页面、云函数、页面组件三类场景的验收脚本
- `uvx-ui`：已接入的 uni-app x 组件库（easycom、主题、i18n 已配置）
- 反馈表单、星级评分等示例页面与云函数

> 上游代码、演示页面和文档的版权归各自作者所有。本项目只对新增和修改部分负责，详见 [NOTICE.md](NOTICE.md) 和 [LICENSE.md](LICENSE.md)。

## 使用

### 从当前仓库创建

在模板根目录执行：

```bash
bash .agents/tools/project/create.sh ../my-vk-app --name my-vk-app
```

脚本会复制模板（排除 `.git`、`unpackage`、`node_modules`、`.agents/cli` 等），把 `AGENTS.md` 环境块改写成新项目的绝对路径，并运行云函数静态门禁。

### 用 npm 创建

```bash
npx create-vk-unicloud-x@latest my-vk-app
```

CLI 会把模板（含 `.agents/docs`）打包进 npm 包，在任意电脑用 Node 18+ 直接解压创建，不依赖 bash、Python 或 HBuilderX CLI。发布与维护说明见 `.agents/cli/README.md`。

### 直接开发当前项目

1. 用支持 **uni-app x 蒸汽模式** 的 HBuilderX 打开本目录。
2. 在 `manifest.json` 中填写自己的应用信息；模板保留 DCloud AppID 占位，正式项目请替换为自己的 AppID，微信小程序 AppID 也填自己的。
3. 右键 `uniCloud-alipay`，选择「云服务空间初始化向导」，绑定自己的服务空间。
4. 在 HBuilderX 中运行项目；需要完整验收时执行：

```bash
bash .agents/evals/scripts/run.sh
```

## UI 组件库

已接入 [uvx-ui](https://www.uvxui.cn/)，`uvx-*` 组件可直接在页面中使用，无需逐个 import。easycom、全局主题和 i18n 入口已配置完成。

当前 `uni_modules/uvx-ui` 为 1.0.2，`package.json` 已锁定 `uvx-ui@1.0.2` 与 `uvx-tools@1.0.0`。如需支付宝小程序支持，请升级到 1.0.3 或更高版本；1.0.3 的 package 平台矩阵仍把 alipay 标为 `-`，上线前要按目标平台实测。

`uvx-icon` 的 `@font-face` 固定引用 `/static/custom-icon.ttf`，模板已放一份 `uvx-icons.ttf` 的副本占位；缺少该文件时 Web 可能不报错，但 `mp-weixin` 会编译失败。需要自定义图标时替换 `static/custom-icon.ttf`。

微信小程序构建可先用 `cli publish mp-weixin --project . --upload false` 验证编译；微信开发者工具预览需要把 `manifest.json` 的 `mp-weixin.appid` 换成自己的真实 AppID，否则会报“不存在此 AppID”。

### 设计系统与主题

- 设计系统包在 `.agents/design-systems/`：`editorial-ink`（墨白编辑部）、`product-console`（产品控制台）、`warm-service`（暖调服务）、`commerce-clean`（清爽货架）；当前选择见 `.agents/design-systems/current`。
- 包格式对齐 [OpenDesign design-systems v1](https://github.com/nexu-io/open-design/tree/main/design-systems)：`manifest.json` + `DESIGN.md` + `tokens.css` + `USAGE.md`；本项目用 `runtime.json` 存主题和适用场景，不把 151 套 Web 品牌包直接搬进来。详见 `.agents/design-systems/README.md`。
- 运行时由 `design.sh use` 生成：结构 token 在 `common/css/design-system.css`，语义色在 `common/css/themes.css`，当前系统和全部系统清单在 `common/design/current.js`。
- 主题入口：`components/theme-switcher`；注册表在 `common/theme/index.js`。页面根节点统一绑定 `themeClass`，它会同时挂 `ds-<design>`、`theme-<id>`、`mode-light`/`mode-dark` 和 `uvx-light`/`uvx-dark`。
- 明暗模式支持 `auto` / `light` / `dark`：`auto` 跟随系统，手动选择后记住本机；暗色覆盖在同一主题的 `.mode-dark` 下，不新增第四套色板。
- 新页面先读当前系统的 `DESIGN.md`，只用 `--color-* / --text-* / --space-* / --radius-*` 语义 token；提交前运行 `bash .agents/tools/project/check-design.sh --files <页面>`。
- 切换系统：`bash .agents/tools/project/design.sh use product-console`；查看：`design.sh list`；校验：`design.sh check`。
- 可运行示例：`pages-template/blocks/design-system/design.uvue`。

### 站点结构与宽屏

H5/Web 顶部只保留品牌、语言（简 / 繁 / EN）和明暗（系统 / 浅色 / 深色）切换；文档与组件入口放在首页。文档页是 uni-app x 原生页面：宽屏左侧目录、正文和右侧 TOC，窄屏单列 + 抽屉目录。

断点统一在 `common/layout/index.js`：compact `<600`、medium `≥600`、wide `≥900`、content `≥1000`、content-wide `≥1200`。页面根节点绑定 `themeClass + windowClass`，应用页面不写 `@media` 宽度查询；`usePageWindowSize()` 负责 App 端 `onResize` 同步。

文档内容来自 `docs/*.md`，由 `.agents/tools/docs/build-docs.mjs` 生成 `common/docs/catalog.js` 与 `pages-template/docs/data/*.js`。站点 UI、首页、9 篇指南和组件标题/描述支持简 / 繁 / EN；英文组件正文暂未翻译时回退中文，并在页首提示。VitePress 只保留为 Markdown 源和作者预览，不再作为对外站点。

`components/web-header` 仍是唯一顶部导航入口；`pages.json` 的 `globalStyle.navigationStyle` 为 `custom`，微信小程序下自动读取状态栏高度并给右侧胶囊留出安全区。

### 多语言目录

- `locale/`：唯一的业务词条目录，uni-app x 官方推荐；页面通过 `useI18n()` 读取。
- `i18n.ts`：创建 vue-i18n；切换语言时同步 vue-i18n 和 uvx-ui `setLocale`，并持久化。不要额外调用 `uni.setLocale`，uvx-ui 会监听 `onLocaleChange` 并把组件语言改成 `zh-Hans`，与它的 `zh-cn` 语言包 key 不匹配。
- 首次启动检测：先读本地 `app-locale`；App 端用 `uni.getAppBaseInfo().appLanguage` / `uni.getDeviceInfo().osLanguage`，Web / 小程序才用 `uni.getLocale()`（Android / iOS / HarmonyOS 不支持该 API）。
- uvx-ui 的组件文案走它自己的内置语言包；需要覆盖时在 `main.uts` 安装后调用 `appendLocale`，项目根目录不再需要 `locales/`。

### Web 跨域

H5 页面调用 `uniCloud` 云函数时，浏览器会按来源域名做跨域校验：

- 用 HBuilderX 内置浏览器运行时，官方已处理跨域，可直接调试。
- 用外部 Chrome 调试时，需要到 uniCloud Web 控制台把当前来源加入云函数跨域白名单，例如本地 `http://localhost:5173`、`http://localhost:5174`，生产环境再加实际域名。
- 只改前端代码不能绕过浏览器跨域；`browser_smoke.py` 主要验证渲染和交互，不替代白名单配置后的真实云调用验收。

官方说明：[uni-app x 跨域](https://doc.dcloud.net.cn/uni-app-x/tutorial/CORS.html)。

`pages-template/components` 下的 basic、form 等目录是 uvx-ui 官方组件示例页（demo 模式才注册），也是组件文档中“实时示例”的落点。`docs/` 是 Markdown 内容源，不再是对外文档站；修改 Markdown 或 `docs/site.manifest.json` 后重新生成数据：

```bash
npm run docs:data      # 生成 catalog 与三语文档数据
npm run test:docs      # 校验数据可重复生成 + locale key 对齐
```

作者需要预览旧版 VitePress 文档时可继续 `npm run docs:install` 和 `npm run docs:dev`，但它不参与站点发布。

验收命令：

```bash
npm test                      # 静态门禁（含页面/Web/布局/平台 API/设计/依赖/密钥/云函数）
npm run test:docs             # 文档数据与多语言 key 校验
npm run test:browser          # HBuilderX Web + Chrome CDP，375/1440 宽屏与交互
npm run test:cli               # 构建模板并创建干净/演示项目
npm run test:mp                # HBuilderX 编译微信小程序
```

交接（换模型、换窗口或让其他 agent 接手前）：

```bash
npm run handoff                    # 生成/查看 .agents/handoff/HANDOFF.md
npm run handoff:check              # 校验 frontmatter、章节、密钥、下一步数量
npm run handoff:stale              # 对比 base_commit / HEAD / 工作区
npm run handoff:archive -- <slug>  # 归档当前交接并生成空交接
```

交接只保留一个活跃文件，写清目标/非目标、当前状态、验证结果、最多 3 条下一步和“不要重试”的坑；历史放 `.agents/handoff/archive/`。推荐顺序：先提交工作，再用新提交的 hash 写交接并单独提交，最后一次 push；`stale` 只对 `.agents/handoff/` 之外的后续改动提示。

`npm test` 会跑结构校验，`stale` 用于人工判断交接是否过期。

## 目录

```text
.
├── .agents/                  # Agent 规范、技能、文档快照、设计系统、脚本、验收、交接
├── pages/                    # 只保留 index 首页
├── pages-template/
│   ├── components/           # uvx-ui 组件示例：basic / data / feedback / form / layout / navigation / other
│   ├── blocks/               # 页面模块：request / feedback / star-rating / design-system
│   ├── templates/            # 业务页面：auth / account / system
│   ├── showcase/             # 共享展示组件与 Pinia 示例
│   └── docs/                 # 文档播放器
├── locale/                   # 唯一的业务词条目录（vue-i18n 官方约定）
├── i18n.ts                   # vue-i18n 初始化、语言切换与 uvx 同步
├── common/docs/              # 生成的文档 catalog
├── docs/                     # Markdown 内容源（VitePress 仅作者预览）
├── config/                   # 演示开关等项目配置
├── common/                   # 设计 token、主题运行时与公共工具
├── store/                    # Pinia 状态
├── static/                   # 静态资源
├── uni_modules/vk-unicloud/  # 上游 vk 3.0.0 客户端与云端模块
├── uniCloud-alipay/          # 支付宝云：router 云函数与公共模块
├── app.config.js             # vk 前端配置
├── pages.json
├── manifest.json
└── package.json
```

## 演示与真实项目

`pages-template/components`、`pages-template/blocks`、`pages-template/showcase` 和 `pages-template/docs` 是站点与演示资产，默认 **app 模式不注册**，不会进入构建；`pages-template/templates/auth`、`account`、`system` 作为真实业务页面保留。想体验完整站点时切到 demo 模式：

```bash
npm run pages:status   # 看当前模式
npm run pages:demo     # 注册演示页 + 组件示例
npm run pages:app      # 回到干净项目（代码仍在磁盘，只是不注册）
```

演示区拆成三个独立入口：`pages-template/components/index` 浏览组件示例，`pages-template/blocks/index` 查看页面模块，`pages-template/templates/index` 查看登录、注销等完整页面。每张卡片进入对应类型的详情页：组件展示文档与实时预览，模块展示组成组件和示例代码，页面展示包含能力和示例代码；宽屏为三栏详情，窄屏直接打开演示页。卡片预览图在 `static/showcase/`，HBuilderX Web 预览运行时执行 `npm run showcase:previews` 可重新生成。`pages-template/docs` 保留指南与组件文档。

演示清单 `config/showcase.manifest.json` 是模块、页面与路由注册的单一源；修改后执行：

```bash
npm run showcase:build   # 生成 common/demo/catalog.js 与 config/pages.demo.json
npm run pages:demo       # 重新生成 pages.json
npm test                 # 内含 showcase:check，防止清单与生成物漂移
```

新建项目默认就是干净项目；需要演示时加 `--demo`：

```bash
npx create-vk-unicloud-x my-app --demo
```

如果创建时想要演示，用 `--demo`；默认就是干净项目。

## 与上游的关系

- 上游项目：[vk-unicloud-router-x](https://gitee.com/vk-uni/vk-unicloud-router-x)
- 上游文档：[vkdoc.fsq.pub](https://vkdoc.fsq.pub/client/)
- 本项目不是 VK 官方发行版，也不代表 VK 的插件市场版本。
- `uni_modules/vk-unicloud/` 以及部分 vk 业务代码来自上游，保留原版权与 MIT 许可。
- `.agents/docs/` 是 DCloud 官方文档的离线快照，版权归 DCloud，仅用于检索，不表示本项目对文档享有版权。

## 许可

本项目新增和修改部分采用 MIT License；上游 vk 代码的 MIT 版权声明继续保留。第三方的 DCloud 文档、运行时和依赖遵循各自许可，详见 [NOTICE.md](NOTICE.md)。
