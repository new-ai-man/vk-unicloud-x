# vk-unicloud-router-x

**vk 框架的 uni-app x 蒸汽模式版本。**

基于 uni-app x 和 uniCloud 的企业级全栈开发框架，提供登录注册、云端接口调用、数据库操作等常用能力，助你快速构建云开发应用。

## 用模板新建项目

本仓库同时是一套调教好的 Agent 模板，包含 `.agents/` 开发规范、官方文档快照、云函数脚本和验收场景。在模板根目录执行：

```bash
bash .agents/tools/project/create.sh ../my-vk-app --name my-vk-app
```

脚本会复制模板（排除 `.git`、`unpackage`、`node_modules` 等）、把 `AGENTS.md` 环境块改写成新项目的绝对路径、补齐 `CLAUDE.md`，并运行云函数静态门禁。新项目首次打开后，在 HBuilderX 里绑定服务空间，再执行：

```bash
bash .agents/evals/scripts/run.sh
```

文档已随模板放在 `.agents/docs/`，不依赖同级 `vk-unicloud-docs`，也不需要先安装 VK 插件做初始化。

### 用 npm 创建（发布后）

```bash
npx create-vk-unicloud-x@latest my-vk-app
```

CLI 会把模板（含 `.agents/docs`）打包进 npm 包，在任意电脑用 Node 18+ 直接解压创建，不依赖 bash、Python 或 HBuilderX CLI。发布与维护说明见 `.agents/cli/README.md`。

## 版本选择

| 版本                     | 插件市场地址                                                            |
| ------------------------ | ----------------------------------------------------------------------- |
| **uni-app x 蒸汽模式版** | [跳转插件市场](https://ext.dcloud.net.cn/plugin?name=vk-cloud-router-x) |
| uni-app 版               | [跳转插件市场](https://ext.dcloud.net.cn/plugin?name=vk-cloud-router)   |

## Git 仓库地址

| 版本                     | 国内访问                                                         | 海外访问                                                                |
| ------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **uni-app x 蒸汽模式版** | [跳转 Gitee 仓库](https://gitee.com/vk-uni/vk-unicloud-router-x) | [跳转 GitHub 仓库](https://github.com/qq370725567/vk-unicloud-router-x) |
| uni-app 版               | [跳转 Gitee 仓库](https://gitee.com/vk-uni/vk-uni-cloud-router)  | [跳转 GitHub 仓库](https://github.com/qq370725567/vk-unicloud-router)   |

## 框架文档

- [client 端框架文档](https://vkdoc.fsq.pub/client/)
- [admin 端框架文档](https://vkdoc.fsq.pub/admin/)

## 快速开始

1. 下载或克隆本项目，使用支持 **uni-app x 蒸汽模式** 的 HBuilderX 打开。
2. 在 `manifest.json` 中填写自己的应用信息；开发微信小程序时，填写自己的小程序 AppID。
3. 右键 `uniCloud` 目录，选择「云服务空间初始化向导」，按提示选择服务空间并完成初始化。
4. 在 HBuilderX 中运行项目，点击首页的「查看框架演示」，体验示例功能。

## 从哪里开始开发

| 文件或目录                                | 用途                             |
| ----------------------------------------- | -------------------------------- |
| `pages/`                                  | 编写自己的页面                   |
| `pages_template/`                         | 查看框架演示和示例代码（可删除） |
| `app.config.js`                           | 修改前端框架配置                 |
| `uniCloud/cloudfunctions/router/service/` | 编写后端业务逻辑                 |
| `uniCloud/database/`                      | 管理数据库结构和初始数据         |
