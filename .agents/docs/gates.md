# 门禁设计与评估

门禁只解决两类问题：**已经踩过的坑不再复发**，以及**同一类错误在提交前被静态或运行态自动发现**。每一条规则都要能回答：防的是什么错误、在哪个阶段拦、失败时怎么修、有没有反例验证。

## 唯一入口与分层

| 角色 | 文件 | 说明 |
| --- | --- | --- |
| 唯一清单 | `.agents/gates/manifest.mjs` | 门禁 id、脚本、平台标签、全量/增量、触发 glob、描述、反例；平台矩阵与运行态视口也在这里 |
| 统一调度 | `.agents/gates/runner.mjs` | 读取 git 改动/暂存区，按清单挑门禁并执行，汇总通过/跳过/失败 |
| 健康检查 | `.agents/gates/validate.mjs` | 清单合法性、`check-*.sh` 是否登记、入口是否收口、pre-commit 是否启用、平台矩阵/视口、脚本语法 |
| 薄包装 | `.agents/evals/scripts/check.sh` | 等价 `runner.mjs --stage=full` |
| 薄包装 | `.agents/tools/project/check-changed.sh` | 等价 `runner.mjs --stage=changed`，pre-commit 自动调用 |

不再在 `check.sh` 或 `check-changed.sh` 里手写门禁列表；新增/调整门禁只改清单和对应脚本。`check-gates.sh` 会拦住“写了脚本没登记”“入口又手写清单”“hook 没启用”等漂移。

| 时机 | 入口 | 作用 |
| --- | --- | --- |
| 每次 `git commit` | `.agents/hooks/pre-commit` → `check-changed.sh --staged` | 核心静态门禁与 `check-gates` 始终跑，其余按改动触发；预览在运行时才跑浏览器冒烟 |
| 手动增量 | `npm run test:changed` | 相对 `HEAD` 的工作区/未跟踪改动触发门禁，可加 `--dry-run` / `--platform=web,app,mp,desktop` |
| 手动/CI 全量 | `npm test` | 全部适用门禁，收尾和大改后跑 |
| 运行态 | `npm run test:browser` | 复用已运行预览，自动跑 375 / 768 / 1440 视口与控制台告警检查 |
| 真机/云函数验收 | `bash .agents/evals/scripts/run.sh` | 发版前/改云函数后；静态门禁不能替代 |

## 平台矩阵

平台差异和布局断点是两件事：**布局只按窗口宽度断点、不按平台写多套**；平台标签只决定某项检查是否适用。

| 平台 | 自动验收 | 人工验收 |
| --- | --- | --- |
| Web / PC（`web`） | `browser_smoke.py`：375x812 手机、768x1024 平板、1440x900 桌面；控制台 warning/error 判失败 | 无 |
| App（`app`） | 提交门禁里的跨端静态规则（布局/平台 API/页面/代码引用等） | 真机/模拟器交互 |
| 小程序（`mp`） | `check-mp.sh` 编译，需显式 `--mp` / `--platform=mp` 才跑 | 开发者工具与真机交互 |
| 桌面端（`desktop`） | `check-electron.sh` 检查入口/安全基线/打包配置与本地静态服务器行为 | 窗口与安装包用 `npm run electron:smoke` / `electron:pack` 验收 |

平板 768 宽度落在 `medium` 档：不进入桌面分栏/三栏，也不应出现横向溢出或回退到手机专属入口。`check-gates.sh` 会检查 `manifest` 声明的每个 Web 视口都在 `browser_smoke.py` 中有对应断言。

## 覆盖矩阵

