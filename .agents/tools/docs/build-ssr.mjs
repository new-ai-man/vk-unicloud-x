// 构建期预渲染（SSG / 静态 SSR）：把公开文档生成完整 HTML，放在带语言前缀的真实路径。
// 同时给首页注入可被爬虫读取的首屏内容；仅 history 模式生成应用入口回退文件。
// 用法：node .agents/tools/docs/build-ssr.mjs [--out <dir>]
// 构建时由 vite.config.js 插件在产物目录调用。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const DEFAULT_OUT = path.join(ROOT, 'unpackage/dist/build/web');

const LOCALES = ['zh-Hans', 'zh-Hant', 'en'];
const HTML_LANG = { 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-Hant', en: 'en' };
const OG_LOCALE = { 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW', en: 'en_US' };
const LOCALE_PREFIX = { 'zh-Hans': '', 'zh-Hant': 'zh-Hant/', en: 'en/' };

const importLocal = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

let site = null;
let cached = null;

async function loadSite() {
  if (cached) return cached;
  const [{ DEPLOY }, seo, { DOC_CATALOG }, { DESIGN }, hans, hant, en] = await Promise.all([
    importLocal('config/deploy.js'),
    importLocal('config/seo.js'),
    importLocal('common/docs/catalog.js'),
    importLocal('common/design/current.js'),
    importLocal('pages-template/docs/data/zhHans.js'),
    importLocal('pages-template/docs/data/zhHant.js'),
    importLocal('pages-template/docs/data/en.js'),
  ]);
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  const routerMode = manifest.web?.router?.mode === 'history' ? 'history' : 'hash';
  const locales = {};
  for (const id of LOCALES) {
    locales[id] = JSON.parse(fs.readFileSync(path.join(ROOT, `locale/${id}.json`), 'utf8'));
  }
  const base = `/${String(DEPLOY.base || '/').replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
  site = cached = {
    origin: String(DEPLOY.origin || '').replace(/\/+$/, ''),
    base,
    routerMode,
    siteName: seo.SITE_NAME || 'vk-unicloud-x',
    siteDescription: seo.SITE_DESCRIPTION || '',
    catalog: DOC_CATALOG,
    design: DESIGN,
    data: { 'zh-Hans': hans.DOCS, 'zh-Hant': hant.DOCS, en: en.DOCS },
    locales,
    docs: Object.keys(hans.DOCS),
  };
  return cached;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function relDocsIndex(locale) {
  return `${LOCALE_PREFIX[locale] || ''}docs/`;
}

function relDoc(slug, locale) {
  return `${relDocsIndex(locale)}${encodeURIComponent(slug)}/`;
}

function hrefOf(rel) {
  return `${site.base}${String(rel || '').replace(/^\/+/, '')}`;
}

// 应用内页面地址：hash 路由需要 #/ 前缀，history 路由直接拼 base。
function appHref(route) {
  const clean = String(route || '').replace(/^\/+/, '');
  if (site.routerMode === 'history') return hrefOf(clean);
  return `${site.base}#/${clean}`;
}

function absOf(rel) {
  const clean = String(rel || '').replace(/^\/+/, '');
  const root = `${site.origin}${site.base}`.replace(/\/+$/, '');
  return `${root}/${clean}`;
}

function localize(value, locale) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[locale] || value['zh-Hans'] || value.en || '';
}

function translate(locale, key, params) {
  let text = site.locales[locale]?.[key] || site.locales['zh-Hans']?.[key] || key;
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), String(value));
    }
  }
  return text;
}

function sidebarGroups(locale) {
  const groups = [];
  for (const group of site.catalog.guideGroups || []) {
    const items = (group.slugs || [])
      .map((sourceSlug) => site.catalog.guides.find((item) => item.sourceSlug === sourceSlug))
      .filter(Boolean)
      .map((item) => ({ slug: item.slug, title: localize(item.title, locale) }));
    if (items.length) groups.push({ id: group.id, title: translate(locale, `group.${group.id}`), items });
  }
  for (const category of site.catalog.categories || []) {
    if (!category.count) continue;
    const items = site.catalog.components
      .filter((item) => item.category === category.id)
      .map((item) => ({ slug: item.slug, title: localize(item.title, locale) }));
    if (items.length) groups.push({ id: category.id, title: translate(locale, `category.${category.id}`), items });
  }
  return groups;
}

function catalogItem(slug) {
  return (
    site.catalog.guides.find((item) => item.slug === slug) ||
    site.catalog.components.find((item) => item.slug === slug) ||
    null
  );
}

function categoryLabelFor(item, doc, locale) {
  if (!item) return translate(locale, 'docs.title');
  if (item.sourceSlug) return translate(locale, `group.${item.group}`);
  if (doc && item.category) return translate(locale, `category.${item.category}`);
  return translate(locale, 'docs.title');
}

