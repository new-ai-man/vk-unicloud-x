# vk-unicloud-x

个人维护的 **uni-app x + vk-unicloud** 模板，**不是 VK 官方项目**。

本仓库以 VK 的 [vk-unicloud-router-x](https://gitee.com/vk-uni/vk-unicloud-router-x) 为上游基础，保留其单 `router` 云函数、uni-id、vk API 和演示页面；在此基础上补充了：

- `.agents/`：AI 开发规范、官方文档检索 skill、云函数脚本、代码模板
- 官方文档离线快照：uni-app、uni-app x、uniCloud、HBuilderX、HBuilderV、vk-unicloud
- `create-vk-unicloud-x`：跨机器创建项目的 Node CLI
- `.agents/evals/`：页面、云函数、页面组件三类场景的验收脚本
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

## 目录

```text
.
├── .agents/                  # Agent 规范、技能、文档快照、脚本、验收
├── pages/                    # 欢迎页、首页、登录、示例页面
├── pages_template/           # 上游 vk 演示页面（可删除）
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

## 与上游的关系

- 上游项目：[vk-unicloud-router-x](https://gitee.com/vk-uni/vk-unicloud-router-x)
- 上游文档：[vkdoc.fsq.pub](https://vkdoc.fsq.pub/client/)
- 本项目不是 VK 官方发行版，也不代表 VK 的插件市场版本。
- `uni_modules/vk-unicloud/`、`pages_template/` 以及部分 vk 业务代码来自上游，保留原版权与 MIT 许可。
- `.agents/docs/` 是 DCloud 官方文档的离线快照，版权归 DCloud，仅用于检索，不表示本项目对文档享有版权。

## 许可

本项目新增和修改部分采用 MIT License；上游 vk 代码的 MIT 版权声明继续保留。第三方的 DCloud 文档、运行时和依赖遵循各自许可，详见 [NOTICE.md](NOTICE.md)。
