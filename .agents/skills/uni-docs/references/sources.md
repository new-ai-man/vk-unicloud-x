# 官方文档源清单

快照时间：2026-12-08（Asia/Shanghai）
本地缓存：`~/.cache/uni-docs`（`UNI_DOCS_CACHE` 可改）

## 产品线

| id | 产品 | 官方站点 | 仓库 | 分支 | 文档根 | 权威性 |
|---|---|---|---|---|---|---|
| `uni-app` | uni-app（Vue 版） | https://uniapp.dcloud.net.cn/ | https://github.com/dcloudio/unidocs-zh | `master` | `docs/` | DCloud 官方 GitHub 镜像，当前 |
| `uni-app-x` | uni-app x | https://doc.dcloud.net.cn/uni-app-x/ | https://gitcode.com/dcloud/unidocs-uni-app-x-zh | `master` | `docs/` | DCloud 官方 GitCode 源，当前 |
| `unicloud` | uniCloud | https://doc.dcloud.net.cn/uniCloud/ | https://gitcode.com/dcloud/unidocs-unicloud-zh | `master` | `docs/` | DCloud 官方 GitCode 源，当前 |
| `hbuilderv` | HBuilderV | https://doc.dcloud.net.cn/hbuilderv/ | https://gitcode.com/dcloud/unidocs-hbuilderv-zh | `master` | `docs/` | DCloud 官方 GitCode 源，当前 |
| `hbuilderx` | HBuilderX | https://hx.dcloud.net.cn/ | https://github.com/dcloudio/hbuilderx-extension-docs | `master` | `zh-cn/` | DCloud 官方 GitHub 源，当前 |
| `vk-unicloud` | vk-unicloud（client + admin） | https://vkdoc.fsq.pub/client/ | https://gitee.com/vk-uni/vk-unicloud-docs | `master` | `docs/` | vk 官方 Gitee 源；可能滞后于源码 |
| `uvx-ui` | uvx-ui（uni-app x 组件库） | https://www.uvxui.cn/ | https://gitee.com/toothdy/uvx-ui-doc | `master` | `docs/` | 第三方（toothdy，MIT）；文档停在 1.0.0 前后，先读 `AUDIT.md` |

## 快照 commit

| id | commit | 提交日期 | 文件数 | 提交说明 |
|---|---|---|---|---|
| `uni-app` | `89e9672a5e99828cfc412ffa1b27469377619ada` | 2026-12-07 | 521 | docs(ios): 修正模拟器架构说明 |
| `uni-app-x` | `d9e991c7...`（以 `status` 为准） | 2026-12-08 | 603 | docs(css): 补充 App 媒体查询能力说明 #34568 |
| `unicloud` | `2d38211b...`（以 `status` 为准） | 2026-12-01 | 178 | docs: 补充 uni-pay-x 微信虚拟支付文档 |
| `hbuilderv` | `d26af665...`（以 `status` 为准） | 2026-12-08 | 51 | docs: 常见问题补充 Windows 11 智能应用控制导致无法安装的说明 |
| `hbuilderx` | `092e49a6...`（以 `status` 为准） | 2026-12-02 | 235 | Update Linux download URL for v5.38 正式版 release |
| `vk-unicloud` | `232af930...`（以 `status` 为准） | 2026-12-08 | 199 | docs: 补充内置数据库迁移到扩展数据库的说明 |
| `uvx-ui` | `431981c9...`（以 `status` 为准） | 2026-10-08 | 86 | docs: 更新 changelog 文档的版本信息和内容 |

> 完整 hash 以 `python3 scripts/uni_docs.py status` 为准；上表后五条为便于阅读做了截断。

## 为什么这样选源

- **uni-app**：站点编辑入口指向 GitCode `dcloud/unidocs-zh`，但 GitCode raw 对 `docs/` 返回 403；GitHub 镜像 `dcloudio/unidocs-zh` 与站点同 commit，raw 可用，所以脚本默认用 GitHub。
- **uni-app x**：GitCode `dcloud/unidocs-uni-app-x-zh` 是当前官方源（2026-12-08）；GitHub 上 `dcloudio/unidocs-uni-app-x-zh` 已停在 2026-07，不能用。GitHub 的 `dcloudio/uni-app` 仓库 `uni-app-x` 分支与 GitCode `docs/` 内容一致，可作为备用。
- **uniCloud**：GitCode `dcloud/unidocs-unicloud-zh` 当前（2026-12-01）；GitHub 镜像 `dcloudio/unidocs-unicloud-zh` 停在 2026-01，不能用。
- **HBuilderV**：从站点 `edit` 链接反查到 GitCode `dcloud/unidocs-hbuilderv-zh`（2026-12-08）；README raw 可用，部分页面/`_sidebar.md` 返回 403，clone 可用。
- **HBuilderX**：GitHub `dcloudio/hbuilderx-extension-docs` 是当前源（2026-12-02）；中文文档根为 `zh-cn/`，仓库 `AGENTS.md` 说明 `zh-cn` 是源、`en`/`zh-hant` 是翻译。
- **vk-unicloud**：Gitee `vk-uni/vk-unicloud-docs`（2026-12-08）；`docs/client` 与 `docs/admin` 在同一仓库，`--scope` 只是切换子目录。
- **uvx-ui**：Gitee `toothdy/uvx-ui-doc`（2026-10-08）；它是第三方 uv-ui 体系移植，文档仓库和代码仓库分离。文档明显滞后（代码已到 1.0.3），安装依赖、组件数量、平台支持必须回项目源码核对；审计见 `.agents/docs/uvx-ui/AUDIT.md`。

## 源的使用边界

- 官方文档回答“平台支持什么、限制是多少、API 怎么用”。
- 项目代码回答“这个项目实际是什么版本、实际怎么配”。
- vk 文档可能落后于 `uni_modules/vk-unicloud`；涉及项目实际行为时，以项目源码为准。
- 文档里的“最新版”不等于项目版本；项目版本看 `manifest.json`、`package.json`、`uni_modules`。
- 计费/配额表随厂商调整，引用时带文档 commit 和日期。

## 快速校验

```bash
S=.agents/skills/uni-docs/scripts/uni_docs.py
python3 "$S" sources
UNI_DOCS_CACHE="$HOME/.cache/uni-docs" python3 "$S" sync all
python3 "$S" status
python3 "$S" verify --strict

python3 "$S" search uni-app-x "页面生命周期 onLoad" --limit 3
python3 "$S" search unicloud "云函数 超时" --limit 3
python3 "$S" search unicloud "定时任务" --limit 3
python3 "$S" search vk-unicloud "角色权限" --scope admin --limit 3
python3 "$S" search hbuilderx "云函数 上传" --limit 2
```

预期：`status` 显示各产品线 commit 和文件数；`search` 返回 `产品线/路径:行号`、标题、片段、commit；`read` 能按行号输出原文；`verify` 全部 `current`。

## 维护

- 先改 `sources.json`，再跑 `sync <id>` 和 `verify`；需要更新模板快照时跑 `refresh <id>`。
- 快照的 commit 在 `meta.json`，`verify` 会拿它和远端 HEAD 比较；`verify --strict` 有更新时退出码 1。
- 仓库迁移时保留旧镜像作 `mirror`，但默认源必须是当前官方源。
- 新增文档根/scope 时同步更新 `SKILL.md` 的路由表。
- 每季度至少检查一次各仓库是否迁移；以官方站点页脚、`edit` 链接、仓库 `AGENTS.md` 为准。
