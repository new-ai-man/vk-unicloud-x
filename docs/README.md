# 文档内容源

`docs/` 是 App 内文档站与组件示例共用的 Markdown 内容源。

- `guide/*.md`：介绍、安装、快速上手、配置、主题等指南。
- `components/*.md`：组件文档，首行 `<h5-demo src="pages-template/components/...">` 关联示例页。
- `i18n/en/`：英文文档；缺失时回退中文。
- `site.manifest.json`：指南顺序、分组、组件分类等元数据。

修改 Markdown 或 manifest 后重新生成数据：

```bash
npm run docs:data      # 生成 catalog、三语正文与搜索索引
npm run test:docs      # 校验数据可重复生成 + locale key 对齐
```

生成物：

- `common/docs/catalog.js`
- `pages-template/docs/data/zhHans.js` / `zhHant.js` / `en.js`
- `pages-template/docs/data/search-zhHans.js` / `search-zhHant.js` / `search-en.js`

页面入口在 `pages-template/docs/detail.uvue`，使用共享三栏布局渲染这些数据。

## SEO 与 Web 发行

- 路由：默认 `manifest.json` 的 `web.router.mode` 为 `hash`，支付宝云前端网页托管可直接刷新和分享页面。部署到支持回退的静态服务器或 SSR 时改为 `history`，`npm run deploy:check` 会按 `config/deploy.js` 校验。
- 页面 head：`index.html` 保留 `<!--head-meta-->`；文档详情页用 `page-meta` 输出 title、description、keywords、canonical 与 OG 标签。文档页始终使用构建期生成的真实路径；hash 模式只影响应用页，应用页不写入 sitemap。
- 预渲染的静态文档页：宽屏（≥1101px）在三栏右侧渲染手机壳实时预览（iframe 加载该示例的 App 路由 + `?embed=1`，实现见 `.agents/tools/docs/build-ssr.mjs`、`static/ssr/docs.css`）；≤1100px 隐藏该栏、退回两栏，正文里的内嵌演示照常显示。
- 站点地图：部署前设置正式域名并生成 `seo/robots.txt`、`seo/sitemap.xml`：

```bash
SITE_ORIGIN=https://docs.example.com npm run seo:build
```

`vite.config.js` 会把这两个文件复制到 Web 发行目录根部；部署前请在 `config/seo.js` 填写 `SITE_ORIGIN`，用于 canonical 和 OG。

- SSR（可选，SEO 效果最好）：HBuilderX 4.18+ 支持 uni-app x Web SSR。构建前设置 `UNI_SSR_BASE` 为前端网页托管地址；发行时勾选 SSR，client 上传前端网页托管，server 放入 `uni-ssr` 云函数，并配置云函数 URL 化域名与跨域。
- 开发预览：`npm run test:browser` 统一使用 hash 入口；hash 路由在生产环境可直接打开子页面，history 深链则需要服务器回退到 `index.html`。

## 部署配置

不同环境的差异集中在 `config/deploy.js`：

| 字段 | 取值 | 说明 |
|---|---|---|
| `mode` | `static` / `ssr` | 静态托管或 uni-app x Web SSR |
| `hosting` | `unicloud` / `nginx` / `apache` / `other` | 托管方式 |
| `base` | `/` 或 `/docs/` | 路由与资源基址，必须以 `/` 结尾 |
| `origin` | `https://example.com` | 正式访问地址，包含 `base` 路径；留空不生成 canonical / sitemap |
| `ssrBase` | `https://static-xxx.bspapp.com/` | SSR 时 client 静态资源地址；留空用 `origin + '/'` |

部署前依次执行：

```bash
npm run seo:build     # 生成 sitemap.xml / robots.txt
npm run deploy:check  # 校验 base、origin、路由模式、head-meta、SSR 条件
```

`deploy:check` 会按 `hosting` 和云厂商校验路由模式并输出回退配置：

- 支付宝云前端托管不支持 history 深链回退，`mode=static + hosting=unicloud` 时必须是 `hash`；网站首页与 404 页面都建议配置为 `index.html`。
- `unicloud`（阿里云 / 腾讯云）：404 页面配置为 `index.html`，或 404 → `index.html` 重定向（腾讯云）。
- 构建会在 Web 发行目录同时生成同内容的 `404.html`，即使托管把未知路径指向它，也会回到应用首页。
- `nginx`：`location / { try_files $uri $uri/ /index.html; }`。
- `apache`：`FallbackResource /index.html`。
- 子目录部署：把回退目标换成 `/docs/index.html`，并保持 `base`、`origin` 路径一致。
- `ssr`：client 上传前端网页托管，server 部署 `uni-ssr` 云函数，并配置 URL 化域名与跨域。
