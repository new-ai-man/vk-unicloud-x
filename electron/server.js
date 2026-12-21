'use strict';

// 本地静态服务器：Electron 桌面壳通过 http://127.0.0.1:<port> 加载 Web 构建产物，
// 而不是 file://，以保留 uni-app 的 hash 路由和 localStorage 来源。
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.wasm': 'application/wasm',
};

function normalizeBase(value) {
  const text = String(value || '/').trim();
  if (!text || text === '/') return '/';
  return `/${text.replace(/^\/+|\/+$/g, '')}/`;
}

function sendText(res, status, body, headers = {}) {
  const payload = Buffer.from(body, 'utf8');
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': payload.length,
    ...headers,
  });
  res.end(payload);
}

function serveFile(filePath, req, res) {
  fs.stat(filePath, (error, stat) => {
    if (error || !stat.isFile()) {
      sendText(res, 404, 'Not Found');
      return;
    }
    const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath)
      .on('error', () => res.destroy())
      .pipe(res);
  });
}

function createStaticServer({ root, base = '/' } = {}) {
  const rootDir = path.resolve(root);
  const basePath = normalizeBase(base);
  const indexPath = path.join(rootDir, 'index.html');

  return http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      sendText(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname);
    } catch {
      sendText(res, 400, 'Bad Request');
      return;
    }

    if (!pathname.startsWith(basePath)) {
      sendText(res, 404, 'Not Found');
      return;
    }

    const relative = pathname.slice(basePath.length);
    const filePath = path.resolve(rootDir, relative);
    if (filePath !== rootDir && !filePath.startsWith(rootDir + path.sep)) {
      sendText(res, 403, 'Forbidden');
      return;
    }

    fs.stat(filePath, (error, stat) => {
      let target = filePath;
      if (!error && stat.isDirectory()) target = path.join(filePath, 'index.html');
      fs.stat(target, (statError, targetStat) => {
        if (!statError && targetStat.isFile()) {
          serveFile(target, req, res);
          return;
        }
        // 无扩展名路径按 SPA / history 路由回退到入口；缺失的静态资源仍返回 404。
        if (!path.extname(pathname)) {
          serveFile(indexPath, req, res);
          return;
        }
        sendText(res, 404, 'Not Found');
      });
    });
  });
}

function startStaticServer({ root, port = 0, host = '127.0.0.1', base = '/' } = {}) {
  const basePath = normalizeBase(base);
  return new Promise((resolve, reject) => {
    const server = createStaticServer({ root, base: basePath });
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        reject(
          new Error(
            `端口 ${port} 已被占用；请关闭占用程序，或用 --port=<端口> / ELECTRON_PORT 换端口。`,
          ),
        );
        return;
      }
      reject(error);
    });
    server.listen(port, host, () => {
      const address = server.address();
      const actualPort = typeof address === 'object' && address ? address.port : port;
      resolve({
        server,
        port: actualPort,
        host,
        base: basePath,
        origin: `http://${host}:${actualPort}`,
        close: () =>
          new Promise((done) => {
            server.close(() => done());
            if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
          }),
      });
    });
  });
}

module.exports = { createStaticServer, startStaticServer, normalizeBase };
