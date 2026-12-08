---
name: uni-docs
description: 查 DCloud 官方文档（uni-app、uni-app x、uniCloud、HBuilderV、HBuilderX）、vk-unicloud 和 uvx-ui 组件库文档时使用。先同步官方仓库镜像，再按产品线路由检索原文，交叉核对项目版本与实际代码，最后带 commit 和行号引用。适用于 API 用法、平台差异、云函数/定时任务/数据库、HBuilderX CLI、vk admin、uvx-ui 组件等问题。
---

# uni-docs：官方文档检索与核对

## 这个 skill 解决什么问题

模型记忆里的 uni-app / uniCloud 版本、限制、API 经常过期。本 skill 不靠“我记得”，而是：

1. 先判断问题属于哪条产品线、哪个版本；
2. 把官方文档仓库拉到本地镜像（可离线、可复现）；
3. 用脚本检索原文，读命中位置附近的上下文；
4. 回到当前项目核对版本和实际配置；
5. 回答时给出**文档路径 + 行号 + 镜像 commit/日期**。

> 文档回答“平台支持什么”，项目代码回答“这个项目实际配了什么”。两者冲突时，先指出冲突，再分别引用，不要混成一句结论。

## 快速开始

```bash
# 在项目根目录
S=.agents/skills/uni-docs/scripts/uni_docs.py

# 1) 看有哪些产品线、本地是否已同步
python3 "$S" sources
python3 "$S" status

# 2) 同步远端，并把最新 Markdown 写回项目内快照
#    （模板内 .agents/docs 平时只读，refresh 是唯一维护入口）
UNI_DOCS_CACHE="$HOME/.cache/uni-docs" python3 "$S" refresh all

# 3) 检索（关键词用空格分隔，不要整句）
python3 "$S" search uni-app-x "页面生命周期 onLoad" --limit 5
python3 "$S" search unicloud "云函数 超时" --limit 5
python3 "$S" search vk-unicloud "角色权限" --scope admin --limit 5

# 4) 读原文（路径来自 search 输出）
python3 "$S" read unicloud cf-functions.md --lines 1337:1350

# 5) 查远端是否有更新
python3 "$S" verify
```

模板自带 `.agents/docs/` 快照时，脚本优先用它（只读、可离线）；没有快照才退回 `~/.cache/uni-docs`。更新快照时先把 `UNI_DOCS_CACHE` 指到用户缓存，再把 Markdown 覆盖回 `.agents/docs/`。没有网络时：

```bash
python3 "$S" search unicloud "定时任务" --refresh offline
```

## 怎么判断文档是不是最新

项目内 `.agents/docs/` 是**某一天的快照**，不是实时文档。三层证据：

1. `meta.json` / `status`：记录快照对应的 commit、提交日期、commit 标题、文件数。先看日期是否覆盖你关心的版本。
2. `verify`：用 `git ls-remote` 对比**远端当前 HEAD**，项目内快照也会比较，不再跳过；输出 `current` 或 `STALE`。
3. `verify --strict`：有 `STALE` 时退出码 1，可放进 CI/发布前检查。

版本敏感的问题（API 是否存在、参数是否变更、平台限制）先跑 `verify`。发现 `STALE` 就更新：

```bash
UNI_DOCS_CACHE="$HOME/.cache/uni-docs" python3 "$S" refresh all
python3 "$S" verify --strict
```

`refresh` 只把缓存里的 Markdown 覆盖回 `.agents/docs/`，并同步 `meta.json`；不会把 `.git`、图片或静态资源带进来。

## 产品线路由

