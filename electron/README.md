# Electron 桌面壳

把本项目的 uni-app x Web 构建产物包成 macOS / Windows / Linux 桌面应用。桌面壳只负责窗口、本地静态服务和打包，不改页面代码；依赖只装在 `electron/` 下，根目录保持零运行时依赖。

## 快速开始

在项目根目录执行：

```bash
npm --prefix electron install   # 首次安装 Electron 与 electron-builder，仅写入 electron/node_modules
npm run electron:dev            # 开发：加载正在运行的 Web 预览 http://localhost:57321
npm run electron:start          # 预览：加载 unpackage/dist/build/web，经 http://127.0.0.1:57322 提供页面
npm run electron:smoke          # 冒烟：加载构建产物并检查页面根节点，失败返回非 0
npm run electron:pack           # 生成未打包目录，输出到 electron/release
npm run electron:dist           # 生成安装包（dmg/zip、nsis、AppImage）
```

`electron:dev` 需要先在 HBuilderX 中运行 Web 预览（默认端口 `57321`）；`electron:start`、`electron:smoke`、`electron:pack`、`electron:dist` 需要先发行 Web 到 `unpackage/dist/build/web`。

## 为什么用本地静态服务器

主进程不直接用 `file://` 打开 `index.html`，而是启动一个只监听 `127.0.0.1` 的本地 HTTP 服务再加载页面：

- 保留 `localStorage` / `sessionStorage` 的正常来源，`file://` 下部分浏览器 API 行为不一致；
- 保留 uni-app 的 hash 路由与相对资源路径；
- 让 `localStorage` 有正常的 HTTP 来源；
- 避免 `file://` 下的资源路径与 CORS 限制。

本地云函数 / 本地调试不需要额外配置跨域白名单；桌面壳只负责加载本地页面，不改页面请求逻辑。

## 启动参数

根目录脚本默认不带参数，也可以直接进入 `electron/` 传参：`npx electron . --url=http://localhost:57321`。

| 参数 | 环境变量 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `--url=<地址>` | `ELECTRON_START_URL` | 空 | 直接加载指定地址（开发预览用） |
| `--dist=<目录>` | `ELECTRON_DIST` | 开发态 `../unpackage/dist/build/web`；打包后 `resources/web` | 静态产物目录 |
| `--port=<端口>` | `ELECTRON_PORT` | `57322`；`--smoke` 时为 `0`（系统分配） | 本地静态服务器端口 |
| `--base=<前缀>` | `ELECTRON_BASE` | `/` | Web 产物的部署前缀，例如 `/docs/` |
| `--smoke` | — | 关闭 | 无窗口冒烟：加载完成、检查 `#app` 与页面文本，输出 `ELECTRON SMOKE: PASS {...}` 或 `FAIL`，超时 20 秒，退出码 0/1 |

端口被占用时会直接提示换端口，不会自动改端口。

## 打包

`electron-builder.yml` 的配置要点：

- `appId` 默认 `com.example.vk-unicloud-x`，发布前改成自己的反向域名；
- `productName` 默认 `vk-unicloud-x`；
- `files` 只包含 `main.js`、`preload.js`、`server.js`、`package.json`，开启 `asar`；
- `extraResources` 把 `../unpackage/dist/build/web` 复制到应用资源目录 `web/`，主进程打包后从 `process.resourcesPath/web` 读取；
- 输出目录 `electron/release`（已 gitignore）；
- 目标平台：macOS `dmg` + `zip`、Windows `nsis`、Linux `AppImage`。

发布前还需要：

- 在 `electron/build/` 放应用图标 `icon.png`（建议 1024×1024；macOS 可另放 `icon.icns`，Windows 可放 `icon.ico`）；
- 自行配置 macOS 签名 / 公证与 Windows 代码签名，仓库不内置任何证书或账号；
- 先发行 Web，再执行 `npm run electron:dist`。

## 目录结构

```text
electron/
  main.js               主进程：窗口、单实例、导航拦截、静态服务器启动、冒烟
  preload.js            最小只读桥接（contextBridge 暴露 desktop 信息）
  server.js             本地静态服务器（仅 127.0.0.1，支持 --base 与 history 回退）
  package.json          独立依赖与脚本
  electron-builder.yml  打包配置
  README.md             本文件
```

## 安全基线

- `contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`、`webSecurity: true`；
- 页面只能通过 `preload.js` 的 `window.desktop` 读取 `isElectron`、`platform` 和版本号，不暴露 `ipcRenderer`、`fs` 或任意 Node 模块；
- `window.open` 一律拒绝，只有 `http:` / `https:` / `mailto:` 交给系统浏览器；站外导航同样被拦截；
- 静态服务器只监听 `127.0.0.1`，不要改成 `0.0.0.0`；路径穿越返回 403，缺失的带扩展名资源返回 404，无扩展名路径回退到 `index.html`；
- 修改主进程、preload、服务器或打包配置后，执行 `npm run electron:check`（已接入 `npm test` 与增量门禁）。