function resolveHref(raw, ctx) {
  const value = String(raw || '').trim();
  if (!value) return '#';
  if (value.startsWith('#')) return value;
  if (/^(https?:)?\/\//i.test(value) || /^(mailto|tel):/i.test(value)) return value;

  const hashIndex = value.indexOf('#');
  const hash = hashIndex > -1 ? value.slice(hashIndex) : '';
  const bare = (hashIndex > -1 ? value.slice(0, hashIndex) : value).split('?')[0];

  if (bare.startsWith('/guide/')) {
    const slug = `guide-${bare.slice('/guide/'.length).replace(/\/+$/, '')}`;
    if (site.data[ctx.locale]?.[slug]) return `${hrefOf(relDoc(slug, ctx.locale))}${hash}`;
  }
  if (bare.startsWith('/components/')) {
    const slug = bare.slice('/components/'.length).replace(/\/+$/, '');
    if (site.data[ctx.locale]?.[slug]) return `${hrefOf(relDoc(slug, ctx.locale))}${hash}`;
  }
  if (bare.startsWith('/')) {
    const asDoc = bare.replace(/^\/+|\/+$/g, '');
    if (site.data[ctx.locale]?.[asDoc]) return `${hrefOf(relDoc(asDoc, ctx.locale))}${hash}`;
    return `${hrefOf(bare.replace(/^\/+/, ''))}${hash}`;
  }
  const compact = bare.replace(/^\/+|\/+$/g, '');
  if (site.data[ctx.locale]?.[compact]) return `${hrefOf(relDoc(compact, ctx.locale))}${hash}`;
  return `${hrefOf(compact)}${hash}`;
}

function renderSpans(spans, ctx) {
  return (spans || [])
    .map((span) => {
      if (span == null) return '';
      if (typeof span === 'string') return escapeHtml(span);
      let html = escapeHtml(span.text || '');
      if (span.code) html = `<code class="doc-inline-code">${html}</code>`;
      if (span.bold) html = `<strong>${html}</strong>`;
      if (span.italic) html = `<em>${html}</em>`;
      if (span.strike) html = `<del>${html}</del>`;
      if (span.href) {
        const external = /^(https?:)?\/\//i.test(span.href);
        html = `<a class="doc-link" href="${escapeHtml(resolveHref(span.href, ctx))}"${
          external ? ' target="_blank" rel="noopener noreferrer"' : ''
        }>${html}</a>`;
      }
      return html;
    })
    .join('');
}

function renderLines(lines, ctx) {
  return (lines || []).map((line) => renderSpans(line, ctx)).join('<br />');
}

function renderCodeBlock(block, ctx) {
  const lang = block.lang || 'text';
  const hasTokens = Array.isArray(block.tokens) && block.tokens.length > 0;
  const lines = hasTokens
    ? block.tokens.map((tokens) =>
        (tokens || [])
          .map((token) => {
            const text = escapeHtml(token?.text ?? '');
            if (!token || !token.t) return text;
            return `<span class="tok-${escapeHtml(token.t)}">${text}</span>`;
          })
          .join(''),
      )
    : String(block.code || '').split('\n').map((line) => escapeHtml(line));
  const lineCount = lines.length;
  const collapsible = lineCount > 24;
  const lineHtml = lines.map((line) => `<span class="doc-code-line">${line || ' '}</span>`).join('');
  const footer = collapsible
    ? `<div class="doc-code-footer"><button type="button" class="doc-code-toggle" data-code-toggle data-expand="${escapeHtml(
        translate(ctx.locale, 'docs.code.expand', { count: lineCount }),
      )}" data-collapse="${escapeHtml(translate(ctx.locale, 'docs.code.collapse'))}">${escapeHtml(
        translate(ctx.locale, 'docs.code.expand', { count: lineCount }),
      )}</button></div>`
    : '';
  return `<div class="doc-code-block${collapsible ? ' is-collapsible is-collapsed' : ''}">
  <div class="doc-code-head">
    <span class="doc-code-lang">${escapeHtml(lang)}</span>
    <button type="button" class="doc-code-copy" data-copy-code>${escapeHtml(translate(ctx.locale, 'action.copy'))}</button>
  </div>
  <pre class="doc-code-body"><code>${lineHtml}</code></pre>
  ${footer}
</div>`;
}

function renderTable(block, ctx) {
  const headRows = Array.isArray(block.head) ? block.head : [];
  const aligns = Array.isArray(block.aligns) ? block.aligns : [];
  const alignClass = (index) => {
    const align = aligns[index];
    if (align === 'center') return ' doc-cell-center';
    if (align === 'right') return ' doc-cell-right';
    return '';
  };
  const thead = headRows.length
    ? `<thead>${headRows
        .map(
          (row) =>
            `<tr>${(row || [])
              .map((cell, index) => `<th class="${alignClass(index).trim()}">${renderSpans(cell, ctx)}</th>`)
              .join('')}</tr>`,
        )
        .join('')}</thead>`
    : '';
  const tbody = `<tbody>${(block.rows || [])
    .map(
      (row) =>
        `<tr>${(row || [])
          .map((cell, index) => `<td class="${alignClass(index).trim()}">${renderSpans(cell, ctx)}</td>`)
          .join('')}</tr>`,
    )
    .join('')}</tbody>`;
  return `<div class="doc-table-wrap"><table class="doc-table">${thead}${tbody}</table></div>`;
}

function renderBlocks(blocks, ctx) {
  return (blocks || [])
    .map((block) => {
      if (!block || !block.type) return '';
      switch (block.type) {
        case 'paragraph':
          return `<p class="doc-p">${renderSpans(block.spans, ctx)}</p>`;
        case 'heading': {
          const level = Math.min(4, Math.max(2, Number(block.level) || 2));
          const id = block.id || '';
          const tag = `h${level}`;
          return `<${tag} class="doc-heading doc-h${level}"${id ? ` id="${escapeHtml(id)}"` : ''}>${
            id ? `<a class="doc-anchor" href="#${escapeHtml(id)}" aria-label="${escapeHtml(id)}">#</a>` : ''
          }<span>${renderSpans(block.spans, ctx)}</span></${tag}>`;
        }
        case 'list': {
          const ordered = !!block.ordered;
          const tag = ordered ? 'ol' : 'ul';
          const items = (block.items || [])
            .map((item, index) => {
              const marker = item?.checked === true ? '✓' : item?.checked === false ? '□' : ordered ? String(index + 1) + '.' : '•';
              const nested = item?.blocks && item.blocks.length ? `<div class="doc-list-nested">${renderBlocks(item.blocks, ctx)}</div>` : '';
              return `<li class="doc-list-item"><span class="doc-list-marker" aria-hidden="true">${marker}</span><div class="doc-list-body">${renderSpans(
                item?.spans,
                ctx,
              )}${nested}</div></li>`;
            })
            .join('');
          return `<${tag} class="doc-list${ordered ? ' doc-list-ordered' : ''}">${items}</${tag}>`;
        }
        case 'code':
          return renderCodeBlock(block, ctx);
        case 'table':
          return renderTable(block, ctx);
        case 'demo': {
          const src = String(block.src || '').replace(/^\/+/, '');
          if (!src) return '';
          const demoTitle = block.title || translate(ctx.locale, 'docs.demo.title');
          return `<div class="doc-demo">
  <div class="doc-demo-copy">
    <strong class="doc-demo-title">${escapeHtml(demoTitle)}</strong>
    <span class="doc-demo-desc">${escapeHtml(translate(ctx.locale, 'docs.demo.desc'))}</span>
  </div>
  <a class="doc-demo-action" href="${escapeHtml(hrefOf(src))}">${escapeHtml(translate(ctx.locale, 'docs.demo.open'))}</a>
</div>`;
        }
        case 'callout': {
          const kind = ['warning', 'danger', 'tip'].includes(block.kind) ? block.kind : 'info';
          const title = block.title ? `<div class="doc-callout-title">${escapeHtml(block.title)}</div>` : '';
          return `<div class="doc-callout doc-callout-${kind}">${title}${renderBlocks(block.blocks, ctx)}</div>`;
        }
        case 'quote':
          return `<blockquote class="doc-quote">${renderBlocks(block.blocks, ctx)}</blockquote>`;
        case 'image': {
          const src = String(block.src || '');
          if (!src) return '';
          const href = /^(https?:)?\/\//i.test(src) ? src : src.startsWith('/') ? hrefOf(src) : hrefOf(`docs-assets/${src}`);
          return `<img class="doc-image" src="${escapeHtml(href)}" alt="${escapeHtml(block.alt || '')}" loading="lazy" decoding="async" />`;
        }
        case 'hr':
          return '<hr class="doc-hr" />';
        case 'note':
          return `<div class="doc-note"><div class="doc-note-text">${escapeHtml(block.text || '')}</div></div>`;
        default:
          return '';
      }
    })
    .join('\n');
}

function themeBootScript() {
  const design = site.design;
  const themeIds = (design.themes || []).map((item) => item.id);
  const defaultTheme = themeIds.includes('ink') ? 'ink' : themeIds[0] || 'ink';
  const themeKey = `brand-theme:${design.id}`;
  return `<script>(function(){try{var d=document.documentElement;function read(k){var v=localStorage.getItem(k);if(!v)return '';try{var j=JSON.parse(v);if(j&&typeof j==='object'&&'data' in j)v=j.data;else v=j;}catch(e){}return String(v||'');}var ids=${JSON.stringify(themeIds)};var t=read(${JSON.stringify(themeKey)});if(ids.indexOf(t)<0)t=${JSON.stringify(defaultTheme)};var m=read('brand-mode:v2');var h=new Date().getHours();var dark=m==='dark'||(m!=='light'&&(h<6||h>=18));d.className='theme-'+t+' mode-'+(dark?'dark':'light');}catch(e){document.documentElement.className='theme-${defaultTheme} mode-light';}})();</script>`;
}

function renderAlternates(locale, relForLocale) {
  const links = LOCALES.map(
    (id) => `<link rel="alternate" hreflang="${id === 'zh-Hans' ? 'zh-Hans' : id === 'zh-Hant' ? 'zh-Hant' : 'en'}" href="${escapeHtml(
      absOf(relForLocale(id)),
    )}" />`,
  );
  links.push(`<link rel="alternate" hreflang="x-default" href="${escapeHtml(absOf(relForLocale('zh-Hans')))}" />`);
  return links.join('\n');
}

function renderMeta({ title, description, keywords, locale, canonical, relForLocale, type = 'article', jsonLd = null }) {
  const image = absOf('static/logo.png');
  const lines = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    keywords ? `<meta name="keywords" content="${escapeHtml(keywords)}" />` : '',
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${escapeHtml(site.siteName)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[locale] || 'zh_CN'}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    relForLocale ? renderAlternates(locale, relForLocale) : '',
    jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`
      : '',
  ];
  return lines.filter(Boolean).join('\n    ');
}

function renderHeader(locale, relAlternateForLocale, slug) {
  const docsHref = hrefOf(relDocsIndex(locale));
  const navItems = [
    { label: translate(locale, 'nav.home'), href: appHref('pages/index/index') },
    { label: translate(locale, 'demo.type.component'), href: appHref('pages-template/components/index') },
    { label: translate(locale, 'demo.type.block'), href: appHref('pages-template/blocks/index') },
    { label: translate(locale, 'demo.type.template'), href: appHref('pages-template/templates/index') },
    { label: translate(locale, 'nav.docs'), href: docsHref, active: true },
  ];
  const navHtml = navItems
    .map(
      (item) =>
        `<a class="ssr-nav-link${item.active ? ' is-active' : ''}" href="${escapeHtml(item.href)}"${
          item.active ? ' aria-current="page"' : ''
        }>${escapeHtml(item.label)}</a>`,
    )
    .join('\n      ');
  const localeShort = { 'zh-Hans': '简中', 'zh-Hant': '繁中', en: 'EN' };
  const nextLocale = LOCALES[(LOCALES.indexOf(locale) + 1) % LOCALES.length];
  const nextHref = hrefOf(slug ? relDoc(slug, nextLocale) : relDocsIndex(nextLocale));
  const themeButtons = (site.design.themes || [])
    .map(
      (theme) =>
        `<button type="button" class="ssr-theme-chip" data-ssr-theme="${escapeHtml(theme.id)}"><span class="ssr-theme-dot" style="background-color: ${escapeHtml(
          theme.swatch,
        )}"></span><span>${escapeHtml(theme.name)}</span></button>`,
    )
    .join('\n            ');
  return `<header class="ssr-header" data-design-id="${escapeHtml(site.design.id)}">
  <div class="ssr-header-inner">
    <a class="ssr-brand" href="${escapeHtml(appHref('pages/index/index'))}">
      <img class="ssr-brand-logo" src="${escapeHtml(hrefOf('static/logo.png'))}" alt="" width="24" height="24" />
      <span>${escapeHtml(translate(locale, 'brand.name'))}</span>
    </a>
    <nav class="ssr-nav" aria-label="${escapeHtml(translate(locale, 'nav.home'))}">
      ${navHtml}
    </nav>
    <div class="ssr-actions">
      <a class="ssr-icon-btn ssr-locale-btn" href="${escapeHtml(nextHref)}" hreflang="${nextLocale}" lang="${
        HTML_LANG[nextLocale]
      }" title="${escapeHtml(translate(locale, 'locale.title'))}">${localeShort[locale]}</a>
      <button type="button" class="ssr-icon-btn ssr-mode-btn" data-ssr-mode data-mode="auto" aria-label="${escapeHtml(
        translate(locale, 'theme.mode'),
      )}">
        <svg class="ssr-mode-icon ssr-mode-auto" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M8 1.5a6.5 6.5 0 0 0 0 13z" fill="currentColor"/></svg>
        <svg class="ssr-mode-icon ssr-mode-light" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="currentColor"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M13 3l-1.4 1.4M4.4 11.6L3 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        <svg class="ssr-mode-icon ssr-mode-dark" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M13.5 9.8A6 6 0 0 1 6.2 2.5a6 6 0 1 0 7.3 7.3z" fill="currentColor"/></svg>
      </button>
      <div class="ssr-theme-wrap">
        <button type="button" class="ssr-icon-btn ssr-theme-btn" data-ssr-theme-toggle aria-label="${escapeHtml(
          translate(locale, 'theme.color'),
        )}" aria-expanded="false">
          <span class="ssr-palette-icon" aria-hidden="true"><span class="ssr-palette-dot ssr-palette-dot-accent"></span><span class="ssr-palette-dot ssr-palette-dot-ink"></span><span class="ssr-palette-dot ssr-palette-dot-muted"></span></span>
        </button>
        <div class="ssr-theme-panel" data-ssr-theme-panel hidden>
          <div class="ssr-theme-panel-label">${escapeHtml(translate(locale, 'theme.color'))}</div>
          <div class="ssr-theme-list">
            ${themeButtons}
          </div>
        </div>
      </div>
    </div>
  </div>
</header>`;
}

