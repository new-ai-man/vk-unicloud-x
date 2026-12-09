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
- 可运行示例：`pages/demo/design/design.uvue`。

### 宽屏与兼容性

模板的 Web 版不是把移动端页面直接拉宽：首页、演示区、请求、组件、反馈、Pinia 和登录页都做了页面级断点。桌面端使用内容最大宽度 + 两/三栏布局，移动端保持单列；没有引入独立桌面应用壳，也没有依赖 uvx 的 `widescreen` 标记（该字段为 `"x"`）。

Web、手机 H5、微信小程序和 App 统一使用 `components/web-header`：左侧品牌、中间栏目、右侧框架标识，当前栏目有下划线；`pages.json` 的 `globalStyle.navigationStyle` 设为 `custom`，不再显示原生导航。微信小程序下自动读取状态栏高度，并给右侧胶囊留出安全区；不需要该栏时可整体移除。

当前采用组件级响应式布局（CSS 断点 + 页面内分栏），不是 `topWindow/leftWindow` 窗体级方案；页面数量少、导航结构简单时这样改造成本最低。如果后续要做后台式固定侧栏/顶栏，再按官方[宽屏适配](https://doc.dcloud.net.cn/uni-app-x/tutorial/adapt.html)迁移到窗体级方案。

### Web 跨域

H5 页面调用 `uniCloud` 云函数时，浏览器会按来源域名做跨域校验：

- 用 HBuilderX 内置浏览器运行时，官方已处理跨域，可直接调试。
- 用外部 Chrome 调试时，需要到 uniCloud Web 控制台把当前来源加入云函数跨域白名单，例如本地 `http://localhost:5173`、`http://localhost:5174`，生产环境再加实际域名。
- 只改前端代码不能绕过浏览器跨域；`browser_smoke.py` 主要验证渲染和交互，不替代白名单配置后的真实云调用验收。

官方说明：[uni-app x 跨域](https://doc.dcloud.net.cn/uni-app-x/tutorial/CORS.html)。

`pages/basic`、`pages/form` 等目录是 uvx-ui 官方 78 个真实示例页（demo 模式才注册）；`docs/` 是 VitePress 组件文档，组件页通过 iframe 指向本地 H5 示例，和 uvx-ui 官方文档同构。先启动 H5，再启动文档站：

```bash
# 终端 1：HBuilderX 运行到浏览器，默认 http://localhost:5173
# 终端 2：
npm run docs:install   # 首次
npm run docs:dev       # http://localhost:5175
```

如果 H5 端口不是 5173，在 `docs/.env.local` 写 `VITE_H5_BASE_URL=http://localhost:<端口>/`。文档站单独构建：`npm run docs:build
npm run test:cli               # 构建模板并创建干净/演示项目
npm run test:mp                # HBuilderX 编译微信小程序`，产物在 `docs/.vitepress/dist`。

验收命令：

```bash
npm test                      # 静态门禁（含页面/Web/设计/依赖/密钥/云函数）
npm run test:browser          # HBuilderX Web + Chrome CDP，375/1440 宽屏与交互
cd docs && npm run build      # 文档站构建
```

## 目录

```text
.
├── .agents/                  # Agent 规范、技能、文档快照、设计系统、脚本、验收
├── pages/                    # 首页、登录、注销等真实页面
├── pages/demo/               # 自写导览、请求、Pinia、组件、反馈、设计系统（默认不注册）
├── pages/basic/ … navigation/ # uvx-ui 官方真实示例页（78 个）
├── docs/                     # VitePress 组件文档，iframe 指向本地 H5 示例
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

`pages/demo`、`pages/basic` 到 `pages/navigation` 是演示资产，默认 **app 模式不注册**，不会进入构建。想体验组件时切到 demo 模式：

```bash
npm run pages:status   # 看当前模式
npm run pages:demo     # 注册演示页 + 78 个官方示例
npm run pages:app      # 回到干净项目（代码仍在磁盘，只是不注册）
```

`pages/demo` 是自写的导览、请求、Pinia、组件、反馈、设计系统示例；78 个官方示例只作为文档站的 iframe 素材，不从 App 内跳转。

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