| 问题 | 产品线 | 官方站点 | 镜像仓库 |
|---|---|---|---|
| uni-app（Vue 版）API、组件、页面、生命周期 | `uni-app` | https://uniapp.dcloud.net.cn/ | https://github.com/dcloudio/unidocs-zh |
| uni-app x / uvue / UTS / 原生渲染 | `uni-app-x` | https://doc.dcloud.net.cn/uni-app-x/ | https://gitcode.com/dcloud/unidocs-uni-app-x-zh |
| uniCloud 云函数、云对象、数据库、存储、定时任务 | `unicloud` | https://doc.dcloud.net.cn/uniCloud/ | https://gitcode.com/dcloud/unidocs-unicloud-zh |
| HBuilderV（基于 VS Code、面向 uni-app x 蒸汽模式的新一代 IDE） | `hbuilderv` | https://doc.dcloud.net.cn/hbuilderv/ | https://gitcode.com/dcloud/unidocs-hbuilderv-zh |
| HBuilderX IDE、CLI、运行/发行、插件 | `hbuilderx` | https://hx.dcloud.net.cn/ | https://github.com/dcloudio/hbuilderx-extension-docs |
| vk-unicloud 客户端 / admin 框架 | `vk-unicloud` | https://vkdoc.fsq.pub/client/ | https://gitee.com/vk-uni/vk-unicloud-docs |
| uvx-ui 组件库（第三方） | `uvx-ui` | https://www.uvxui.cn/ | https://gitee.com/toothdy/uvx-ui-doc |

判断规则：

- 项目是 **uni-app x**（`.uvue`、`uvue` 编译、UTS）时，页面/组件/生命周期/类型优先查 `uni-app-x`，不要拿 `uni-app` 的 Vue 2 文档硬套。
- 项目是传统 uni-app（`.vue` + Vue 2/3）时查 `uni-app`。
- 云函数、云对象、数据库、`package.json` 云函数配置、定时任务、计费限制，一律查 `unicloud`。
- HBuilderX 的菜单、CLI、运行/发行、插件安装查 `hbuilderx`；HBuilderV 是另一个产品，别混。
- vk 的业务代码、目录结构、admin 菜单、角色权限查 `vk-unicloud`；优先 `--scope client` 或 `--scope admin` 缩小范围。
- vk 文档可能滞后于项目里的 `uni_modules/vk-unicloud` 源码；涉及“这个项目实际怎么用”时，以项目源码为准。

## 标准工作流

### A. API / 组件 / 生命周期

1. 从项目文件确认技术栈：`manifest.json`、`pages.json`、`package.json`、文件后缀（`.uvue` / `.vue`）。
2. 检索：
   ```bash
   python3 "$S" search uni-app-x "页面生命周期" --limit 8
   python3 "$S" search uni-app-x "onLoad onShow" --limit 8
   ```
3. 读命中行前后 30–80 行，确认：
   - 适用平台（App / Web / 小程序）；
   - 版本要求（“新增于 HBuilderX x.x.x”）；
   - 是否只适用于 Vue 2 / Vue 3 / uvue；
   - 是否有替代 API 或已知问题。
4. 回到项目确认实际版本和写法：
   ```bash
   grep -n '"vueVersion"\|"uni-app-x"\|"compilerVersion"' manifest.json
   grep -n '"@dcloudio/uni-app' package.json
   ```
5. 回答中引用：`uni-app-x/page.md:215 @ d9e991c7 (2026-12-08)`。

### B. 云函数 / 定时任务 / 配额

1. 先确认云厂商：项目 `uniCloud-alipay`、`uniCloud-aliyun` 或 `uniCloud-tcb` 目录名，以及 `manifest.json` 的云空间配置。
2. 查限制：
   ```bash
   python3 "$S" search unicloud "超时时间 支付宝云" --limit 5
   python3 "$S" search unicloud "单实例多并发" --limit 5
   python3 "$S" search unicloud "最大实例数" --limit 5
   ```
3. 读 `cf-functions.md` 的 `@timeout`、`@concurrency`、`@triggers` 段，以及 `price.md` 的 `@difference-restriction` 表。
4. 再读项目里的云函数 `package.json`，核对 `timeout`、`concurrency`、`memorySize`、`triggers`。
5. 结论要区分：
   - **平台上限**（文档）；
   - **项目配置**（package.json）；
   - **本次建议值**（为什么这样配）。
6. 不要把“本地运行无超时”当成线上行为；也不要把某个厂商的限制套到另一个厂商。

### C. HBuilderX / CLI / 运行发行

1. 先看本机版本：`/Applications/HBuilderX.app/Contents/MacOS/cli --version`。
2. 查对应版本文档：
   ```bash
   python3 "$S" search hbuilderx "cli 云函数" --limit 5
   python3 "$S" search hbuilderx "运行到浏览器" --limit 5
   ```
3. 区分 GUI 操作和 CLI 子命令；CLI 以 `cli --help` / `cli <topic> --help` 的实际输出为准。
4. 需要登录态、GUI 或本机路径的操作，先说明前置条件，不要假设 CI 能跑。