function renderSidebar(locale, slug, groups, idPrefix = '') {
  return groups
    .map(
      (group) => `<div class="doc-side-group">
  <div class="doc-side-group-title">${escapeHtml(group.title)}</div>
  <ul class="doc-side-list">
    ${group.items
      .map(
        (item) =>
          `<li><a class="doc-side-item${item.slug === slug ? ' is-active' : ''}" href="${escapeHtml(
            hrefOf(relDoc(item.slug, locale)),
          )}"${item.slug === slug ? ' aria-current="page"' : ''}>${escapeHtml(item.title)}</a></li>`,
      )
      .join('\n    ')}
  </ul>
</div>`,
    )
    .join('\n');
}

function demoRoute(demoSrc) {
  const clean = String(demoSrc || '').replace(/^\/+/, '');
  if (!clean) return '';
  return site.routerMode === 'history' ? `/${clean}` : `#/${clean}`;
}

function renderDemoPreview(demoSrc, locale) {
  const route = demoRoute(demoSrc);
  if (!route) return '';
  const title = translate(locale, 'docs.demo.title');
  return `<div class="doc-preview">
  <div class="doc-preview-head">
    <span class="doc-preview-title">${escapeHtml(title)}</span>
    <a class="doc-preview-open" href="${escapeHtml(hrefOf(route))}">${escapeHtml(translate(locale, 'docs.demo.open'))}</a>
  </div>
  <div class="demo-phone" style="background-image:url('${escapeHtml(hrefOf('static/demo/phone-xiaomi17.png'))}')">
    <div class="demo-preview-host">
      <iframe class="demo-preview-frame" src="${escapeHtml(`${hrefOf(route)}?embed=1`)}" title="${escapeHtml(title)}"></iframe>
    </div>
  </div>
</div>`;
}

