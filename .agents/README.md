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
│   └── project/              # create / design / check-design / check-web / pages-mode / remove-demo
├── cli/                      # npm create-vk-unicloud-x 发布包（不进入模板）
├── templates/cloud/          # 新建云函数/页面骨架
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
- 验收：`bash .agents/evals/scripts/run.sh`

## 新项目

`create.sh` 复制当前模板（排除 `.git`、`unpackage`、`node_modules`、`.tmp`、`.agents/cli`、本地配置和验收报告），然后：

1. 用新项目绝对路径重写 `AGENTS.md` 的 VK 环境块；
2. 确保 `CLAUDE.md` 引用 `AGENTS.md`；
3. 运行云函数静态门禁和 Web/样式隔离门禁。

文档已随模板放在 `.agents/docs/`，不再要求同级存在 `vk-unicloud-docs`，也不依赖 VK 插件初始化。

## Web / 样式隔离

- `manifest.json` 固定 `vapor: true` + `styleIsolationVersion: "2"`。
- 不使用 `:deep` / `::v-deep` / `/deep/`；组件不引用页面/全局类。
- 根目录保留 `App.uvue` + `index.html`，不要 `app.vue`。
- `window` / `document` 必须包在 `#ifdef H5` 或 `#ifdef WEB` 内；不用 `v-once` / `v-memo` / `$root` / `$parent`。
- 门禁：`bash .agents/tools/project/check-web.sh`，已接入 `check.sh`。

## 边界

- `uniCloud-alipay/cloudfunctions/router/service/` 下的 vk 目录说明、`muban_*.js`、`template/pub.db.js` 是运行时模板，不要复制进 `.agents`。
- 生成器只产出最小骨架；`dao/config.js`、`pages.json`、`app.config.js` 由人确认后修改。
- 本目录不存密钥、Token、账号、生产环境地址。