### D. vk-unicloud 业务框架

1. 先判断是客户端还是 admin：
   ```bash
   python3 "$S" search vk-unicloud "角色权限" --scope admin --limit 5
   python3 "$S" search vk-unicloud "数据库" --scope client --limit 5
   ```
2. 读对应 `client/` 或 `admin/` 下的原文。
3. 再看项目里的 `uni_modules/vk-unicloud`、`uniCloud-alipay/cloudfunctions/router`、`pages.json` 实际配置。
4. vk 文档没有写到的，明确说“文档未覆盖”，不要用通用 uniCloud 文档替它下结论。

### E. uvx-ui 组件库（第三方）

1. 先读 `.agents/docs/uvx-ui/AUDIT.md`，确认文档/代码版本差和已知缺口。
2. 文档只做概念入口：
   ```bash
   python3 "$S" search uvx-ui "button" --limit 5
   python3 "$S" read uvx-ui components/button.md --lines 1:80
   ```
3. 具体 Props/事件/默认值回到项目内代码：
   ```bash
   grep -n "@property" uni_modules/uvx-ui/components/uvx-<name>/uvx-<name>.uvue
   sed -n '1,160p' uni_modules/uvx-ui/components/uvx-<name>/types/index.uts
   ```
4. 页面根节点必须能拿到主题作用域：优先用 `<uvx-page>` 包裹；只引 `index.scss` 而不用 `uvx-page` 时，`--uvx-*` 变量可能不存在，按钮/文字会异常。
5. 平台结论必须按目标平台实测：1.0.2 不支持支付宝小程序；1.0.3 才补适配，但 package 平台矩阵仍标 alipay `-`。
6. 宽屏不是它的能力：`dcloudext.widescreen: "x"`。桌面端要么加应用壳和响应式分栏，要么另做布局，不要直接把移动端页面拉宽。

## 检索技巧

- 关键词用 2–4 个短词，不要整句；先宽后窄。
- 中文文档里同一概念可能有多种写法：`定时任务` / `定时器` / `triggers`；`超时` / `timeout`；`单实例多并发` / `concurrency`。
- 找不到时：
  1. 换同义词；
  2. 加 `--path cf-functions.md` 限定文件；
  3. 用 `--no-fuzzy` 关闭模糊回退，看精确命中；
  4. 直接 `read` 目录页/索引页，再顺着链接找。
- `search` 默认只返回每个文件最高分的 1 行，读原文时一定要看上下文，避免断章取义。
- 需要引用多段时，分别 `read` 并记录行号。

## 版本与新鲜度

- 每次正式回答前，至少确认一次镜像状态：
  ```bash
  python3 "$S" status
  python3 "$S" verify
  ```
- `sync` 使用浅克隆（`--depth 1`），只保留最新提交；历史版本请到官方仓库按 tag/commit 查。
- 回答中写清楚镜像 commit 和提交日期；如果距今天超过 7 天，先 `sync` 再答。
- 文档更新不代表项目已升级：项目版本以 `manifest.json` / `package.json` / `uni_modules` 为准。
- 涉及“最新版本”“当前限制”“刚改的 API”时，不要只凭模型记忆；必须落到镜像原文。

## 常见坑

| 坑 | 正确做法 |
|---|---|
| 把 uni-app 的 Vue 2 文档套到 uni-app x | 先看文件后缀和 `manifest.json`，uni-app x 查 `uni-app-x` |
| 把 HBuilderV 当成 HBuilderX | HBuilderV 是基于 VS Code、面向 uni-app x 的新一代 IDE；HBuilderX 查 `hbuilderx` |
| 把本地云函数“没有超时”当成线上限制 | 线上按厂商限制；本地默认 10 秒，可在 HBuilderX 设置里改 |
| 定时任务 cron 少写第七位 | 支付宝云/阿里云不支持“年”位，但 `package.json` 仍要写 `*` 占位 |
| 开了单实例多并发却用全局变量存请求态 | 并发下全局变量会串；uni-id 用 `createInstance({ context })` |
| 以为并发度越大越好 | 官方建议一般不要设太大；数据库性能差、内存 OOM、排队超时都可能发生 |
| 把 vk 文档当源码 | vk 文档可能滞后；以 `uni_modules/vk-unicloud` 为准 |
| 未登录调用云对象直接跳登录 | vk 云对象默认按 `kh` 权限要求登录；需要免登录的接口用 `pub_` 前缀（如 `pub_submit`），并在 `app.config.js` 配置免登录页面；两层都要核对 |
| 本地运行报 `not found collection` | 云数据库还没有这张表；在 `uniCloud-alipay/database/` 补 `<table>.schema.json` 和 `.index.json`，用 HBuilderX CLI `--upload db --name <table>.schema.json` 建表后再跑 |
| `router.param.json` 报 `Expected ... at line 19` | 该文件必须是合法 JSON；`$url` 是键，不能只在注释里写；改完先 `python3 -m json.tool` 校验 |
| 直接引用搜索结果的一行 | 必须 `read` 上下文，确认适用平台和版本 |