function renderToc(toc, locale) {
  if (!Array.isArray(toc) || !toc.length) return '';
  const items = toc
    .map((entry) => {
      const level = Math.min(4, Math.max(2, Number(entry.level) || 2));
      return `<li class="doc-toc-item doc-toc-level-${level}"><a href="#${escapeHtml(entry.id)}">${escapeHtml(entry.text)}</a></li>`;
    })
    .join('\n');
  return `<div class="doc-toc-sticky">
  <div class="doc-toc-title">${escapeHtml(translate(locale, 'docs.toc.title'))}</div>
  <ul class="doc-toc-list">${items}</ul>
</div>`;
}

function renderPager(locale, slug) {
  const isGuide = slug.startsWith('guide-');
  const list = isGuide ? site.catalog.guides : site.catalog.components;
  const index = list.findIndex((item) => item.slug === slug);
  if (index < 0) return '';
  const prev = index > 0 ? list[index - 1] : null;
  const next = index < list.length - 1 ? list[index + 1] : null;
  if (!prev && !next) return '';
  const prevHtml = prev
    ? `<a class="doc-pager-item" href="${escapeHtml(hrefOf(relDoc(prev.slug, locale)))}"><span class="doc-pager-label">← ${escapeHtml(
        translate(locale, 'common.prev'),
      )}</span><span class="doc-pager-title">${escapeHtml(localize(prev.title, locale))}</span></a>`
    : '<span class="doc-pager-item doc-pager-empty" aria-hidden="true"></span>';
  const nextHtml = next
    ? `<a class="doc-pager-item doc-pager-next" href="${escapeHtml(hrefOf(relDoc(next.slug, locale)))}"><span class="doc-pager-label">${escapeHtml(
        translate(locale, 'common.next'),
      )} →</span><span class="doc-pager-title">${escapeHtml(localize(next.title, locale))}</span></a>`
    : '<span class="doc-pager-item doc-pager-empty" aria-hidden="true"></span>';
  return `<nav class="doc-pager" aria-label="${escapeHtml(translate(locale, 'nav.docs'))}">${prevHtml}${nextHtml}</nav>`;
}

