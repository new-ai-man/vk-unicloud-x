---
status: active
updated: 2026-12-16T16:37:00+0800
branch: main
base_commit: dc5d523
next: "用户自测：浏览器验收 history 深链与文档预渲染页"
---

# 交接说明

## 目标 / 非目标

将 Web 路由切到 history，并在构建期预渲染公开文档、生成 history 路由回退；付费内容组件保持不动。

非目标：不改付费内容组件，不改文档内容与设计系统，不改小程序/App 行为。

## 当前状态

- 更新时间：2026-12-16 16:37
- 分支：main
- 最近提交：dc5d523 fix(ssr-probe): 收紧手机预览中的内容边距并隐藏滚动条
- 工作区：16 个已跟踪文件改动 + 2 个新 SSR 工具资源文件
- 能否运行：`npm test`、`npm run test:docs`、`npm run deploy:check` 通过；浏览器验收由用户自行执行

## 已完成

- `manifest.json` 的 `web.router.mode` 改为 `history`
- 新增 `.agents/tools/docs/build-ssr.mjs`：构建期生成 3 语文档索引与文档详情静态 HTML、首页首屏注入、sitemap/canonical/hreflang/JSON-LD，以及应用路由与 404 回退文件
- 新增 `static/ssr/docs.css`、`static/ssr/docs.js`，复制共享主题变量到预渲染页资源目录
- `vite.config.js`：构建后调用 `generateSsrSite`，开发态对 pages.json 中的历史路由回退到 `index.html`
- `common/seo/url.js` 与页面入口：H5 文档链接走预渲染真实路径，`appRouteUrl` 按路由模式输出地址；开发态历史深链由 Vite middleware 回退
- `build-seo.mjs`：文档 URL 改为预渲染真实路径，应用页继续按路由模式输出
- `check-deploy.mjs`：允许 history + `generateSsrSite`，保留支付宝云静态托管回退行为警告
- `App.uvue`：embed 参数在 history 模式下按 pathname + hash 判断 mail 页面
- `app.config.js`：补公开演示页 `/pages-template/templates/index`、`/pages-template/templates/detail`、`/pages/mail/*` 到免登录白名单，修复 history 直开/手机预览被 vk 重定向到登录页的问题
- 付费内容组件相关文件未改动

## 关键决策

- 采用构建期 SSG 而不是运行时 Node SSR：当前部署是静态托管，构建产物可直接部署且保留 SEO HTML
- 文档单独生成真实路径静态页，不混入付费内容查看组件，避免影响付费组件
- 应用 history 回退：开发态走 Vite middleware；生产态写回退文件并在部署检查中保留支付宝云兼容性警告
- 模板演示页被登录拦截的根因是 `app.config.js` 的 `checkTokenPages.mode: 2` 白名单漏项；补 index/detail 与 `/pages/mail/*`，不扩大到 account 页面
- 手机壳 iframe 之前回退到 hash URL（`/#/...`），history 模式下加载首页；现统一走 `appRouteUrl` 输出真实路径

## 改动文件

```text
 M .agents/evals/scripts/browser_smoke.py
 M .agents/tools/docs/build-seo.mjs
 M .agents/tools/project/check-deploy.mjs
 M App.uvue
 M app.config.js
 M components/web-header/web-header.uvue
 M manifest.json
 M package.json
 M pages-template/docs/detail.uvue
 M pages-template/docs/search.uvue
 M pages-template/showcase/components/demo-browser.uvue
 M pages-template/showcase/components/demo-detail-page.uvue
 M pages/index/index.uvue
 M vite.config.js
?? .agents/tools/docs/build-ssr.mjs
?? static/ssr/
```

## 验证结果

- `npm test`：PASS
- `npm run test:docs`：PASS（文档数据可重复生成，167 个多语言 key 对齐）
- `npm run deploy:check`：PASS（含支付宝云 history 回退提示 WARN）
- `node --check`：build-ssr / build-seo / check-deploy / vite.config.js 均 PASS
- 未验证：本轮修改后未重新运行完整浏览器验收；用户将自行测试。上次生产构建已生成 267 个 SSR 页面与 104 个路由回退文件

## 下一步（最多 3 条）

1. 重新构建 Web 产物并上传部署
2. 浏览器验收：`/pages-template/templates/index`、`templates/detail` 不再跳登录页
3. 验证文档直链 `/docs/<slug>/` 与多语言路径，以及刷新任意 history 深链

## 坑 / 不要重试

- 支付宝云静态托管不保留原路径深链回退；若上传后深链仍 302/404，需要改支持 fallback 的静态托管（Nginx / Cloudflare Pages 等）或接受 hash 应用路由
- 开发态 Vite 会把无扩展名 history 路径当源码模块，已由 historyFallback 中间件处理；`common/seo/url.js` 的 `appRouteUrl` 按 manifest 路由模式输出真实路径，不再强制 hash
- `pages-template/templates/index` 曾被 vk 首次路由检查重定向到登录页，不要误判为 SSR 生成失败；根源在 `app.config.js` 的 `checkTokenPages`
- 不要动付费内容组件；文档预渲染是独立生成链路

## 环境与恢复命令

- 预览/端口：`http://127.0.0.1:5173`（开发预览 PID 38421 运行中）
- 恢复命令：`npm run preview:status`；构建后运行 `npm run seo:build`、`npm run ssr:build`
- 产物目录：`unpackage/dist/build/web`

## 相关链接

- `AGENTS.md`
- `.agents/tools/docs/build-ssr.mjs`
- `vite.config.js`
- `common/seo/url.js`