## 回答格式

给出结论时，至少包含：

```text
结论：……
依据：<产品线>/<路径>:<行号> @ <commit> (<日期>)
项目核对：<文件>:<行号> 当前配置是……
差异/风险：……
```

如果文档没有覆盖，明确写“官方文档未找到”，并说明下一步查哪里（源码、控制台、工单），不要编造。

## 脚本说明

`scripts/uni_docs.py` 只依赖 Python 3 标准库和 git：

| 子命令 | 作用 |
|---|---|
| `sources` | 列出产品线、官方入口、仓库、本地状态 |
| `sync <id...|all>` | 克隆/更新用户缓存里的浅镜像 |
| `refresh <id...|all>` | 把缓存里的最新 Markdown 覆盖回 `.agents/docs/`，同步 `meta.json` |
| `status` | 查看本地 commit、提交日期、文件数、同步时间 |
| `search <id|all> <关键词>` | 检索 Markdown，返回路径、行号、标题、片段、commit |
| `read <id> <路径> [--lines a:b] [--all]` | 读原文并带行号 |
| `verify [--strict]` | 对比本地与远端 HEAD；`--strict` 有更新时退出码 1 |
| `path` | 打印缓存目录 |

`search` 选项：`--limit`、`--scope client|admin`（vk）、`--path`、`--json`、`--refresh auto|always|offline`、`--max-age`、`--no-fuzzy`。

### 云函数开发脚本

项目根目录的 `.agents/tools/cloud/` 把本地开发流程固化成命令，详细边界见 `.agents/tools/cloud/README.md`：

| 脚本 | 作用 |
|---|---|
| `new.sh <service> [table]` | 生成 service、dao、schema、index、演示页面；打印 `dao/config.js` 与 `pages.json` 片段（不自动改全局配置） |
| `db.sh <table>` | 校验并上传 schema；索引需在控制台确认 |
| `run.sh <service.action> [data-json]` | 加锁、临时改写并恢复 `router.param.json`，本地运行并检查 `code:0` |
| `check-cloud.sh` | 全量语法、参数、方法、schema/index、调试残留门禁 |

```bash
./.agents/tools/cloud/new.sh client/article vk-article
# 手动把打印的 dao/config.js 表名、pages.json 片段加入对应位置
./.agents/tools/cloud/db.sh vk-article
./.agents/tools/cloud/run.sh client/article.pub_list '{"pageIndex":1,"pageSize":10}'
./.agents/tools/cloud/check-cloud.sh
```

## 常见开发场景

先检索官方文档，再按项目现有写法落地；下面是本项目的检查清单。

### 新建页面

1. 在 `pages/<业务>/<页面>.uvue` 建文件，Vue 3 `<script setup>`，语言用 JS（本项目未启 TS）。
2. 在 `pages.json` 的 `pages` 或 `subPackages` 注册，补 `navigationBarTitleText`；需要登录的页面同步 `app.config.js` 的 `checkTokenPages`。
3. 接口用 `vk.callFunction({ url: 'client/<service>.<action>', data, loading, success, fail })`，不要直接 `uni.request` 绕过 vk。
4. 页面生命周期用 `onLoad` 取参、`onShow` 刷新、`onUnload` 清理定时器/请求标记；异步回调里先判断页面是否已卸载。
5. 至少覆盖 loading、空态、错误态、重复提交；样式用普通 CSS，适配安全区。

### 新建云函数 / 接口