function renderDocPage(locale, slug) {
  const doc = site.data[locale]?.[slug];
  if (!doc) return null;
  const item = catalogItem(slug);
  const isComponent = site.catalog.components.some((entry) => entry.slug === slug);
  const title = localize(doc.title, locale) || slug;
  const description = localize(doc.description, locale) || site.siteDescription;
  const pageTitle = `${title} - ${site.siteName}`;
  const canonical = absOf(relDoc(slug, locale));
  const eyebrow = categoryLabelFor(item, doc, locale);
  const showFallback = locale === 'en' && doc.fallback;
  const relForLocale = (id) => relDoc(slug, id);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description,
    inLanguage: locale,
    url: canonical,
    mainEntityOfPage: canonical,
    isPartOf: { '@type': 'WebSite', name: site.siteName, url: absOf('') },
  };
  const meta = renderMeta({
    title: pageTitle,
    description,
    keywords: `${title}, ${eyebrow}, uni-app x, vk-unicloud, uvx-ui`,
    locale,
    canonical,
    relForLocale,
    type: 'article',
    jsonLd,
  });
  const groups = sidebarGroups(locale);
  const ctx = { locale, slug };
  const article = renderBlocks(doc.blocks, ctx);
  const demo = isComponent && item && typeof item.demo === 'string' ? item.demo.trim() : '';
  const preview = demo ? renderDemoPreview(demo, locale) : '';
  const toc = renderToc(doc.toc, locale);
  const aside = preview
    ? `<aside class="doc-toc doc-preview-aside" aria-label="${escapeHtml(translate(locale, 'docs.demo.title'))}">${preview}</aside>`
    : `<aside class="doc-toc" aria-label="${escapeHtml(translate(locale, 'docs.toc.title'))}">${toc}</aside>`;
  const body = `<a class="ssr-skip" href="#doc-main">${escapeHtml(translate(locale, 'nav.docs'))}</a>
${renderHeader(locale, relForLocale, slug)}
<div class="doc-shell${preview ? ' has-demo' : ''}">
  <details class="doc-mobile-nav">
    <summary>${escapeHtml(translate(locale, 'docs.mobileMenu'))}</summary>
    <nav class="doc-side" aria-label="${escapeHtml(translate(locale, 'docs.sidebar.title'))}">${renderSidebar(locale, slug, groups, 'm')}</nav>
  </details>
  <aside class="doc-side doc-side-desktop" aria-label="${escapeHtml(translate(locale, 'docs.sidebar.title'))}">
    <nav>${renderSidebar(locale, slug, groups)}</nav>
  </aside>
  <main id="doc-main" class="doc-main">
    <nav class="doc-breadcrumb" aria-label="${escapeHtml(translate(locale, 'nav.docs'))}">
      <a href="${escapeHtml(hrefOf(relDocsIndex(locale)))}">${escapeHtml(translate(locale, 'docs.title'))}</a>
      <span aria-hidden="true">/</span>
      <span>${escapeHtml(eyebrow)}</span>
    </nav>
    <article class="doc-article">
      ${!isComponent ? `<div class="doc-eyebrow">${escapeHtml(eyebrow)}</div>` : ''}
      <h1 class="doc-title">${escapeHtml(title)}</h1>
      ${showFallback ? `<div class="doc-fallback"><div class="doc-fallback-text">${escapeHtml(translate(locale, 'docs.fallback'))}</div></div>` : ''}
      ${description ? `<p class="doc-lede">${escapeHtml(description)}</p>` : ''}
      ${article}
      ${renderPager(locale, slug)}
    </article>
  </main>
  ${aside}
</div>
<footer class="ssr-footer"><div class="ssr-footer-inner">${escapeHtml(site.siteName)} · ${escapeHtml(
    translate(locale, 'docs.lede'),
  )}</div></footer>`;

  return renderDocument({ locale, title: pageTitle, description, meta, body });
}

