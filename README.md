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
2. 在 `manifest.json` 中填写自己的应用信息；`appid` 已留空，HBuilderX 首次打开会提示生成/选择，微信小程序 AppID 也填自己的。
3. 右键 `uniCloud-alipay`，选择「云服务空间初始化向导」，绑定自己的服务空间。
4. 在 HBuilderX 中运行项目；需要完整验收时执行：

```bash
bash .agents/evals/scripts/run.sh
```

## UI 组件库

已接入 [uvx-ui](https://www.uvxui.cn/)，`uvx-*` 组件可直接在页面中使用，无需逐个 import。easycom、全局主题和 i18n 入口已配置完成。

当前 `uni_modules/uvx-ui` 为 1.0.2，`package.json` 已锁定 `uvx-ui@1.0.2` 与 `uvx-tools@1.0.0`。如需支付宝小程序支持，请升级到 1.0.3 或更高版本；1.0.3 的 package 平台矩阵仍把 alipay 标为 `-`，上线前要按目标平台实测。

### 宽屏与兼容性

模板的 Web 版不是把移动端页面直接拉宽：首页、演示区、请求、组件、反馈、Pinia、登录和欢迎页都做了页面级断点。桌面端使用内容最大宽度 + 两/三栏布局，移动端保持单列；没有引入独立桌面应用壳，也没有依赖 uvx 的 `widescreen` 标记（该字段为 `"x"`）。

`pages/demo/uvx/uvx.uvue` 是组件兼容性实测页，覆盖主题作用域、开关、按钮事件和组件渲染。运行：

```bash
npm test                      # 静态 + 云函数 + pages.json 门禁
npm run test:browser          # HBuilderX Web + Chrome CDP，375/1440 宽屏与交互
```

## 目录

```text
.
├── .agents/                  # Agent 规范、技能、文档快照、脚本、验收
├── pages/                    # 欢迎页、首页、登录、注销等真实页面
├── pages/demo/               # 演示区：请求、Pinia、组件、反馈、uvx（可一键删除）
├── config/                   # 演示开关等项目配置
├── common/                   # 公共样式与工具
├── store/                    # Pinia 状态
├── static/                   # 静态资源
├── uni_modules/vk-unicloud/  # 上游 vk 3.0.0 客户端与云端模块
├── uniCloud-alipay/          # 支付宝云：router 云函数与公共模块
├── app.config.js             # vk 前端配置
├── pages.json
├── manifest.json
└── package.json
```

## 演示区

演示集中在一个子包 `pages/demo`，入口在首页。删除时执行：

```bash
npm run demo:remove
```

脚本会删除 `pages/demo`、从 `pages.json` 移除子包，并把 `config/demo.js` 的 `DEMO_ENABLED` 设为 `false`；登录、注册、注销等真实页面不受影响。

新建项目时也可以直接不要演示：

```bash
npx create-vk-unicloud-x my-app --no-demo
```

## 与上游的关系

- 上游项目：[vk-unicloud-router-x](https://gitee.com/vk-uni/vk-unicloud-router-x)
- 上游文档：[vkdoc.fsq.pub](https://vkdoc.fsq.pub/client/)
- 本项目不是 VK 官方发行版，也不代表 VK 的插件市场版本。
- `uni_modules/vk-unicloud/` 以及部分 vk 业务代码来自上游，保留原版权与 MIT 许可。
- `.agents/docs/` 是 DCloud 官方文档的离线快照，版权归 DCloud，仅用于检索，不表示本项目对文档享有版权。

## 许可

本项目新增和修改部分采用 MIT License；上游 vk 代码的 MIT 版权声明继续保留。第三方的 DCloud 文档、运行时和依赖遵循各自许可，详见 [NOTICE.md](NOTICE.md)。