1. 本项目是**单 `router` 云函数**，不要新建独立云函数；在 `uniCloud-alipay/cloudfunctions/router/service/client/<service>.js` 加 `cloudObject`。可先用 `./.agents/tools/cloud/new.sh client/<service> <table>` 生成 service/dao/schema/index/页面骨架。
2. 用 `_before` 做参数校验/权限，`_after` 做返回结构统一；需要数据库时在 `dao/modules/<service>Dao.js` 继承 `BaseDao`，并在 `dao/config.js` 登记表名。
3. 客户端 URL 与服务端方法名一致：`client/<service>.<action>`；需要免登录时方法名用 `pub_` 前缀（如 `pub_submit`/`pub_list`），同时检查 `app.config.js` 的 `checkTokenPages`；分页参数限制上限，返回字段用白名单。
4. 改完先 `./.agents/tools/cloud/check-cloud.sh`（内含 `node --check`），再用 HBuilderX CLI 编译；云函数配置（`timeout`/`concurrency`/`triggers`）按厂商上限核对，不照搬本地默认值。
5. 新表先在 `uniCloud-alipay/database/` 写 `<table>.schema.json`（权限至少收紧到云函数专用）和 `.index.json`，再上传：`./.agents/tools/cloud/db.sh <table>`；否则运行时报 `not found collection`。CLI 5.38 只上传 schema，索引要在控制台确认。
6. 本地联调用 `./.agents/tools/cloud/run.sh <service>.<action> '<json>'`：脚本会临时改写并自动恢复 `router.param.json`，检查 `code:0`；成功/失败都要看返回体，不要只看退出码。

### 新建页面组件

1. 放 `pages/<业务>/components/<组件>.uvue`；`defineProps` 声明 `modelValue`、`max`、`readonly`、`disabled` 等，`defineEmits` 声明 `update:modelValue`。
2. 组件不直接调接口、不读页面级状态；受控值只通过 props 进、事件出。
3. 在页面用 `<star-rating v-model="rating" />` 验证双向绑定；补禁用/只读/边界值（0、max、超 max）。
4. 组件样式加 `scoped` 或明确 class 前缀，避免污染页面。

### 新建定时任务

1. 在 `uniCloud-alipay/cloudfunctions/router/package.json` 的 `cloudfunction-config.triggers` 增加 `type: "timer"`。
2. cron 用 7 段（秒 分 时 日 月 周 年），支付宝云/阿里云不支持“年”位时最后一位仍写 `*`；例如每分钟：`0 * * * * * *`。
3. 任务逻辑放 `service/client/*.js` 或独立 `service/timer/*.js`，保证幂等；本地调试用 `uniCloud` 本地运行，不要假设线上定时器已触发。

## 场景验收

`evals/` 下有三类可复现任务，改脚本或文档路由后先跑：

| 场景 | 文件 | 验证点 |
|---|---|---|
| 新建页面 | `evals/scenarios/01-page.md` | `.uvue` + `script setup`、`vk.callFunction`、loading/错误/空态、生命周期清理 |
| 新建云函数 | `evals/scenarios/02-cloud-function.md` | 单 `router` + `service/client` + `dao/modules`、参数校验、分页、字段白名单 |
| 新建组件 | `evals/scenarios/03-component.md` | `defineProps`/`defineEmits`、`v-model`、class/style、演示页 |

```bash
# 云函数静态门禁（也可单独跑）
./.agents/tools/cloud/check-cloud.sh

# 合并各场景的 pages.fragment.json，再做静态检查和 HBuilderX 编译
bash .agents/evals/scripts/run.sh
```

每个场景的 `REPORT.md` 必须写出：调用过的 `uni_docs.py` 命令、至少 2 条 `路径:行号 @ commit (日期)` 引用、项目版本核对、实际验证命令与未验证项。编译通过不等于交互通过；需要浏览器/真机的部分要单独标注。

## 维护

- 新增产品线：改 `sources.json` 的 `products`，补 `repo`、`branch`、`docs_root`、`raw_base`、`authority`、`use_for`、`not_for`，再跑 `sync` 验证。
- 仓库迁移：优先保留官方仓库；镜像只作为备用，不要用停更的镜像覆盖官方源。
- 脚本行为变更后，至少验证：`sources`、`sync <id>`、`search`（含 `--scope`）、`read`、`verify`。
