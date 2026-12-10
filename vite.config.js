import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import { DEPLOY } from './config/deploy.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SEO_DIR = path.join(ROOT, 'seo');
let outDir = '';

// 把 seo/ 下生成的 robots.txt、sitemap.xml 复制到 Web 发行目录根部。
function copySeoFiles() {
  return {
    name: 'copy-seo-files',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      if (!outDir) return;
      for (const name of ['robots.txt', 'sitemap.xml']) {
        const from = path.join(SEO_DIR, name);
        if (!fs.existsSync(from)) continue;
        const to = path.join(outDir, name);
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
      }
      // 静态托管可能把未知路径 302 到 404.html；生成同内容兜底页，hash 路由会回到首页。
      const indexFile = path.join(outDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, path.join(outDir, '404.html'));
      }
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
  plugins: [uni(), copySeoFiles()],
});
