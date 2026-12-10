# 组件文档与 H5 预览

这是 uvx-ui 官方文档站点的本地副本，用来给 `pages/basic`、`pages/form` 等真实示例页提供文档和手机 iframe 预览。

> iframe 依赖 demo 模式注册示例页：先在项目根目录执行 `npm run pages:demo`，再启动 H5 和文档站。`npm run pages:app` 后示例页不注册，iframe 会 404，但文档正文仍可读。

## 本地启动

需要两个进程：

```bash
# 1. H5 示例应用（HBuilderX 运行到浏览器，默认 http://localhost:5173）
# 2. 文档站
cd docs
npm install
npm run dev
# http://localhost:5175
```

文档里的 iframe 默认指向 `http://localhost:5173/`。如果 HBuilderX 的端口不同，复制 `.env.example` 为 `.env.local` 并修改：

```bash
VITE_H5_BASE_URL=http://localhost:5173/
```

## 构建

```bash
cd docs
npm run build
```

`docs/.vitepress/dist` 是纯静态站点，需要和 H5 示例分开部署。部署时把 `VITE_H5_BASE_URL` 设为线上 H5 地址，再重新构建文档。

## 目录

- `components/*.md`：组件文档，首行 `<h5-demo src="pages-template/components/...">` 指定 iframe 页面。
- `guide/*.md`：安装、主题、图标等说明。
- `.vitepress/`：VitePress 主题，`h5-demo.vue` 负责手机 iframe。

真实示例页在项目根目录的 `pages-template/components/basic`、`pages-template/components/data`、`pages-template/components/form`、`pages-template/components/feedback`、`pages-template/components/layout`、`pages-template/components/navigation`、`pages-template/components/other`，来源是 uvx-ui 官方 `uvx-ui-sample`，保留 MIT 许可与来源说明。