| 门禁 id | 脚本 | 阶段 / 触发 | 平台 | 防的错误 | 反例验证 |
| --- | --- | --- | --- | --- | --- |
| `web` | `check-web.sh` | 始终 | web | 手改 `pages.json`、`:deep`、`window` 裸用、Fragment 组件透传 `slug`/`embed` 触发 Vue warn | 多根节点且缺 `inheritAttrs: false` 应 FAIL |
| `layout` | `check-layout.sh` | 始终 | all | 按平台写布局、多列写在 compact 下、滚动容器裁切 | 基础样式写多列或直接读 `windowWidth` 应 FAIL |
| `platform` | `check-platform.sh` | 始终 | all | 调用了某端不存在的 API | 裸用仅 Web API 应 FAIL |
| `pages` | `check-pages.sh` | 始终 | all | 新页面没入口、跳转目标不存在、动态路由参数没声明 | 未注册页面/坏路径应 FAIL |
| `deps` | `check-deps.sh` | 始终 | all | 未声明依赖、擅自引入包 | 新增未登记依赖应 FAIL |
| `secrets` | `check-secrets.sh` | 始终 | all | 密钥/Token 进源码 | 写入测试密钥应 FAIL |
| `code` | `check-code.sh` | 始终 | all | 模板绑定不存在的处理函数、`@/` 或相对 import 写错 | 删除事件函数/改坏 import 应 FAIL |
| `gates` | `check-gates.sh` | 始终 | all | 门禁没登记、入口手写清单、hook 未启用、脚本语法坏、视口矩阵漂移 | 加未登记 `check-*.sh` 或删 768 断言应 FAIL |
| `deploy` | `check-deploy.mjs` | 始终 | all | 部署 mode/hosting/域名配置不一致 | 改成不支持的部署模式应 FAIL |
| `electron` | `check-electron.sh` | 改 `electron/**`、`package.json` | desktop | 入口/安全基线/打包配置漂移、静态服务器行为异常 | 把 `nodeIntegration` 改成 `true` 应 FAIL |
| `docs` | `check-docs.sh` | 改 `docs/**`、`locale/**` 等 | all | 只改 Markdown 不更新生成数据、漏翻 locale key | 改 docs 源不生成数据应 FAIL |
| `design` | `check-design.sh` | 改页面/样式文件 | all | 页面写死色值、不用语义 token | 页面写死 `#333` / `12px` 应 FAIL |
| `cloud` | `check-cloud.sh` | 改云函数/DAO/配置 | all | 云函数结构、权限、写法错误 | 改坏云函数 service/DAO 应 FAIL |
| `cli` | `check-cli.sh` | 改 CLI/模板/脚手架 | all | 模板复制缺文件导致新项目门禁失败 | 破坏模板复制应 FAIL |
| `mp` | `check-mp.sh` | 手动 `--mp` / `--platform=mp` | mp | 小程序条件编译代码编译失败 | 改坏小程序分支应 FAIL |
| `browser-smoke` | `browser_smoke.py` | 改页面/组件/公共代码且预览运行中 | web | 控制台 Vue warn/error、未捕获异常、横向溢出、交互回退 | 注入 `console.warn` 或破坏组件应 FAIL |
| `repo` | `check-repo.sh` | 仅全量 | all | 仓库场景、主题系统、Web 导航、演示清单、交接、预览等契约缺失 | 删除主题初始化或交接文档应 FAIL |

## 评估标准

- **能拦住**：每条新规则至少有一个反例，且负向测试实际返回非 0；修复后返回 0。
- **能定位**：失败输出必须给文件、行号和修法提示，不能只说“检查失败”。
- **不误伤**：已有合法代码全量通过；允许的例外要写进规则或 `.gateignore`，不能靠注释文字绕过。
- **不会被绕开**：通过 `core.hooksPath` 自动触发，不依赖人记得跑命令；`check-gates.sh` 失败 `npm test` 也失败。
- **单一事实源**：新增、改名、改触发、改平台都在 `manifest.mjs` 一处完成；脚本只负责规则本身。
- **便宜**：静态门禁秒级；需要真实运行的问题交给 `browser_smoke` / `run.sh`，预览未运行时直接跳过而不是私自启动。

## 常用命令

```bash
npm test                                  # 全部门禁
npm run test:changed -- --dry-run         # 只看改动会触发哪些门禁
npm run test:changed -- --platform=web    # 只看 Web 相关
npm run test:changed -- --platform=mp --mp # 额外跑小程序编译
npm run gates:check                       # 门禁健康自检
npm run gates:list                        # 打印平台矩阵与门禁清单
```

## 什么时候加新门禁

1. 线上/开发中出现了可静态或自动发现的问题；
2. 同类问题已有两次以上人工发现记录；
3. 检查结果可稳定复现、失败原因明确；
4. 同步更新：规则脚本、`.agents/gates/manifest.mjs`、本矩阵，并用反例验证；文档中的清单说明可重新生成/核对，不需要在两个入口脚本里各改一次。
