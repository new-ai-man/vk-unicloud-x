# 云函数本地开发脚本

这组脚本把 vk 单路由项目的“新建骨架 → 建表 → 本地真实运行 → 静态门禁”固化成命令，减少每次手写 `router.param.json`、漏建集合、漏跑检查。

依赖：`bash`、`python3`、`node`、HBuilderX CLI。默认零配置：`common.sh` 自动从当前项目根目录、`uniCloud-*` 目录、`cloudfunctions/*` 和本机 HBuilderX 安装位置推导项目名、云目录、provider、router 与 CLI。只有需要覆盖时才创建 `.agents/config.local.json`（可从 `config.example.json` 复制）。

## 新项目初始化

在模板根目录执行：

```bash
bash .agents/tools/project/create.sh ../my-app
```

它会复制模板、用新项目绝对路径重写 `AGENTS.md` 环境块、补齐 `CLAUDE.md`，然后跑云函数门禁。文档随模板位于 `.agents/docs/`，不再依赖 VK 插件或同级 `vk-unicloud-docs`。

如果只想重新初始化当前项目（不复制模板）：

```bash
./.agents/tools/cloud/init.sh
```

## 目录

```text
.agents/tools/cloud/
├── init.sh           # 当前项目一次性初始化（AGENTS/CLAUDE + 门禁）
├── new.sh            # 新建 service + schema + index + 业务页面
├── db.sh             # 校验并上传数据表 schema
├── run.sh            # 临时改写 router.param.json，本地运行后自动恢复
├── check-cloud.sh    # 云函数静态门禁
└── common.sh         # 零配置自动探测 + 可选 config.local.json 覆盖

.agents/tools/project/
└── create.sh         # 从模板复制并初始化新项目
```

新建模板在 `.agents/templates/cloud/`，与可执行脚本分开。

## 全流程

在项目根目录执行：

```bash
# 1) 新建业务骨架（service 路径 + 表名）
./.agents/tools/cloud/new.sh client/article vk-article

# 2) 手动确认三处全局配置
#    dao/config.js 的表名（脚本会打印片段）
#    pages.json 的 pages-template/showcase 分包
#    app.config.js 的 checkTokenPages（如果页面需要登录）
#    脚本故意不自动改全局配置，避免并发覆盖

# 3) 建表（真实云数据库）
./.agents/tools/cloud/db.sh vk-article

# 4) 本地运行（真实云数据库）
./.agents/tools/cloud/run.sh client/article.pub_list '{"pageIndex":1,"pageSize":10}'
./.agents/tools/cloud/run.sh client/article.pub_submit '{"content":"本地联调"}'

# 5) 云函数静态门禁
./.agents/tools/cloud/check-cloud.sh

# 6) 全量场景验收（含 HBuilderX 编译）
bash .agents/evals/scripts/run.sh
```

## 每个脚本做什么

| 脚本 | 行为 | 失败方式 |
|---|---|---|
| `new.sh` | 生成 `service/client/<name>.js`、`dao/modules/<key>Dao.js`、`database/<table>.schema.json`、`.index.json`、`pages/<name>/<name>.uvue`；打印 `dao/config.js` 与 `pages.json` 片段 | 文件已存在且未加 `--force`、service/table 名不合法时退出 2/1 |
| `db.sh` | 校验 schema/index JSON 与 `bsonType=object`，调用 HBuilderX CLI 上传 schema；已存在按幂等成功 | 缺文件、JSON 非法、CLI 失败、无成功标记时退出 1 |
| `run.sh` | 校验 URL/data/service 方法；加锁、备份并改写 `router.param.json`；CLI 运行；检查 `code:0`；trap 恢复参数 | URL/data 非法、方法不存在、CLI 非 0、输出含异常、没有 `code:0` 时退出 1 |
| `check-cloud.sh` | 全量 `node --check`（service + dao）、参数可解析、service 方法存在、schema/index 合法、client service 调试残留 | 任意检查失败时退出 1，并打印项名 |

## 环境变量

| 变量 | 默认 | 说明 |
|---|---|---|
| `HBUILDERX_CLI` | `/Applications/HBuilderX.app/Contents/MacOS/cli` | HBuilderX CLI 绝对路径 |
| `PRJ_NAME` | 当前目录名（`vk-unicloud-x`） | HBuilderX 项目名 |
| `PROVIDER` | `alipay` | 云厂商；本项目是支付宝云 |
| `FUNCTION_NAME` | `router` | 云函数名；vk 单路由项目固定为 `router` |

## 关键边界

1. **`run.sh` 会临时改写 `router.param.json`**：执行期间不要同时开第二个本地运行；脚本用 `.tmp/cloud-run.lock` 互斥，并在退出时恢复原文件。若进程被 `kill -9`，需手动删除锁目录并确认参数文件。
2. **`db.sh` 只上传 schema**：HBuilderX CLI 5.38 的 `--upload db --name <table>.schema.json` 没有独立的索引上传参数；`<table>.index.json` 会做 JSON 校验，但索引是否生效必须在 uniCloud 控制台或 HBuilderX GUI 确认。
3. **不自动部署**：这些脚本只做本地/建表/检查；上传云函数、切换生产环境、发布前端仍需单独确认。
4. **`new.sh` 不自动改 `dao/config.js` / `pages.json` / `app.config.js`**：这三个是全局配置，自动插入容易和并行任务冲突；脚本只打印需要粘贴的片段。
5. **`check-cloud.sh` 是静态门禁**：能证明语法、方法名、参数文件和 schema 合法，不能证明真实云数据库写入、权限和前端交互；这些由 `run.sh` 与 `evals/scripts/run.sh` 覆盖。

## 常见失败

| 现象 | 原因 | 处理 |
|---|---|---|
| `not found collection` | 云数据库没有对应集合 | 先 `./.agents/tools/cloud/db.sh <table>` |
| `Expected ... at line 19` | `router.param.json` 不是合法 JSON | `python3 -m json.tool "$CLOUD_DIR/cloudfunctions/router/router.param.json"`（把 `$CLOUD_DIR` 换成配置里的目录） |
| `service 中找不到方法` | `$url` 的方法名与 service 导出的 action 不一致 | 检查 `service/<path>.js` 的 action 名 |
| `另一个本地运行正在进行` | 上次异常退出留下锁 | 确认无 CLI 进程后 `rmdir .tmp/cloud-run.lock` |
| 页面被重定向到登录 | vk 云对象默认 `kh` 权限；`pub_` 方法才免登录 | 方法改 `pub_` 前缀，并检查 `app.config.js` 的 `checkTokenPages` |
| `db.sh` 上传成功但索引没生效 | CLI 只上传 schema | 到控制台确认索引，或走 HBuilderX GUI 上传 |