function renderDocsIndex(locale) {
  const title = `${translate(locale, 'docs.title')} - ${site.siteName}`;
  const description = translate(locale, 'docs.lede');
  const canonical = absOf(relDocsIndex(locale));
  const relForLocale = (id) => relDocsIndex(id);
  const groups = sidebarGroups(locale);
  const meta = renderMeta({
    title,
    description,
    keywords: `${translate(locale, 'docs.title')}, uni-app x, vk-unicloud, uvx-ui`,
    locale,
    canonical,
    relForLocale,
    type: 'website',
  });
  const guideGroup = (site.catalog.guideGroups || [])
    .map((group) => {
      const items = (group.slugs || [])
        .map((sourceSlug) => site.catalog.guides.find((item) => item.sourceSlug === sourceSlug))
        .filter(Boolean);
      if (!items.length) return '';
      return `<section class="doc-index-section">
  <h2 class="doc-index-heading">${escapeHtml(translate(locale, `group.${group.id}`))}</h2>
  <ul class="doc-index-list">
    ${items
      .map(
        (item) =>
          `<li class="doc-index-item"><a class="doc-index-link" href="${escapeHtml(hrefOf(relDoc(item.slug, locale)))}">${escapeHtml(
            localize(item.title, locale),
          )}</a><p class="doc-index-desc">${escapeHtml(localize(item.description, locale))}</p></li>`,
      )
      .join('\n    ')}
  </ul>
</section>`;
    })
    .join('\n');

  const componentGroups = [];
  for (const category of site.catalog.categories || []) {
    if (!category.count) continue;
    const items = site.catalog.components.filter((item) => item.category === category.id);
    if (!items.length) continue;
    componentGroups.push(`<section class="doc-index-section">
  <h3 class="doc-index-subheading">${escapeHtml(translate(locale, `category.${category.id}`))}</h3>
  <ul class="doc-index-list doc-index-list-compact">
    ${items
      .map(
        (item) =>
          `<li class="doc-index-item"><a class="doc-index-link" href="${escapeHtml(hrefOf(relDoc(item.slug, locale)))}">${escapeHtml(
            localize(item.title, locale),
          )}</a><p class="doc-index-desc">${escapeHtml(localize(item.description, locale))}</p></li>`,
      )
      .join('\n    ')}
  </ul>
</section>`);
  }

  const body = `<a class="ssr-skip" href="#doc-main">${escapeHtml(translate(locale, 'nav.docs'))}</a>
${renderHeader(locale, relForLocale, '')}
<div class="doc-shell">
  <details class="doc-mobile-nav">
    <summary>${escapeHtml(translate(locale, 'docs.mobileMenu'))}</summary>
    <nav class="doc-side" aria-label="${escapeHtml(translate(locale, 'docs.sidebar.title'))}">${renderSidebar(locale, '', groups, 'm')}</nav>
  </details>
  <aside class="doc-side doc-side-desktop" aria-label="${escapeHtml(translate(locale, 'docs.sidebar.title'))}">
    <nav>${renderSidebar(locale, '', groups)}</nav>
  </aside>
  <main id="doc-main" class="doc-main">
    <article class="doc-article">
      <div class="doc-eyebrow">${escapeHtml(translate(locale, 'docs.sidebar.title'))}</div>
      <h1 class="doc-title">${escapeHtml(translate(locale, 'docs.title'))}</h1>
      <p class="doc-lede">${escapeHtml(description)}</p>
      ${guideGroup}
      <section class="doc-index-section">
        <h2 class="doc-index-heading">${escapeHtml(translate(locale, 'docs.components.title'))}</h2>
        ${componentGroups.join('\n')}
      </section>
    </article>
  </main>
  <aside class="doc-toc"></aside>
</div>
<footer class="ssr-footer"><div class="ssr-footer-inner">${escapeHtml(site.siteName)} · ${escapeHtml(
    translate(locale, 'docs.lede'),
  )}</div></footer>`;

  return renderDocument({ locale, title, description, meta, body });
}

