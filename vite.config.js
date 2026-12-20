import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import { DEPLOY } from './config/deploy.js';
import { generateSsrSite } from './.agents/tools/docs/build-ssr.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SEO_DIR = path.join(ROOT, 'seo');
let outDir = '';

// 开发时 Vite 会把无扩展名的 history 深链当成源码模块拦截；把 pages.json 里的页面路由改写到入口。
function collectAppRoutes() {
  const routes = new Set();
  try {
    const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'pages.json'), 'utf8'));
    for (const item of pages.pages || []) if (item.path) routes.add(`/${item.path}`);
    for (const pkg of pages.subPackages || []) {
      for (const item of pkg.pages || []) if (item.path) routes.add(`/${pkg.root}/${item.path}`);
    }
  } catch {}
  return routes;
}

// 开发时 Vite 会把无扩展名的 history 深链当源码模块；命中 pages.json 页面路由时改写到入口。
function historyFallback() {
  const appRoutes = collectAppRoutes();
  return {
    name: 'history-fallback',
    apply: 'serve',
    configureServer(server) {
      const base = normalizeBase(deployBase);
      server.middlewares.use((req, _res, next) => {
        if (!req.url) return next();
        const url = new URL(req.url, 'http://localhost');
        let pathname = decodeURIComponent(url.pathname);
        if (base !== '/' && pathname.startsWith(base)) pathname = `/${pathname.slice(base.length)}`;
        if (!path.extname(pathname) && appRoutes.has(pathname)) {
          req.url = `${base}index.html${url.search}`;
        }
        next();
      });
    },
  };
}

// 把 seo/ 下生成的 robots.txt、sitemap.xml 复制到 Web 发行目录根部。
function copySeoFiles() {
  return {
    name: 'copy-seo-files',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      if (!outDir) return;
      for (const name of ['robots.txt', 'sitemap.xml']) {
        const from = path.join(SEO_DIR, name);
        if (!fs.existsSync(from)) continue;
        const to = path.join(outDir, name);
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
      }
      // 构建期预渲染公开文档与首页首屏；history 模式下再生成应用入口回退文件。
      const result = await generateSsrSite({ outDir });
      console.log(`SSR: 预渲染 ${result.pages} 个页面，生成 ${result.routes} 个路由回退文件`);
    },
  };
}

function normalizeBase(value) {
  const text = String(value || '/').trim();
  if (!text) return '/';
  return text.endsWith('/') ? text : `${text}/`;
}

const deployBase =
  process.env.UNI_SSR_BASE ||
  (DEPLOY.mode === 'ssr'
    ? DEPLOY.ssrBase || (DEPLOY.origin ? `${DEPLOY.origin}/` : DEPLOY.base)
    : DEPLOY.base);

export default defineConfig({
  // 静态托管使用 DEPLOY.base；SSR 使用 ssrBase（client 资源地址）。
  base: normalizeBase(deployBase),
  // 避开 5173 这类被其他 Vite 项目占用的默认端口。
  server: {
    port: 57321,
    strictPort: true,
  },
  plugins: [uni(), historyFallback(), copySeoFiles()],
});
