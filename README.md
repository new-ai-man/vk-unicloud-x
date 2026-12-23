# vk-unicloud-x

基于 **uni-app x + vk-unicloud 3.x + uniCloud 支付宝云** 的个人维护模板，**不是 VK 官方项目**。在上游 [vk-unicloud-router-x](https://gitee.com/vk-uni/vk-unicloud-router-x) 基础上补充了 AI 开发工作流、离线官方文档、设计系统、uvx-ui 组件库、Electron 桌面壳和可运行示例。

## 快速开始

需要：支持 **uni-app x 蒸汽模式** 的 HBuilderX、一个 uniCloud 服务空间。根目录没有 npm 依赖，不需要 `npm install`。

### 方式一：npm 创建（推荐）

```bash
npx create-vk-unicloud-x@latest my-vk-app
# 需要演示页和 uvx-ui 组件示例时加 --demo；指定设计系统加 --design product-console
```

看到 `CREATE: PASS` 即创建成功。选项和目录说明见 [.agents/cli/README.md](.agents/cli/README.md)。

### 方式二：从本仓库复制

```bash
bash .agents/tools/project/create.sh ../my-vk-app --name my-vk-app
```

脚本会复制模板、清理演示页、改写 `AGENTS.md` 环境块为新项目绝对路径，并跑云函数静态门禁。

### 方式三：直接开发当前仓库

1. 用 HBuilderX 打开本目录。
2. 在 `manifest.json` 填写应用信息：替换为自己的 DCloud AppID，微信小程序 AppID 也填自己的。
3. 右键 `uniCloud-alipay` →「云服务空间初始化向导」，绑定自己的服务空间。
4. 按 [router 云函数说明](uniCloud-alipay/cloudfunctions/router/README.md#2-第一次运行前初始化清单) 初始化数据库、公共模块、`uni-config-center` 和云函数环境变量。
5. 运行项目；完整验收执行 `bash .agents/evals/scripts/run.sh`。

### GitHub 模板

仓库页点击 **Use this template** 生成自己的仓库，然后按「方式三」打开即可。

## AI 先读这里

改代码前先读 [`AGENTS.md`](AGENTS.md)（`CLAUDE.md` 会转引它），再按任务读对应文档：

| 文件 | 内容 |
| --- | --- |
| `AGENTS.md` | 项目约定、环境路径、门禁命令 |
| `.agents/skills/vk-dev/SKILL.md` | 开发规范：新建页面、云函数、组件 |
| `.agents/skills/uni-docs/SKILL.md` | 官方文档本地检索 |
| `.agents/docs/` | DCloud / VK / uvx-ui 离线文档快照 |
| `.agents/docs/design/README.md` | 设计系统、主题与 uvx-ui 调用约定 |
| `.agents/docs/gates.md` | 门禁清单与增量检查规则 |
| `.agents/evals/README.md` | 验收脚本与评测场景 |
| `docs/README.md` | 文档站内容源与 SEO / 部署配置 |

## 自带什么

- **Agent 工作流**：`.agents/` 内含规则、技能、云函数模板、检查脚本、设计系统和验收脚本；交接用 `npm run handoff`。
- **离线官方文档**：uni-app、uni-app x、uniCloud、HBuilderX、HBuilderV、vk-unicloud、uvx-ui 快照随模板复制，不依赖网络。
- **设计系统与主题**：内置 `editorial-ink`、`product-console`、`warm-service`、`commerce-clean` 四套；支持主题切换与明暗模式，页面根节点用 `themeClass`。用法见 [.agents/docs/design/README.md](.agents/docs/design/README.md)。
- **uvx-ui 组件库**：`uvx-*` 组件已 easycom 接入，含官方示例页与组件文档。
- **多语言**：简 / 繁 / EN，词条在 `locale/`，初始化在 `i18n.ts`。
- **Electron 桌面壳**：把 Web 构建产物包成 macOS / Windows / Linux 应用，依赖只装在 `electron/`。见 [electron/README.md](electron/README.md)。
- **内置示例**：邮箱管理（`pages/mail/`，接口见 [router 说明](uniCloud-alipay/cloudfunctions/router/README.md)）、付费查看内容（`pages/ssr-probe/`）、反馈表单与星级评分模块。
- **创建 CLI**：`create-vk-unicloud-x`，见 [.agents/cli/README.md](.agents/cli/README.md)。

更多实现细节见 [.agents/docs/development-details.md](.agents/docs/development-details.md)。

## 常用命令

| 命令 | 什么时候用 |
| --- | --- |
| `npm test` | 运行全量门禁（唯一清单在 `.agents/gates/manifest.mjs`） |
| `npm run test:changed -- --dry-run` | 查看本次改动会触发哪些门禁 |
| `bash .agents/tools/project/install-hook.sh` | 新克隆后启用 pre-commit 增量门禁 |
| `npm run pages:demo` / `npm run pages:app` | 切换演示模式 / 干净项目模式 |
| `bash .agents/tools/project/design.sh list` | 查看和切换设计系统 |
| `npm run docs:data` | 修改 `docs/*.md` 后重新生成文档数据 |
| `bash .agents/evals/scripts/run.sh` | 页面 + 云函数 + 组件三类场景全流程验收 |
| `npm run handoff` | 生成交接文档 |

## 必须知道的坑

- **uvx-ui 版本**：当前锁定 `1.0.2`；支付宝小程序需要 1.0.3+，且上线前按目标平台实测。
- **图标文件**：`uvx-icon` 固定引用 `/static/custom-icon.ttf`，缺少时小程序会编译失败。
- **微信小程序**：`manifest.json` 的 `mp-weixin.appid` 必须换成自己的 AppID。
- **Web 跨域**：用外部 Chrome 调云函数时，要到 uniCloud 控制台把来源域名加入跨域白名单；HBuilderX 内置浏览器无需配置。详见 [.agents/docs/development-details.md](.agents/docs/development-details.md)。
- **演示模式默认关闭**：`pages-template` 下的展示页不注册、不进构建；代码仍在磁盘，需要时用 `npm run pages:demo`。
- **文档数据**：修改 `docs/` 里的 Markdown 或 `docs/site.manifest.json` 后必须重新跑 `npm run docs:data`。
- **不要手改 `pages.json`**：它由 `config/pages.demo.json` 生成，改完清单跑 `npm run showcase:build && npm run pages:demo`。

## 目录

```text
.
├── .agents/                  # Agent 规范、技能、文档快照、设计系统、脚本、验收、交接
├── pages/                    # 真实业务页面：首页、邮箱管理、付费查看内容
├── pages-template/           # 演示页、组件示例、页面模块与文档播放器
├── locale/                   # 业务词条目录
├── i18n.ts                   # vue-i18n 初始化、语言切换与 uvx 同步
├── docs/                     # 文档站 Markdown 内容源
├── common/                   # 设计 token、主题运行时、布局与公共工具
├── config/                   # 演示开关、清单等项目配置
├── store/                    # Pinia 状态
├── static/                   # 静态资源
├── components/               # 公共组件
├── electron/                 # Electron 桌面壳（独立依赖）
├── uni_modules/vk-unicloud/  # 上游 vk 3.0.0 客户端与云端模块
├── uniCloud-alipay/          # 支付宝云：router 云函数与公共模块
├── app.config.js             # vk 前端配置
├── manifest.json             # 应用与平台配置
└── package.json
```

## 出处与许可

- 上游项目：[vk-unicloud-router-x](https://gitee.com/vk-uni/vk-unicloud-router-x)，上游文档：[vkdoc.fsq.pub](https://vkdoc.fsq.pub/client/)。
- 本项目不是 VK 官方发行版，也不代表 VK 的插件市场版本。
- 本项目新增和修改部分采用 MIT License；上游 vk 代码保留原版权与 MIT 许可；DCloud 文档与第三方依赖遵循各自许可。详见 [NOTICE.md](NOTICE.md) 和 [LICENSE.md](LICENSE.md)。