function renderDocument({ locale, title, description, meta, body }) {
  return `<!DOCTYPE html>
<html lang="${HTML_LANG[locale] || 'zh-CN'}">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${escapeHtml(title)}</title>
    ${meta}
    ${themeBootScript()}
    <link rel="stylesheet" href="${escapeHtml(hrefOf('static/ssr/themes.css'))}" />
    <link rel="stylesheet" href="${escapeHtml(hrefOf('static/ssr/docs.css'))}" />
    <link rel="icon" type="image/png" href="${escapeHtml(hrefOf('static/logo.png'))}" />
    <script defer src="${escapeHtml(hrefOf('static/ssr/docs.js'))}"></script>
</head>
<body class="ssr-doc-body">
${body}
</body>
</html>
`;
}

function renderHomeMarkup(locale = 'zh-Hans') {
  const cards = [
    { index: '01', title: translate(locale, 'demo.type.component'), desc: translate(locale, 'home.card.components.desc'), href: hrefOf('pages-template/components/index') },
    { index: '02', title: translate(locale, 'demo.type.block'), desc: translate(locale, 'home.card.blocks.desc'), href: hrefOf('pages-template/blocks/index') },
    { index: '03', title: translate(locale, 'demo.type.template'), desc: translate(locale, 'home.card.templates.desc'), href: hrefOf('pages-template/templates/index') },
    { index: '04', title: translate(locale, 'nav.docs'), desc: translate(locale, 'home.card.docs.desc'), href: hrefOf(relDocsIndex(locale)) },
  ];
  return `<div class="ssr-home">
  <div class="ssr-home-inner">
    <p class="ssr-home-kicker">${escapeHtml(translate(locale, 'home.hero.eyebrow'))}</p>
    <h1 class="ssr-home-title">${escapeHtml(translate(locale, 'home.hero.title'))}</h1>
    <p class="ssr-home-lede">${escapeHtml(translate(locale, 'home.hero.lede'))}</p>
    <div class="ssr-home-cards">
      ${cards
        .map(
          (card) => `<a class="ssr-home-card" href="${escapeHtml(card.href)}"><span class="ssr-home-card-index">${card.index}</span><strong class="ssr-home-card-title">${escapeHtml(
            card.title,
          )}</strong><span class="ssr-home-card-desc">${escapeHtml(card.desc)}</span></a>`,
        )
        .join('\n      ')}
    </div>
  </div>
</div>`;
}

