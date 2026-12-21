// Web 端站点根地址：优先使用路由 base，兼容二级目录部署。
export function appBaseUrl() {
  // #ifdef H5
  try {
    const router = window.__uniConfig && window.__uniConfig.router ? window.__uniConfig.router : {};
    const base = router.routerBase || router.base || '/';
    return `${window.location.origin}${base}`.replace(/\/$/, '');
  } catch (e) {}
  // #endif
  return '';
}

// 构建期预渲染的公开文档路径（相对站点 base）：docs/<slug>/、en/docs/<slug>/。
export function docsRoutePath(slug, locale = 'zh-Hans') {
  const prefix = locale === 'en' ? 'en/' : locale === 'zh-Hant' ? 'zh-Hant/' : '';
  const clean = String(slug || '').replace(/^\/+|\/+$/g, '');
  return `${prefix}docs/${clean ? `${encodeURIComponent(clean)}/` : ''}`;
}

// 仅 H5 生产构建使用静态文档页；开发服务器没有预渲染文档，继续走应用内路由。
// 与路由模式无关：hash 只影响应用页，文档页始终是构建期生成的 /docs/ 真实路径。
export function useStaticDocs() {
  // #ifdef H5
  try {
    if (typeof document === 'undefined' || typeof window === 'undefined') return false;
    // Electron 桌面壳不需要 SEO 静态页，留在应用内复用同一套顶栏和文档页。
    if (window.desktop && window.desktop.isElectron) return false;
    // Vite 开发服务器会注入 /@vite/client；生产构建没有，且构建时已生成 docs/ 静态页。
    if (document.querySelector('script[src*="/@vite/client"]')) return false;
    return true;
  } catch (e) {}
  // #endif
  return false;
}

// 打开预渲染文档页；返回 false 表示调用方继续走应用内路由。
export function openStaticDoc(slug, locale = 'zh-Hans') {
  // #ifdef H5
  if (useStaticDocs()) {
    try {
      window.location.href = `${appBaseUrl()}/${docsRoutePath(slug, locale)}`;
      return true;
    } catch (e) {}
  }
  // #endif
  return false;
}

// Web 端按当前路由模式生成同源地址：history 用 /path，hash 用 #/path。
export function appRouteUrl(path) {
  const value = path && path.startsWith('/') ? path : `/${path || ''}`;
  // #ifdef H5
  try {
    const mode = window.__uniConfig && window.__uniConfig.router ? window.__uniConfig.router.mode : '';
    return mode === 'history' ? value : `#${value}`;
  } catch (e) {}
  // #endif
  return value;
}
