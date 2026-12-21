# create-vk-unicloud-x

一条命令创建已配置好的 **vk-unicloud + uni-app x** 项目。

> 个人维护模板，基于 VK 的 vk-unicloud-router-x，不是 VK 官方 CLI。上游版权与许可见仓库根目录 `NOTICE.md`。

模板自带：

- `.agents/`：AI 工作规范、`vk-dev` 技能、文档快照、云函数工具、代码模板
- `uniCloud-alipay/`：`router` 云函数 + 公共模块
- `pages/`：首页、登录/注册/重置密码，以及真实业务页
- `uni_modules/vk-unicloud`：vk 3.0.0 客户端与云端模块
- `electron/`：Electron 桌面壳（独立依赖，按需在 `electron/` 内 `npm install`）

默认是干净业务项目：不含 `pages/demo`、78 个 uvx-ui 官方示例和 `docs/` 文档站。想连演示一起生成：

```bash
npx create-vk-unicloud-x my-vk-app --demo
```

## 使用

```bash
npx create-vk-unicloud-x@latest my-vk-app
```

也可以使用 npm 的 create 简写：

```bash
npm create vk-unicloud-x@latest my-vk-app
```

指定目录和项目名：

```bash
npx create-vk-unicloud-x ./apps/demo --name demo
```

要演示页和 78 个 uvx-ui 官方示例：

```bash
npx create-vk-unicloud-x my-vk-app --demo
```

指定设计系统：

```bash
npx create-vk-unicloud-x my-vk-app --design product-console
```

可选 `editorial-ink`（默认）、`product-console`、`warm-service`、`commerce-clean`；创建后仍可用项目内 `design.sh use <id>` 切换。

覆盖已存在目录：

```bash
npx create-vk-unicloud-x my-vk-app --force
```

创建后：

```bash
cd my-vk-app
```

用 HBuilderX 打开该目录，先绑定 uniCloud 服务空间，再运行/部署。

> 本项目用 HBuilderX 编译，根目录没有 npm 依赖，不需要在根目录 `npm install`。使用 Electron 桌面壳时只在 `electron/` 内执行 `npm --prefix electron install`。

## 模板内容

```text
my-vk-app/
├── .agents/
│   ├── docs/                 # 六套官方文档快照 + 设计系统指南
│   ├── design-systems/       # 4 套设计系统包 + current
│   ├── skills/               # uni-docs / vk-dev / 云函数规范
│   ├── tools/cloud/          # init / run / db / check-cloud
│   ├── tools/project/        # create.sh / design.sh / check-design.sh
│   ├── templates/cloud/      # 普通云函数 + service 云对象模板
│   └── evals/                # 静态检查、编译、浏览器冒烟
├── common/
│   ├── css/                  # design-system.css / themes.css / app.css
│   └── theme/                # 当前设计系统与主题运行时
├── uniCloud-alipay/
│   └── cloudfunctions/router/
├── uni_modules/vk-unicloud/
├── electron/                 # 独立 Electron 桌面壳（按需安装依赖）
├── pages/
├── pages.json
├── manifest.json
└── AGENTS.md                 # 创建时自动改成目标项目的绝对路径
```

## 发布（维护者）

用 npm 原生命令发布。版本号规则：修 bug 用 `patch`，加功能用 `minor`，不兼容改动用 `major`。

```bash
cd .agents/cli
npm install              # 首次或依赖变更后执行

# 一条命令完成：跑 test → 改版本号 → 打 git tag → 发布
npm run release:patch    # 或 release:minor / release:major

# 只想本地检查包内容，不发布：
npm pack
```

发布前确认：

- `npm whoami --registry=https://registry.npmjs.org` 已登录
- `npm view create-vk-unicloud-x version --registry=https://registry.npmjs.org` 返回 404 或低于新版本号
- 工作区干净（有未提交改动时 `npm version` 会拒绝执行）
- `template.tar.gz` 由 `prepack` 自动重建，不包含 `.agents/cli/`、`node_modules/`、`.git/`

> 单独改版本号不发布：`npm version patch --no-git-tag-version`
> 不改版本号重发（很少用）：`npm publish`


## 设计边界

- CLI 只做复制和路径改写，不执行 `npm install`、不部署云函数、不写生产数据库。
- 模板里的 `manifest.json` 会把 `appid` 清空，交给 HBuilderX 生成。
- 模板里的 `AGENTS.md` / `CLAUDE.md` 会按新项目绝对路径重写，不携带原作者机器路径。
