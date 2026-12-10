---
status: active
updated: 2026-12-10T14:05:00+0800
branch: main
base_commit: f7d36c2
next: "提交 A+B+C 全部改动并推送"
---

# 交接说明

## 目标 / 非目标

完成 A（目录分层）、B（三入口/差异化详情/预览图/代码面板）、C（manifest 单一源生成 catalog 与页面注册）三个阶段。

非目标：暂无；后续只剩内容扩充和视觉微调。

## 当前状态

- 更新时间：2026-12-10 10:48
- 分支：main
- 最近提交：f7d36c2 chore: 归档 stale 校准交接
- 工作区：A+B+C 改动尚未提交；`pages/index/index.uvue` 还混有上一任务的首页页脚移除
- 能否运行：静态、文档、浏览器、CLI、小程序编译全部 PASS

## 已完成

- A：`pages-template` 按 `components` / `blocks` / `templates` / `showcase` / `docs` 分层
- B：三个独立入口、差异化详情、84 张卡片预览图、模块/页面代码面板与复制
- 入口页移除「组件 / 模块 / 页面」类型标签栏，改由顶部导航切换三类
- 首页改为「uni-vk-x 模板项目」，用 4 张简洁卡片进入组件/模块/页面/文档
- 详情页面包屑固定在主内容顶部，使用 16px「返回组件/模块/页面」胶囊，点击返回对应汇总页，并与左侧「演示列表」垂直居中对齐
- 文档详情改为固定三栏（左目录 / 中正文 / 右大纲），去掉重复描述和桌面目录按钮，提升正文与标题字号；文档页加入免登录白名单
- 抽取共享三栏外壳 `pages-template/showcase/components/split-layout.uvue`（`#side/#main/#aside` 插槽、左栏拖拽、宽度持久化、H5 pointer + 非 H5 touch），组件详情与文档详情共用；文档左栏默认 240（可拖 200–360），组件左栏默认 220（180–420），右栏宽度由各自页面传入
- 移除文档汇总页 `pages-template/docs/index.uvue`：首页文档卡片、顶部「文档」、页脚「文档」直接进入三栏文档详情；未带 slug 时默认打开首篇指南。`config/showcase.manifest.json` 的 docs 分包已同步删除 index 路由
- 组件详情并入文档页：组件卡片统一跳 `/pages-template/docs/detail`；组件文档右侧显示实时预览（共享 `demo-preview.uvue`），指南文档仍显示大纲。移除 `pages-template/components/detail.uvue` 与路由，`demo-detail-page.uvue` 只服务模块/页面详情
- 文档大纲改为卡片式（参考 Velora）：右栏左侧留 14px 间距，卡片内边距 16px，标题加粗，目录项加大行距，三级标题缩进；不再使用整列左边框
- 左侧目录分类标题加粗提色，并用 `uvx-sticky` 实现滚动吸顶（吸顶位置 = 状态栏 + 61px 导航栏高度）；移动端抽屉里通过 `:sticky="false"` 关闭吸顶
- 移除文档详情、文档组件库、文档搜索和组件/模块/页面汇总页底部的 `site-footer`，并删除未再使用的 `components/site-footer`；这些容器补充了底部留白
- 文档底部改为参考稿的上一篇/下一篇卡片：左右等宽、带边框圆角，上一篇左对齐、下一篇右对齐，缺一篇时保留占位
- C：`config/showcase.manifest.json` 作为单一源
  - 生成 `common/demo/catalog.js`
  - 生成 `config/pages.demo.json` 的 subPackages
  - 校验所有页面文件与预览图存在
  - `npm test` 执行 `showcase:check`，防止清单与生成物漂移
- 组件清单从 78 个条目筛到 76 个可运行示例；`intro`（总览）和 `page`（无演示）只保留在文档中
- 清洁项目会删除演示资产、manifest、生成器和相关 npm 命令

## 关键决策

- components 仍以文档 `<h5-demo src>` 为路由来源，manifest 只补充规则和排除项，避免复制 76 条路由
- blocks/templates 的全部元数据、代码片段、预览开关放在 manifest
- 生成物 `common/demo/catalog.js` 与 `config/pages.demo.json` 标注“请勿手改”
- 生成器同时检查页面文件和预览图，缺一张就失败

## 改动文件

```text
config/showcase.manifest.json
.agents/tools/project/build-showcase.mjs
.agents/tools/project/capture-showcase.py
common/demo/catalog.js（生成物）
config/pages.demo.json（生成物）
pages.json
static/showcase/**（84 张 jpg）
pages-template/components/{index,detail}.uvue
pages-template/blocks/{index,detail}.uvue
pages-template/templates/{index,detail}.uvue
pages-template/showcase/components/{demo-index-page,demo-browser,demo-detail-page,demo-preview,split-layout}.uvue
components/web-header/web-header.uvue
locale/{zh-Hans,zh-Hant,en}.json
.agents/tools/project/{pages-mode.js,remove-demo.js,check-layout.sh,create.sh}
.agents/cli/lib/create.js
.agents/evals/scripts/{check.sh,browser_smoke.py}
app.config.js / package.json / README.md
```

## 验证结果

- `npm test`：PASS（含 manifest 生成物校验）
- `npm run test:docs`：PASS（163 个 key 三语对齐）
- `npm run test:browser`：PASS（三入口切换、封面加载、组件卡片直达文档页、组件文档右侧预览、文档三栏与左栏拖拽、1440/375）
- `npm run test:cli`：PASS（clean / demo）
- `npm run test:mp`：PASS
- `npm run showcase:check`：PASS（76 组件、4 模块、4 页面）
- `npm run showcase:previews`：PASS（84 张）

## 下一步（最多 3 条）

1. 提交 A+B+C 全部改动并推送；首页页脚移除单独提交
2. 后续改演示内容：只改 manifest，再跑 `showcase:build` + `pages:demo`
3. 需要新预览图时：启动 HBuilderX Web 预览后跑 `showcase:previews`

## 坑 / 不要重试

- 不要手改 `common/demo/catalog.js` 或 `config/pages.demo.json`，会被 `showcase:check` 拦下
- 改 manifest 后必须依次执行 `npm run showcase:build`、`npm run pages:demo`
- 新增条目必须准备 `static/showcase/<type>s/<slug>.jpg`，除非显式 `preview: false`
- `templates/index`、`templates/detail` 在 app 模式会被过滤；`templates/system/404` 保留
- `close-account` 受登录保护，保持占位封面
- 清洁项目会删除 manifest 和生成器，相关 npm 命令也会移除

## 环境与恢复命令

- 演示清单：`npm run showcase:build` / `npm run showcase:check`
- 预览图：`npm run showcase:previews`
- 页面注册：`npm run pages:demo` / `npm run pages:app`
- 全量静态：`npm test`
- 浏览器：`npm run test:browser`
- 交接：`npm run handoff:check` / `npm run handoff:stale`

## 相关链接

- `AGENTS.md`
- `.agents/handoff/TEMPLATE.md`
- `config/showcase.manifest.json`
- `.agents/tools/project/build-showcase.mjs`
- `.agents/tools/project/capture-showcase.py`
