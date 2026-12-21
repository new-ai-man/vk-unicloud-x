---
status: active
updated: 2026-12-21T12:32:00+0800
branch: main
base_commit: 15c4e1e
next: "用户查看窗口效果；需要发布时替换 appId / 图标并跑 electron:pack / electron:dist"
---

# 交接说明

## 目标 / 非目标

给 vk-unicloud-x 模板加 Electron 桌面壳，打包 Web 构建产物。

非目标：不改 uni-app 页面与云函数，不在根目录安装 Electron 依赖，不改路由模式。

## 当前状态

- 更新时间：2026-12-21 12:32
- 分支：main
- 最近提交：15c4e1e
- 工作区：21 个改动（含新增 electron/ 与 check-electron.sh）
- 能否运行：Electron 已安装；`electron:smoke` PASS；`electron:start` 窗口正常加载；打包未验证

## 已完成

- 新增 `electron/`：`main.js`、`preload.js`、`server.js`、`package.json`、`electron-builder.yml`、`README.md`
- 本地静态服务器只监听 `127.0.0.1:57322`，开发模式加载 `http://localhost:57321`，支持 `--url/--dist/--port/--base/--smoke`
- 安全基线：contextIsolation + sandbox + 关闭 nodeIntegration，`window.open` 与站外导航拦截，preload 只读桥接
- 新增门禁 `.agents/tools/project/check-electron.sh`（含纯 Node 静态服务器行为测试），登记进 manifest（desktop 平台）与 validate/runner
- 根 `package.json` 新增 `electron:check/dev/start/smoke/pack/dist`；依赖白名单登记 electron 与 electron-builder
- 同步 README、AGENTS.md、`.agents/docs/gates.md`、CLI 模板打包/创建脚本与 CLI README

## 关键决策

- 独立 `electron/package.json` 与 `electron/node_modules`，根目录保持零依赖
- 不用 `file://`：本地 HTTP 保留 hash 路由与 localStorage 来源
- 固定端口 `57322`；本地云函数 / 本地调试不需要跨域白名单；冲突时提示换端口，不自动切换
- `--smoke` 不显示窗口、端口取 0、检查 `#app` 与页面文本，失败退出码 1

## 改动文件

```text
 M .agents/cli/README.md
 M .agents/cli/lib/create.js
 M .agents/cli/scripts/build-template.js
 M .agents/docs/gates.md
 M .agents/gates/manifest.mjs
 M .agents/gates/runner.mjs
 M .agents/gates/validate.mjs
 M .agents/tools/project/check-deps.sh
 M .agents/tools/project/check-web.sh
 M .agents/tools/project/create.sh
 M .agents/tools/project/deps-allowlist.txt
 M .gitignore
 M README.md
 M package.json
?? .agents/tools/project/check-electron.sh
?? electron/
```

## 验证结果

- `npm test`：PASS（14/14，含 electron 门禁）
- `npm --prefix electron install`：成功（electron v45.8.2，284 packages）
- `npm run electron:smoke`：PASS（`{"title":"首页","hasApp":true,"textLength":167}`）
- `npm run electron:start`：窗口正常加载（标题 `Album 相册 - vk-unicloud-x`，`127.0.0.1:57322` HTTP 200）
- `bash .agents/tools/project/check-electron.sh` / `npm run gates:check` / `handoff:check`：PASS
- `npm run test:cli`：Demo 通过；Clean 因 HEAD 既有问题失败（页面 token 路由 + vite.config 引用缺失 build-ssr.mjs，已在 HEAD 复现）
- 未验证：`electron:pack` / `electron:dist` 安装包

## 下一步（最多 3 条）

1. 用户查看当前 Electron 窗口效果
2. 需要发布时替换 `appId` 与 `electron/build/icon.png`，跑 `npm run electron:pack` / `npm run electron:dist`
3. 配置签名 / 公证（按发布平台需要）

## 坑 / 不要重试

- 不要用 `file://` 加载页面；本地云函数无需跨域白名单，也不要关闭 webSecurity
- `check-web.sh` 已跳过 `electron`，否则 executeJavaScript 里的 `document.` 会被误报
- CLI Clean 失败是 HEAD 既有问题，不在本次范围，不要顺手改

## 环境与恢复命令

- 预览/端口：Web 开发预览 `http://localhost:57321`；Electron 本地壳 `http://127.0.0.1:57322`
- 恢复命令：`npm run electron:check`、`npm run electron:dev`、`npm run electron:start`

## 相关链接

- `AGENTS.md`
- `electron/README.md`
- `.agents/tools/project/check-electron.sh`
