# .agents 目录

这里是 Agent 工作流资产，不参与 uni-app x 业务构建。

```text
.agents/
├── config.example.json       # 可选覆盖模板；默认零配置自动探测
├── config.local.json         # 需要覆盖时才创建（建议 gitignore）
├── docs/                     # 官方文档 Markdown 快照（随模板复制）
├── design-systems/           # 4 套设计系统包 + current
├── skills/
│   ├── uni-docs/             # 官方文档检索
│   └── vk-dev/               # vk 项目开发流程
├── tools/
│   ├── cloud/                # 云函数可执行脚本
│   └── project/              # create / design / 页面/Web/布局/平台/CLI/文档/MP 门禁与预览截图
├── cli/                      # npm create-vk-unicloud-x 发布包（不进入模板）
├── templates/cloud/          # 新建云函数/页面骨架
├── handoff/                  # 单活跃交接 HANDOFF.md + TEMPLATE + archive
└── evals/                    # 项目级验收场景与报告
```

## 入口

- 项目规范：`.agents/skills/vk-dev/SKILL.md`
- 官方文档：`.agents/skills/uni-docs/SKILL.md`
- 设计系统：`.agents/design-systems/README.md`，当前选择看 `.agents/design-systems/current`
- 云函数工具：`.agents/tools/cloud/README.md`
- 新项目：`bash .agents/tools/project/create.sh <目标目录> [--name 项目名] [--design <id>] [--demo]`（默认干净项目，会移除演示页、官方示例和 `docs/`；`--demo` 保留）
- 页面模式：`npm run pages:status` / `npm run pages:app` / `npm run pages:demo`
- 初始化当前项目：`bash .agents/tools/cloud/init.sh`
- 交接：`.agents/handoff/HANDOFF.md`，命令 `npm run handoff[:check|:stale|:archive]`
- 验收：`bash .agents/evals/scripts/run.sh`（全量，发版/阶段收尾用）
- 日常增量：`bash .agents/evals/scripts/run.sh --changed`（只跑改动相关门禁）

## 预览与增量

- 先检测：`bash .agents/tools/project/dev.sh status`。有输出 `PREVIEW: RUNNING` 就复用，**不重启、不停止** HBuilderX。
- 浏览器脚本检测到已有预览会自动复用；没有预览时默认 `NEED_CONFIRM` 退出 3，只有 `--allow-headless` 才临时启动，并且只清理自己启动的进程。
- 全量 `run.sh` 在无预览时直接退出 3，先问用户；已有预览时跳过第 5 步编译，交给 HBuilderX 自己热更新。
- 日常改页面/云函数先跑 `run.sh --changed`；它会按改动选择门禁：
  - 页面/组件/样式：Web、页面、依赖、密钥、设计 `--changed`、浏览器（已有预览时）
  - `uniCloud-*` / DAO / schema：额外跑云函数门禁
  - `docs/`：额外跑文档构建
  - CLI / 模板：额外跑模板集成
  - `package.json` / lock / `uni_modules`：额外跑依赖白名单
- 小程序编译（约 80s）、全量 H5 编译、文档构建只在相关阶段或发版前跑，不要每次全开。

## 新项目

`create.sh` 复制当前模板（排除 `.git`、`unpackage`、`node_modules`、`.tmp`、`.agents/cli`、本地配置和验收报告），然后：

1. 用新项目绝对路径重写 `AGENTS.md` 的 VK 环境块；
2. 确保 `CLAUDE.md` 引用 `AGENTS.md`；
3. 运行云函数、页面注册、Web、设计 token、依赖/密钥门禁。

文档已随模板放在 `.agents/docs/`，不再要求同级存在 `vk-unicloud-docs`，也不依赖 VK 插件初始化。

## Web / 样式隔离

- `manifest.json` 固定 `vapor: true` + `styleIsolationVersion: "2"`。
- 不使用 `:deep` / `::v-deep` / `/deep/`；组件不引用页面/全局类。
- 根目录保留 `App.uvue` + `index.html`，不要 `app.vue`。
- `window` / `document` 必须包在 `#ifdef H5` 或 `#ifdef WEB` 内；不用 `v-once` / `v-memo` / `$root` / `$parent`。
- 门禁：`bash .agents/tools/project/check-web.sh`，已接入 `check.sh`。

## 门禁清单

- `check-web.sh`：Web / 样式隔离 2.0。
- `check-pages.sh`：pages.json、页面文件、导航目标、登录页清单。
- `check-design.sh --all-app`：应用页面 token、字号、emoji、圆角。
- `check-deps.sh`：npm 依赖白名单。
- `check-secrets.sh`：项目自有代码里的 token / 私钥 / AccessKey。
- `check-cloud.sh`：云函数语法、DAO、权限前缀、param、schema、调试残留。
- `check-cli.sh`：构建模板并创建干净/演示项目，各跑一遍静态门禁。
- `check-docs.sh`：docs 依赖存在时构建 VitePress。
- `check-mp.sh`：HBuilderX 编译 mp-weixin（只编译，不启动开发者工具）。
- `handoff.sh check`：交接 frontmatter、章节、密钥、下一步数量；已接入 `check.sh`。
- `build-showcase.mjs --check`：演示 manifest、catalog、页面注册与预览图一致性；已接入 `check.sh`。

全量入口：`bash .agents/evals/scripts/run.sh`；日常增量：`bash .agents/tools/project/check-changed.sh`（`run.sh --changed` 同义）。

## 边界

- `uniCloud-alipay/cloudfunctions/router/service/` 下的 vk 目录说明、`muban_*.js`、`template/pub.db.js` 是运行时模板，不要复制进 `.agents`。
- 生成器只产出最小骨架；`dao/config.js`、`pages.json`、`app.config.js` 由人确认后修改。
- 本目录不存密钥、Token、账号、生产环境地址。
