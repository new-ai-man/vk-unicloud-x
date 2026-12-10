#!/usr/bin/env node
// 文档数据编译：把 docs/ 下的 Markdown 转成 uni-app x 页面可渲染的 block JSON。
// 用法：node .agents/tools/docs/build-docs.mjs [--check]
// 生成物：common/docs/catalog.js、pages-template/docs/data/{zh-Hans,zh-Hant,en}.js、search-*.js

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import markdownItContainer from 'markdown-it-container';
import * as OpenCC from 'opencc-js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const DOCS_DIR = path.join(ROOT, 'docs');
const CATALOG_FILE = path.join(ROOT, 'common/docs/catalog.js');
const DATA_DIR = path.join(ROOT, 'pages-template/docs/data');
const MANIFEST = JSON.parse(fs.readFileSync(path.join(DOCS_DIR, 'site.manifest.json'), 'utf8'));
const CHECK = process.argv.includes('--check');

const CONTAINERS = ['warning', 'tip', 'info', 'danger', 'details', 'note'];
const CATEGORIES = ['basic', 'data', 'feedback', 'form', 'layout', 'navigation', 'other'];
const md = new MarkdownIt({ html: true, linkify: false, typographer: false });
for (const name of CONTAINERS) md.use(markdownItContainer, name);

const warnings = [];
const warn = (message) => warnings.push(message);
const hant = OpenCC.Converter({ from: 'cn', to: 'tw' });

function stripFrontmatter(source) {
  if (!source.startsWith('---')) return source;
  const end = source.indexOf('\n---', 3);
  if (end === -1) return source;
  return source.slice(end + 4).replace(/^\s*\n/, '');
}

function truncate(text, max) {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function plain(spans) {
  return (spans || []).map((span) => span.text || '').join('');
}

function convertText(text) {
  return hant(String(text || ''));
}

function pushSpan(spans, span) {
  if (!span.text) return;
  const next = { text: span.text };
  if (span.code) next.code = true;
  if (span.bold) next.bold = true;
  if (span.italic) next.italic = true;
  if (span.href) next.href = span.href;
  const last = spans[spans.length - 1];
  if (
    last &&
    !last.code &&
    !next.code &&
    !!last.bold === !!next.bold &&
    !!last.italic === !!next.italic &&
    (last.href || '') === (next.href || '')
  ) {
    last.text += next.text;
    return;
  }
  spans.push(next);
}

function parseInline(children) {
  const spans = [];
  const state = { bold: 0, italic: 0, href: '' };
  for (const child of children || []) {
    switch (child.type) {
      case 'text':
        pushSpan(spans, { text: child.content, bold: state.bold > 0, italic: state.italic > 0, href: state.href });
        break;
      case 'softbreak':
      case 'hardbreak':
        pushSpan(spans, { text: '\n', bold: state.bold > 0, italic: state.italic > 0, href: state.href });
        break;
      case 'strong_open':
        state.bold += 1;
        break;
      case 'strong_close':
        state.bold = Math.max(0, state.bold - 1);
        break;
      case 'em_open':
        state.italic += 1;
        break;
      case 'em_close':
        state.italic = Math.max(0, state.italic - 1);
        break;
      case 'code_inline':
        pushSpan(spans, { text: child.content, code: true });
        break;
      case 'link_open':
        state.href = child.attrGet('href') || '';
        break;
      case 'link_close':
        state.href = '';
        break;
      case 'image':
        pushSpan(spans, { text: child.content || child.attrGet('alt') || '' });
        break;
      case 'html_inline': {
        const text = String(child.content || '')
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]+>/g, '');
        if (text) pushSpan(spans, { text, bold: state.bold > 0, italic: state.italic > 0, href: state.href });
        break;
      }
      default:
        if (child.content && !String(child.type || '').endsWith('_open') && !String(child.type || '').endsWith('_close')) {
          pushSpan(spans, { text: child.content, bold: state.bold > 0, italic: state.italic > 0, href: state.href });
        }
    }
  }
  return spans;
}

function findClose(tokens, start, end, openType, closeType) {
  let level = 1;
  for (let i = start + 1; i < end; i += 1) {
    if (tokens[i].type === openType) level += 1;
    else if (tokens[i].type === closeType) {
      level -= 1;
      if (level === 0) return i;
    }
  }
  return end;
}

