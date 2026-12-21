'use strict';

const { app, BrowserWindow, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { startStaticServer } = require('./server.js');

const DEFAULT_PORT = 57322;
const SMOKE_TIMEOUT_MS = 20000;

function parseArgs(argv) {
  const options = {
    url: process.env.ELECTRON_START_URL || '',
    dist: process.env.ELECTRON_DIST || '',
    base: process.env.ELECTRON_BASE || '/',
    port: null,
    smoke: false,
  };
  const envPort = process.env.ELECTRON_PORT ? Number(process.env.ELECTRON_PORT) : null;
  if (Number.isInteger(envPort)) options.port = envPort;

  for (const raw of argv) {
    if (raw === '--smoke') options.smoke = true;
    else if (raw.startsWith('--url=')) options.url = raw.slice('--url='.length);
    else if (raw.startsWith('--dist=')) options.dist = raw.slice('--dist='.length);
    else if (raw.startsWith('--port=')) options.port = Number(raw.slice('--port='.length));
    else if (raw.startsWith('--base=')) options.base = raw.slice('--base='.length);
  }

  if (!Number.isInteger(options.port) || options.port < 0 || options.port > 65535) {
    options.port = options.smoke ? 0 : DEFAULT_PORT;
  }
  return options;
}

const options = parseArgs(process.argv.slice(1));
let mainWindow = null;
let staticServer = null;
let currentStartUrl = '';
const allowedOrigins = new Set();

function resolveDistDir() {
  if (options.dist) return path.resolve(options.dist);
  if (app.isPackaged) return path.join(process.resourcesPath, 'web');
  return path.resolve(__dirname, '..', 'unpackage', 'dist', 'build', 'web');
}

function fail(message) {
  console.error(message);
  if (!options.smoke) dialog.showErrorBox('启动失败', message);
  app.exit(1);
}

async function resolveStartUrl() {
  if (options.url) {
    const url = new URL(options.url);
    allowedOrigins.add(url.origin);
    return url.href;
  }

  const distDir = resolveDistDir();
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    throw new Error(
      [
        `找不到 Web 构建产物：${distDir}`,
        '请先在 HBuilderX 中发行 Web 到 unpackage/dist/build/web，',
        '或使用 --url=http://localhost:57321 连接正在运行的 Web 预览。',
      ].join('\n'),
    );
  }

  staticServer = await startStaticServer({
    root: distDir,
    port: options.port,
    base: options.base,
  });
  allowedOrigins.add(staticServer.origin);
  return `${staticServer.origin}${staticServer.base}`;
}

function isExternalUrl(value) {
  return /^(https?:|mailto:)/i.test(value);
}

function createWindow(startUrl) {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: '#ffffff',
    title: app.getName(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  if (!options.smoke) win.once('ready-to-show', () => win.show());

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalUrl(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (event, target) => {
    let origin = '';
    try {
      origin = new URL(target).origin;
    } catch {
      origin = '';
    }
    if (!allowedOrigins.has(origin)) {
      event.preventDefault();
      if (isExternalUrl(target)) shell.openExternal(target);
    }
  });

  win.webContents.on('did-fail-load', (_event, code, description, failedUrl) => {
    if (code === -3) return; // ERR_ABORTED：正常跳转取消
    const message = `页面加载失败（${code}）：${description}\n${failedUrl}`;
    console.error(message);
    if (options.smoke) {
      app.exit(1);
      return;
    }
    dialog.showErrorBox('页面加载失败', message);
  });

  win.loadURL(startUrl).catch(() => {});
  return win;
}

function runSmoke(win) {
  const timer = setTimeout(() => {
    console.error('ELECTRON SMOKE: FAIL 加载超时');
    app.exit(1);
  }, SMOKE_TIMEOUT_MS);

  win.webContents.once('did-finish-load', async () => {
    try {
      const result = await win.webContents.executeJavaScript(
        '(() => ({ title: document.title, hasApp: Boolean(document.querySelector("#app")), textLength: (document.body.innerText || "").trim().length }))()',
      );
      clearTimeout(timer);
      const ok = result.hasApp && result.textLength > 0;
      console.log(`ELECTRON SMOKE: ${ok ? 'PASS' : 'FAIL'} ${JSON.stringify(result)}`);
      app.exit(ok ? 0 : 1);
    } catch (error) {
      clearTimeout(timer);
      console.error(`ELECTRON SMOKE: FAIL ${error.message}`);
      app.exit(1);
    }
  });
}

const gotLock = options.smoke ? true : app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(async () => {
    try {
      currentStartUrl = await resolveStartUrl();
      mainWindow = createWindow(currentStartUrl);
      if (options.smoke) runSmoke(mainWindow);
    } catch (error) {
      fail(error.message);
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length !== 0 || !currentStartUrl) return;
    mainWindow = createWindow(currentStartUrl);
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('will-quit', () => {
    if (staticServer) staticServer.close();
  });
}