function patchIndexHtml(html) {
  if (html.includes('data-ssr-home')) return html;
  const locale = 'zh-Hans';
  const title = `${translate(locale, 'home.hero.title')} - ${site.siteName}`;
  const description = translate(locale, 'home.hero.lede');
  const canonical = absOf('');
  const meta = renderMeta({
    title,
    description,
    keywords: `${site.siteName}, uni-app x, vk-unicloud, uvx-ui`,
    locale,
    canonical,
    type: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.siteName,
      url: canonical,
      description,
      inLanguage: locale,
    },
  });
  const headExtra = `${meta}
    ${themeBootScript()}
    <link rel="stylesheet" href="${escapeHtml(hrefOf('static/ssr/themes.css'))}" />
    <link rel="stylesheet" href="${escapeHtml(hrefOf('static/ssr/docs.css'))}" />`;

  let out = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  if (out.includes('<!--head-meta-->')) {
    out = out.replace('<!--head-meta-->', `<!--ssr-head-->\n    ${headExtra}`);
  } else {
    out = out.replace('</head>', `    <!--ssr-head-->\n    ${headExtra}\n  </head>`);
  }
  out = out.replace(
    /<div id="app">[\s\S]*?<\/div>/,
    `<div id="app" data-ssr-home="1">${renderHomeMarkup(locale)}</div>`,
  );
  return out;
}

function listAppRoutes() {
  const pagesFile = path.join(ROOT, 'pages.json');
  if (!fs.existsSync(pagesFile)) return [];
  const config = JSON.parse(fs.readFileSync(pagesFile, 'utf8'));
  const routes = [];
  for (const page of config.pages || []) {
    if (page?.path) routes.push(String(page.path).replace(/^\/+/, ''));
  }
  for (const sub of config.subPackages || config.subpackages || []) {
    const root = String(sub.root || '').replace(/^\/+|\/+$/g, '');
    for (const page of sub.pages || []) {
      if (page?.path) routes.push(`${root}/${String(page.path).replace(/^\/+/, '')}`);
    }
  }
  return routes;
}

function writeFile(outDir, rel, content) {
  const target = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, 'utf8');
}

function copyAssets(outDir) {
  const assets = [
    ['static/ssr/docs.css', 'static/ssr/docs.css'],
    ['static/ssr/docs.js', 'static/ssr/docs.js'],
    ['common/css/themes.css', 'static/ssr/themes.css'],
  ];
  for (const [from, to] of assets) {
    const source = path.join(ROOT, from);
    if (!fs.existsSync(source)) continue;
    const target = path.join(outDir, to);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
  }
}

export async function generateSsrSite(options = {}) {
  const outDir = path.resolve(options.outDir || DEFAULT_OUT);
  await loadSite();
  if (!fs.existsSync(outDir)) {
    throw new Error(`SSR 输出目录不存在：${outDir}（请先完成 Web 构建）`);
  }
  let pages = 0;

  for (const locale of LOCALES) {
    writeFile(outDir, `${relDocsIndex(locale)}index.html`, renderDocsIndex(locale));
    pages += 1;
    for (const slug of site.docs) {
      const html = renderDocPage(locale, slug);
      if (!html) continue;
      writeFile(outDir, `${relDoc(slug, locale)}index.html`, html);
      pages += 1;
    }
  }

  copyAssets(outDir);

  const indexPath = path.join(outDir, 'index.html');
  let shell = null;
  if (fs.existsSync(indexPath)) {
    const original = fs.readFileSync(indexPath, 'utf8');
    shell = patchIndexHtml(original);
    if (shell !== original) fs.writeFileSync(indexPath, shell, 'utf8');
  }
  if (shell) {
    writeFile(outDir, '404.html', shell);
    if (site.routerMode === 'history') {
      for (const route of listAppRoutes()) {
        writeFile(outDir, route, shell);
      }
    }
  }
  const routes = shell && site.routerMode === 'history' ? listAppRoutes().length : 0;
  return { outDir, pages, routes };
}

function parseOutArg(argv) {
  const index = argv.indexOf('--out');
  if (index > -1 && argv[index + 1]) return path.resolve(argv[index + 1]);
  return DEFAULT_OUT;
}

async function main() {
  try {
    const result = await generateSsrSite({ outDir: parseOutArg(process.argv) });
    console.log(`SSR: 已预渲染 ${result.pages} 个文档页面，生成 ${result.routes} 个路由回退文件 → ${result.outDir}`);
  } catch (error) {
    console.error(`SSR: ${error.message}`);
    process.exit(1);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