function parseList(tokens, start, end, ordered) {
  const items = [];
  let i = start;
  while (i < end) {
    if (tokens[i].type === 'list_item_open') {
      const close = findClose(tokens, i, end, 'list_item_open', 'list_item_close');
      const inner = parseBlocks(tokens, i + 1, close);
      const paragraph = inner.find((block) => block.type === 'paragraph');
      items.push({
        spans: paragraph ? paragraph.spans : [],
        blocks: inner.filter((block) => block !== paragraph),
      });
      i = close + 1;
    } else {
      i += 1;
    }
  }
  return { type: 'list', ordered, items };
}

function parseTable(tokens, start, end) {
  const head = [];
  const rows = [];
  let current = null;
  let inHead = false;
  for (let i = start + 1; i < end; i += 1) {
    const token = tokens[i];
    if (token.type === 'thead_open') inHead = true;
    else if (token.type === 'thead_close') inHead = false;
    else if (token.type === 'tr_open') current = [];
    else if (token.type === 'tr_close') {
      if (current) (inHead ? head : rows).push(current);
      current = null;
    } else if (token.type === 'inline' && current) {
      current.push(parseInline(token.children));
    }
  }
  return { type: 'table', head, rows };
}

function parseAttrs(text) {
  const attrs = {};
  const re = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match = re.exec(text);
  while (match) {
    attrs[match[1]] = match[2] !== undefined ? match[2] : match[3];
    match = re.exec(text);
  }
  return attrs;
}

function htmlText(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseHtmlBlock(html) {
  const blocks = [];
  const demoMatches = html.match(/<h5-demo\b[^>]*\/?>/gi) || [];
  for (const tag of demoMatches) {
    const attrs = parseAttrs(tag);
    if (attrs.src) blocks.push({ type: 'demo', src: attrs.src, title: attrs.title || '' });
  }
  const imgMatches = html.match(/<img\b[^>]*\/?>/gi) || [];
  for (const tag of imgMatches) {
    const attrs = parseAttrs(tag);
    if (attrs.src) blocks.push({ type: 'image', src: attrs.src, alt: attrs.alt || '' });
  }
  if (blocks.length) return blocks;
  if (/<style\b/i.test(html)) return [];
  if (/<Changelog\b/i.test(html)) {
    // VitePress 自定义组件，站点里直接忽略标签，保留后面的 Markdown 正文。
    return [];
  }
  const text = htmlText(html);
  if (text) return [{ type: 'paragraph', spans: [{ text }] }];
  return [];
}

function parseBlocks(tokens, start, end) {
  const blocks = [];
  let i = start;
  while (i < end) {
    const token = tokens[i];
    switch (token.type) {
      case 'heading_open': {
        const inline = tokens[i + 1];
        const level = Number(String(token.tag || 'h2').slice(1));
        const spans = inline && inline.type === 'inline' ? parseInline(inline.children) : [];
        blocks.push({ type: 'heading', level, id: `h-${blocks.filter((block) => block.type === 'heading').length}`, spans });
        i += 3;
        break;
      }
      case 'paragraph_open': {
        const inline = tokens[i + 1];
        const spans = inline && inline.type === 'inline' ? parseInline(inline.children) : [];
        if (spans.length) blocks.push({ type: 'paragraph', spans });
        i += 3;
        break;
      }
      case 'bullet_list_open':
      case 'ordered_list_open': {
        const ordered = token.type === 'ordered_list_open';
        const closeType = ordered ? 'ordered_list_close' : 'bullet_list_close';
        const close = findClose(tokens, i, end, token.type, closeType);
        blocks.push(parseList(tokens, i, close, ordered));
        i = close + 1;
        break;
      }
      case 'fence':
      case 'code_block': {
        const info = String(token.info || '').trim().split(/\s+/)[0] || '';
        blocks.push({ type: 'code', lang: info, code: String(token.content || '').replace(/\n$/, '') });
        i += 1;
        break;
      }
      case 'table_open': {
        const close = findClose(tokens, i, end, 'table_open', 'table_close');
        blocks.push(parseTable(tokens, i, close));
        i = close + 1;
        break;
      }
      case 'blockquote_open': {
        const close = findClose(tokens, i, end, 'blockquote_open', 'blockquote_close');
        blocks.push({ type: 'quote', blocks: parseBlocks(tokens, i + 1, close) });
        i = close + 1;
        break;
      }
      case 'html_block': {
        blocks.push(...parseHtmlBlock(token.content));
        i += 1;
        break;
      }
      case 'hr':
        blocks.push({ type: 'hr' });
        i += 1;
        break;
      case 'inline': {
        const spans = parseInline(token.children);
        if (spans.length) blocks.push({ type: 'paragraph', spans });
        i += 1;
        break;
      }
      default: {
        if (String(token.type).startsWith('container_') && String(token.type).endsWith('_open')) {
          const name = String(token.type).replace('container_', '').replace('_open', '');
          const close = findClose(tokens, i, end, token.type, `container_${name}_close`);
          const info = String(token.info || '').trim();
          const title = info.slice(name.length).trim();
          blocks.push({
            type: 'callout',
            kind: CONTAINERS.includes(name) ? name : 'info',
            title,
            blocks: parseBlocks(tokens, i + 1, close),
          });
          i = close + 1;
        } else {
          i += 1;
        }
      }
    }
  }
  return blocks;
}

function extractMeta(blocks, fallbackTitle) {
  const h1Index = blocks.findIndex((block) => block.type === 'heading' && block.level === 1);
  const h1 = h1Index >= 0 ? blocks[h1Index] : null;
  const title = h1 ? plain(h1.spans) : fallbackTitle;
  let description = '';
  for (let i = h1Index >= 0 ? h1Index + 1 : 0; i < blocks.length; i += 1) {
    if (blocks[i].type === 'paragraph') {
      description = plain(blocks[i].spans);
      break;
    }
  }
  return {
    title,
    description: truncate(description, 140),
    blocks: blocks.filter((block) => !(block.type === 'heading' && block.level === 1)),
  };
}

function collectToc(blocks) {
  return blocks
    .filter((block) => block.type === 'heading' && (block.level === 2 || block.level === 3))
    .map((block) => ({ id: block.id, level: block.level, text: plain(block.spans) }));
}

function convertSpans(spans) {
  return (spans || []).map((span) => (span.code ? span : { ...span, text: convertText(span.text) }));
}

function convertBlocks(blocks) {
  return (blocks || []).map((block) => {
    switch (block.type) {
      case 'heading':
      case 'paragraph':
        return { ...block, spans: convertSpans(block.spans) };
      case 'list':
        return {
          ...block,
          items: block.items.map((item) => ({
            spans: convertSpans(item.spans),
            blocks: convertBlocks(item.blocks),
          })),
        };
      case 'table':
        return {
          ...block,
          head: block.head.map((row) => row.map((cell) => convertSpans(cell))),
          rows: block.rows.map((row) => row.map((cell) => convertSpans(cell))),
        };
      case 'callout':
        return { ...block, title: convertText(block.title), blocks: convertBlocks(block.blocks) };
      case 'quote':
        return { ...block, blocks: convertBlocks(block.blocks) };
      case 'demo':
        return { ...block, title: convertText(block.title) };
      case 'image':
        return { ...block, alt: convertText(block.alt) };
      case 'note':
        return { ...block, text: convertText(block.text) };
      case 'code':
        return block;
      default:
        return block;
    }
  });
}

function parseMarkdown(source, fallbackTitle) {
  const tokens = md.parse(stripFrontmatter(source), {});
  const blocks = parseBlocks(tokens, 0, tokens.length);
  const meta = extractMeta(blocks, fallbackTitle);
  return {
    title: meta.title,
    description: meta.description,
    blocks: meta.blocks,
    toc: collectToc(meta.blocks),
  };
}

function deriveEnglishTitle(zhTitle, slug) {
  if (MANIFEST.componentTitleEn[slug]) return MANIFEST.componentTitleEn[slug];
  const match = String(zhTitle || '').match(/^([A-Za-z][A-Za-z0-9-]*)/);
  return match ? match[1] : slug;
}

function categoryEnglishDescription(name, category) {
  const label = {
    basic: 'basic',
    data: 'data display',
    feedback: 'feedback',
    form: 'form',
    layout: 'layout',
    navigation: 'navigation',
    other: 'utility',
  }[category] || 'utility';
  return `${name} is a ${label} component for uni-app x.`;
}

function normalizeCategory(value) {
  return CATEGORIES.includes(value) ? value : 'other';
}

function detectCategory(slug, source) {
  const match = String(source || '').match(/<h5-demo[^>]*src=["'](?:pages-template\/components|pages)\/([^/"']+)\//i);
  if (match) return normalizeCategory(match[1]);
  return normalizeCategory(MANIFEST.componentCategoryFallback[slug] || 'other');
}

function detectDemo(source) {
  const match = String(source || '').match(/<h5-demo[^>]*src=["']([^"']+)["']/i);
  return match ? match[1] : '';
}

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function buildGuide(lang, slug, source, parsedHans) {
  const translated = path.join(DOCS_DIR, 'i18n', 'en', 'guide', `${slug}.md`);
  const meta = MANIFEST.guideMeta[slug] || {};
  if (lang === 'zh-Hans') {
    return { ...parsedHans, fallback: false };
  }
  if (lang === 'zh-Hant') {
    return {
      title: convertText(parsedHans.title),
      description: convertText(parsedHans.description),
      blocks: convertBlocks(parsedHans.blocks),
      toc: parsedHans.toc.map((item) => ({ ...item, text: convertText(item.text) })),
      fallback: false,
    };
  }
  if (fs.existsSync(translated)) {
    const parsed = parseMarkdown(read(translated), meta.enTitle || slug);
    return { ...parsed, fallback: false };
  }
  return {
    title: meta.enTitle || parsedHans.title,
    description: meta.enDescription || parsedHans.description,
    blocks: [],
    toc: [],
    fallback: true,
  };
}

function buildComponent(lang, slug, source, parsedHans) {
  if (lang === 'zh-Hans') return { ...parsedHans, fallback: false };
  if (lang === 'zh-Hant') {
    return {
      title: convertText(parsedHans.title),
      description: convertText(parsedHans.description),
      blocks: convertBlocks(parsedHans.blocks),
      toc: parsedHans.toc.map((item) => ({ ...item, text: convertText(item.text) })),
      fallback: false,
    };
  }
  const name = deriveEnglishTitle(parsedHans.title, slug);
  const category = detectCategory(slug, source);
  return {
    title: name,
    description: categoryEnglishDescription(name, category),
    blocks: [],
    toc: [],
    fallback: true,
  };
}

function collectText(blocks) {
  const parts = [];
  const walk = (items) => {
    for (const block of items) {
      if (block.type === 'heading' || block.type === 'paragraph') parts.push(plain(block.spans));
      else if (block.type === 'list') {
        for (const item of block.items) {
          parts.push(plain(item.spans));
          walk(item.blocks);
        }
      } else if (block.type === 'callout') {
        if (block.title) parts.push(block.title);
        walk(block.blocks);
      } else if (block.type === 'quote') walk(block.blocks);
      else if (block.type === 'table') {
        for (const row of [...block.head, ...block.rows]) {
          for (const cell of row) parts.push(plain(cell));
        }
      } else if (block.type === 'note') parts.push(block.text);
    }
  };
  walk(blocks);
  return truncate(parts.filter(Boolean).join(' '), 320);
}

function js(value, pretty = false) {
  // 文档里的代码示例可能包含 // #ifdef / // #endif。
  // uni-app x 的条件编译预处理器不区分字符串，会把它们当成真实指令；
  // 用 \u0023 转义 #，运行时仍渲染为 #。
  return JSON.stringify(value, null, pretty ? 2 : 0).replace(
    /#(ifdef|ifndef|endif|else|elif)\b/g,
    '\\u0023$1',
  );
}

function output(file, content, results) {
  const next = `${content}\n`;
  results.push({ file, content: next });
}

function main() {
  const guideItems = [];
  const componentItems = [];
  const docs = { 'zh-Hans': {}, 'zh-Hant': {}, en: {} };
  const search = { 'zh-Hans': [], 'zh-Hant': [], en: [] };

  const guideOrder = MANIFEST.guideOrder || [];
  const groupOf = {};
  for (const group of MANIFEST.guideGroups || []) {
    for (const slug of group.slugs || []) groupOf[slug] = group.id;
  }

  for (const slug of guideOrder) {
    const file = path.join(DOCS_DIR, 'guide', `${slug}.md`);
    if (!fs.existsSync(file)) {
      warn(`缺少指南文件：${file}`);
      continue;
    }
    const source = read(file);
    const parsedHans = parseMarkdown(source, slug);
    const docSlug = `guide-${slug}`;
    for (const lang of ['zh-Hans', 'zh-Hant', 'en']) {
      const doc = buildGuide(lang, slug, source, parsedHans);
      docs[lang][docSlug] = { slug: docSlug, ...doc };
      const searchDoc = doc.fallback ? docs['zh-Hans'][docSlug] : doc;
      search[lang].push({
        slug: docSlug,
        title: doc.title,
        headings: doc.toc.map((item) => item.text),
        text: collectText(searchDoc.blocks),
      });
    }
    guideItems.push({
      slug: docSlug,
      sourceSlug: slug,
      group: groupOf[slug] || 'start',
      order: guideOrder.indexOf(slug),
      title: {
        'zh-Hans': docs['zh-Hans'][docSlug].title,
        'zh-Hant': docs['zh-Hant'][docSlug].title,
        en: docs.en[docSlug].title,
      },
      description: {
        'zh-Hans': docs['zh-Hans'][docSlug].description,
        'zh-Hant': docs['zh-Hant'][docSlug].description,
        en: docs.en[docSlug].description,
      },
    });
  }

  const componentFiles = fs
    .readdirSync(path.join(DOCS_DIR, 'components'))
    .filter((name) => name.endsWith('.md'))
    .map((name) => path.join(DOCS_DIR, 'components', name))
    .sort();

  for (const file of componentFiles) {
    const slug = path.basename(file, '.md');
    const source = read(file);
    const parsedHans = parseMarkdown(source, slug);
    const category = detectCategory(slug, source);
    const demo = detectDemo(source);
    for (const lang of ['zh-Hans', 'zh-Hant', 'en']) {
      const doc = buildComponent(lang, slug, source, parsedHans);
      docs[lang][slug] = { slug, ...doc };
      const searchDoc = doc.fallback ? docs['zh-Hans'][slug] : doc;
      search[lang].push({
        slug,
        title: doc.title,
        headings: doc.toc.map((item) => item.text),
        text: collectText(searchDoc.blocks),
      });
    }
    componentItems.push({
      slug,
      category,
      demo,
      order: componentItems.length,
      title: {
        'zh-Hans': docs['zh-Hans'][slug].title,
        'zh-Hant': docs['zh-Hant'][slug].title,
        en: docs.en[slug].title,
      },
      description: {
        'zh-Hans': docs['zh-Hans'][slug].description,
        'zh-Hant': docs['zh-Hant'][slug].description,
        en: docs.en[slug].description,
      },
    });
  }

  const categories = MANIFEST.componentCategoryOrder.map((id) => ({
    id,
    count: componentItems.filter((item) => item.category === id).length,
  }));

  const catalog = {
    counts: { guides: guideItems.length, components: componentItems.length },
    guides: guideItems,
    components: componentItems,
    categories,
    guideGroups: MANIFEST.guideGroups,
  };

  const results = [];
  output(
    CATALOG_FILE,
    `// 由 .agents/tools/docs/build-docs.mjs 生成，请勿手改。\nexport const DOC_CATALOG = ${js(catalog, true)};`,
    results,
  );
  for (const lang of ['zh-Hans', 'zh-Hant', 'en']) {
    const name = { 'zh-Hans': 'zhHans', 'zh-Hant': 'zhHant', en: 'en' }[lang];
    output(
      path.join(DATA_DIR, `${name}.js`),
      `// 由 .agents/tools/docs/build-docs.mjs 生成，请勿手改。\nexport const DOCS = ${js(docs[lang])};`,
      results,
    );
    output(
      path.join(DATA_DIR, `search-${name}.js`),
      `// 由 .agents/tools/docs/build-docs.mjs 生成，请勿手改。\nexport const SEARCH_INDEX = ${js(search[lang])};`,
      results,
    );
  }

  let changed = 0;
  for (const item of results) {
    const exists = fs.existsSync(item.file);
    const current = exists ? read(item.file) : '';
    if (current === item.content) continue;
    changed += 1;
    if (CHECK) {
      console.error(`  DIFF  ${path.relative(ROOT, item.file)}`);
    } else {
      fs.mkdirSync(path.dirname(item.file), { recursive: true });
      fs.writeFileSync(item.file, item.content, 'utf8');
      console.log(`  WRITE ${path.relative(ROOT, item.file)}`);
    }
  }

  if (warnings.length) {
    for (const message of warnings) console.warn(`  WARN  ${message}`);
  }

  if (CHECK) {
    if (changed) {
      console.error(`DOCS DATA CHECK: FAIL（${changed} 个文件需要重新生成）`);
      process.exit(1);
    }
    console.log('DOCS DATA CHECK: PASS');
    return;
  }

  console.log(`DOCS DATA: ${guideItems.length} 篇指南，${componentItems.length} 个组件，${changed} 个文件更新`);
}

main();
