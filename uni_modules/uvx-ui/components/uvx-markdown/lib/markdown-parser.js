// uvx-markdown 运行时解析器（GFM 子集）
// 输出结构与文档站构建期的 Block JSON 保持一致，便于共用渲染器。
import { highlightCode } from './highlight-runtime.js';

const MAX_DEPTH = 24;

export function parseMarkdown(source, options) {
  const opts = options || {};
  const normalized = String(source == null ? '' : source).replace(/\r\n?/g, '\n');
  const extracted = extractReferences(normalized.split('\n'));
  const lines = extracted.lines;
  const footnoteOrder = [];
  const references = extracted.references;
  // 脚注定义与引用顺序挂在 references 上，parseInline 的所有调用点都能拿到。
  references.__footnotes__ = extracted.footnotes;
  references.__order__ = footnoteOrder;
  const state = {
    lines,
    options: opts,
    slugCounts: {},
    references,
    footnotes: extracted.footnotes,
    footnoteOrder,
  };
  const blocks = parseBlocks(state, 0, lines.length, 0);
  const footnotes = buildFootnotes(state);
  if (footnotes.length) blocks.push({ type: 'footnotes', items: footnotes });
  const keyed = assignKeys(blocks, { value: 0 });
  return { blocks: keyed, toc: collectToc(keyed), footnotes };
}

function extractReferences(lines) {
  const references = {};
  const footnotes = {};
  const kept = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const footnote = /^ {0,3}\[\^([^\]\s]+)\]:\s*(.*)$/.exec(line);
    if (footnote) {
      const id = footnote[1];
      const parts = [footnote[2] || ''];
      let j = i + 1;
      while (j < lines.length) {
        const next = lines[j];
        if (isBlank(next)) {
          let k = j + 1;
          while (k < lines.length && isBlank(lines[k])) k += 1;
          if (k < lines.length && countIndent(lines[k]) >= 4) {
            parts.push('');
            j = k;
            continue;
          }
          break;
        }
        if (countIndent(next) < 4) break;
        parts.push(stripCodeIndent(next));
        j += 1;
      }
      footnotes[id] = { id, text: parts.join('\n').trim() };
      i = j - 1;
      continue;
    }
    const match = /^ {0,3}\[([^\]]+)\]:\s*(\S+)(?:\s+("[^"]*"|'[^']*'|\([^)]*\)))?\s*$/.exec(line);
    if (match) {
      const label = match[1].trim().toLowerCase();
      let title = match[3] || '';
      if (title.length > 1) title = title.slice(1, -1);
      references[label] = { href: match[2], title };
      continue;
    }
    kept.push(line);
  }
  return { lines: kept, references, footnotes };
}

const COMPLEX_MATH_PATTERN = /\\begin\{|\\end\{|\\tag\{|\\displaystyle|\\substack|\\overbrace|\\underbrace|\\\\/;

function isComplexInlineMath(tex) {
  const value = String(tex || '');
  if (value.length > 80) return true;
  return COMPLEX_MATH_PATTERN.test(value);
}

function buildFootnotes(state) {
  const items = [];
  const seen = {};
  for (let index = 0; index < state.footnoteOrder.length; index += 1) {
    const id = state.footnoteOrder[index];
    if (seen[id]) continue;
    seen[id] = true;
    const def = state.footnotes[id];
    if (!def) continue;
    const spans = parseInline(def.text, state.options, 0, {}, 0, state.references);
    items.push({ id, index: items.length + 1, anchor: 'fn-' + slugify(id), spans });
  }
  return items;
}

export function assignKeys(blocks, counter) {
  return (blocks || []).map((block) => {
    block.k = counter.value;
    counter.value += 1;
    if (block.type === 'list') {
      block.items = (block.items || []).map((item) => {
        item.k = counter.value;
        counter.value += 1;
        if (item.blocks && item.blocks.length) item.blocks = assignKeys(item.blocks, counter);
        return item;
      });
    } else if ((block.type === 'callout' || block.type === 'quote') && block.blocks) {
      block.blocks = assignKeys(block.blocks, counter);
    }
    return block;
  });
}

function parseBlocks(state, start, end, depth) {
  const lines = state.lines;
  const blocks = [];
  let i = start;
  if (depth > MAX_DEPTH) return blocks;

  while (i < end) {
    const line = lines[i];
    if (isBlank(line)) {
      i += 1;
      continue;
    }

    if (isIndentedCode(line)) {
      const codeLines = [];
      let j = i;
      while (j < end) {
        if (isBlank(lines[j])) {
          codeLines.push('');
          j += 1;
          continue;
        }
        if (!isIndentedCode(lines[j])) break;
        codeLines.push(stripCodeIndent(lines[j]));
        j += 1;
      }
      while (codeLines.length > 0 && codeLines[codeLines.length - 1] === '') codeLines.pop();
      const code = codeLines.join('\n');
      const block = { type: 'code', lang: '', code };
      if (state.options.highlight !== false) {
        const tokens = highlightCode(code, '');
        if (tokens) block.tokens = tokens;
      }
      blocks.push(block);
      i = j;
      continue;
    }

    const fence = matchFence(line);
    if (fence) {
      let j = i + 1;
      const codeLines = [];
      while (j < end) {
        if (isClosingFence(lines[j], fence.char, fence.len)) {
          j += 1;
          break;
        }
        codeLines.push(lines[j]);
        j += 1;
      }
      const code = codeLines.join('\n');
      if (fence.lang === 'mermaid') {
        blocks.push({ type: 'mermaid', code });
      } else if (fence.lang === 'math' || fence.lang === 'latex' || fence.lang === 'katex' || fence.lang === 'tex') {
        blocks.push({ type: 'math', tex: code.trim() });
      } else {
        const block = { type: 'code', lang: fence.lang, code };
        if (state.options.highlight !== false) {
          const tokens = highlightCode(code, fence.lang);
          if (tokens) block.tokens = tokens;
        }
        blocks.push(block);
      }
      i = j;
      continue;
    }

    const mathFence = matchMathFence(line);
    if (mathFence) {
      let tex = mathFence.tex;
      let j = i + 1;
      if (!mathFence.closed) {
        const collected = [];
        if (tex) collected.push(tex);
        while (j < end) {
          const close = /^(.*?)\s*\$\$\s*$/.exec(lines[j]);
          if (close) {
            if (close[1].trim()) collected.push(close[1].trim());
            j += 1;
            break;
          }
          collected.push(lines[j]);
          j += 1;
        }
        tex = collected.join('\n');
      }
      blocks.push({ type: 'math', tex: tex.trim() });
      i = j;
      continue;
    }

    const heading = matchHeading(line);
    if (heading) {
      const spans = parseInline(heading.text, state.options, 0, {}, depth, state.references);
      const id = uniqueSlug(state, plainText(spans));
      blocks.push({ type: 'heading', level: heading.level, id, spans });
      i += 1;
      continue;
    }

    if (matchHr(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    if (isClosingCallout(line)) {
      i += 1;
      continue;
    }

    const callout = matchCallout(line);
    if (callout) {
      const body = [];
      let j = i + 1;
      let level = 1;
      while (j < end) {
        if (isClosingCallout(lines[j])) {
          level -= 1;
          if (level === 0) break;
        } else if (matchCallout(lines[j])) {
          level += 1;
        }
        body.push(lines[j]);
        j += 1;
      }
      if (j < end) j += 1;
      const inner = parseBlocks({ ...state, lines: body }, 0, body.length, depth + 1);
      blocks.push({ type: 'callout', kind: callout.kind, title: callout.title, blocks: inner });
      i = j;
      continue;
    }

    if (matchQuote(line)) {
      const quoteLines = [];
      while (i < end) {
        const quoted = matchQuote(lines[i]);
        if (!quoted) break;
        quoteLines.push(quoted);
        i += 1;
      }
      while (i < end && !isBlank(lines[i]) && !startsBlock(lines, i, end)) {
        quoteLines.push(lines[i]);
        i += 1;
      }
      const inner = parseBlocks({ ...state, lines: quoteLines }, 0, quoteLines.length, depth + 1);
      blocks.push({ type: 'quote', blocks: inner });
      continue;
    }

    const marker = matchListMarker(line);
    if (marker) {
      const list = parseList(state, i, end, depth);
      blocks.push(list.block);
      i = list.next;
      continue;
    }

    if (isTableStart(lines, i, end)) {
      const table = parseTable(state, i, end);
      blocks.push(table.block);
      i = table.next;
      continue;
    }

    const setext = i + 1 < end ? setextLevel(lines[i + 1]) : 0;
    if (setext > 0 && !startsBlock(lines, i, end)) {
      const spans = parseInline(line, state.options, 0, {}, depth, state.references);
      const id = uniqueSlug(state, plainText(spans));
      blocks.push({ type: 'heading', level: setext, id, spans });
      i += 2;
      continue;
    }

    const paragraph = [];
    while (i < end && !isBlank(lines[i]) && !startsBlock(lines, i, end)) {
      paragraph.push(lines[i]);
      i += 1;
    }
    if (paragraph.length === 0) {
      // 理论上不会走到这里；避免死循环。
      i += 1;
      continue;
    }
    const spans = parseInline(paragraph.join('\n'), state.options, 0, {}, depth, state.references);
    const paragraphBlocks = spansToBlocks(spans);
    for (const block of paragraphBlocks) blocks.push(block);
  }

  return blocks;
}

function parseList(state, start, end, depth) {
  const lines = state.lines;
  const first = matchListMarker(lines[start]);
  const ordered = first.ordered;
  const baseIndent = first.indent;
  const startNumber = ordered ? parseInt(first.marker, 10) : 1;
  const items = [];
  let i = start;

  while (i < end) {
    const marker = matchListMarker(lines[i]);
    if (!marker || marker.indent !== baseIndent || marker.ordered !== ordered) break;

    const markerWidth = marker.contentStart;
    const contentLines = [marker.content];
    i += 1;

    while (i < end) {
      const line = lines[i];
      if (isBlank(line)) {
        let j = i + 1;
        while (j < end && isBlank(lines[j])) j += 1;
        if (j >= end) {
          i = j;
          break;
        }
        const nextMarker = matchListMarker(lines[j]);
        if (nextMarker && nextMarker.indent === baseIndent && nextMarker.ordered === ordered) {
          i = j;
          break;
        }
        if (countIndent(lines[j]) < markerWidth) {
          i = j;
          break;
        }
        contentLines.push('');
        i += 1;
        continue;
      }

      const nextMarker = matchListMarker(line);
      if (nextMarker && nextMarker.indent === baseIndent) break;

      const indent = countIndent(line);
      if (indent < markerWidth) {
        if (startsBlock(lines, i, end)) break;
        contentLines.push(line);
        i += 1;
        continue;
      }

      contentLines.push(stripIndent(line, markerWidth));
      i += 1;
    }

    const inner = parseBlocks({ ...state, lines: contentLines }, 0, contentLines.length, depth + 1);
    let spans = [];
    let itemBlocks = inner;
    if (inner.length > 0 && inner[0].type === 'paragraph') {
      spans = inner[0].spans || [];
      itemBlocks = inner.slice(1);
    }

    let checked = null;
    if (spans.length > 0) {
      const firstSpan = spans[0];
      const match = /^\[([ xX])\]\s+/.exec(firstSpan.text || '');
      if (match) {
        checked = match[1] !== ' ';
        const rest = String(firstSpan.text || '').slice(match[0].length);
        const nextSpans = [];
        if (rest) nextSpans.push({ ...firstSpan, text: rest });
        for (let s = 1; s < spans.length; s += 1) nextSpans.push(spans[s]);
        spans = nextSpans;
      }
    }

    const item = { spans, blocks: itemBlocks };
    if (checked !== null) item.checked = checked;
    items.push(item);
  }

  const block = { type: 'list', ordered, items };
  if (ordered && startNumber !== 1) block.start = startNumber;
  return { block, next: i };
}

function parseTable(state, start, end) {
  const lines = state.lines;
  const head = [parseTableRow(lines[start], state.options, state.references)];
  const separator = splitTableRow(lines[start + 1]);
  const aligns = [];
  for (const cell of separator) {
    const value = String(cell || '').trim();
    if (value.charAt(0) === ':' && value.charAt(value.length - 1) === ':') aligns.push('center');
    else if (value.charAt(value.length - 1) === ':') aligns.push('right');
    else if (value.charAt(0) === ':') aligns.push('left');
    else aligns.push('');
  }

  const rows = [];
  let i = start + 2;
  while (i < end && !isBlank(lines[i]) && lines[i].indexOf('|') > -1) {
    rows.push(parseTableRow(lines[i], state.options, state.references));
    i += 1;
  }

  return { block: { type: 'table', head, rows, aligns }, next: i };
}

function parseTableRow(line, options, references) {
  const cells = splitTableRow(line);
  const result = [];
  for (const cell of cells) {
    result.push(parseInline(cell, options, 0, {}, 0, references));
  }
  return result;
}

function splitTableRow(line) {
  let text = String(line || '').trim();
  if (text.charAt(0) === '|') text = text.slice(1);
  if (text.charAt(text.length - 1) === '|') text = text.slice(0, -1);
  const cells = [];
  let buffer = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charAt(i);
    if (ch === '\\' && i + 1 < text.length && text.charAt(i + 1) === '|') {
      buffer += '|';
      i += 1;
      continue;
    }
    if (ch === '|') {
      cells.push(buffer.trim());
      buffer = '';
      continue;
    }
    buffer += ch;
  }
  cells.push(buffer.trim());
  return cells;
}

function parseInline(text, options, depth, style, blockDepth, references) {
  const spans = [];
  const base = style || {};
  if (depth > MAX_DEPTH || blockDepth > MAX_DEPTH) {
    pushSpan(spans, text, base);
    return spans;
  }

  let buffer = '';
  let i = 0;
  const flush = () => {
    if (!buffer) return;
    pushSpan(spans, buffer, base);
    buffer = '';
  };

  while (i < text.length) {
    const ch = text.charAt(i);

    if (ch === '\\' && i + 1 < text.length) {
      const next = text.charAt(i + 1);
      if ('\\`*{}[]()#+-.!_>~|$'.indexOf(next) > -1) {
        buffer += next;
        i += 2;
        continue;
      }
    }

    if (ch === '`') {
      const code = readCodeSpan(text, i);
      if (code) {
        flush();
        pushSpan(spans, code.text, { ...base, code: true });
        i = code.next;
        continue;
      }
    }

    if (ch === '$' && !base.href) {
      const math = readInlineMath(text, i);
      if (math) {
        flush();
        pushSpan(spans, texToUnicode(math.tex), { ...base, math: true, tex: math.tex });
        i = math.next;
        continue;
      }
    }

    if (ch === '[' && text.charAt(i + 1) === '^' && !base.href) {
      const note = readFootnoteRef(text, i, references);
      if (note) {
        flush();
        pushSpan(spans, String(note.index), {
          ...base,
          footnote: true,
          footnoteId: note.id,
          footnoteIndex: note.index,
          anchor: note.anchor,
        });
        i = note.next;
        continue;
      }
    }

    if (ch === '!' && text.charAt(i + 1) === '[') {
      const image = readLink(text, i + 1, references);
      if (image) {
        flush();
        pushSpan(spans, image.label, { ...base, image: sanitizeImageSrc(image.href) });
        i = image.next;
        continue;
      }
    }

    if (ch === '[' && !base.href) {
      const link = readLink(text, i, references);
      if (link) {
        flush();
        const href = sanitizeHref(link.href);
        if (!href) {
          const plain = parseInline(link.label, options, depth + 1, base, blockDepth, references);
          for (const span of plain) spans.push(span);
        } else {
          const inner = parseInline(link.label, options, depth + 1, { ...base, href }, blockDepth, references);
          for (const span of inner) spans.push(span);
        }
        i = link.next;
        continue;
      }
    }

    if (ch === '<') {
      const autolink = readAutolink(text, i);
      if (autolink) {
        flush();
        pushSpan(spans, autolink.text, { ...base, href: sanitizeHref(autolink.href) });
        i = autolink.next;
        continue;
      }
      if (!options.allowHtml) {
        const endTag = text.indexOf('>', i + 1);
        if (endTag > -1) {
          i = endTag + 1;
          continue;
        }
      }
    }

    if (!base.href) {
      const auto = readAutoLinkLiteral(text, i);
      if (auto) {
        flush();
        pushSpan(spans, auto.text, { ...base, href: sanitizeHref(auto.href) });
        i = auto.next;
        continue;
      }
    }

    if (ch === '&') {
      const entity = readEntity(text, i);
      if (entity) {
        buffer += entity.text;
        i = entity.next;
        continue;
      }
    }

    if (ch === '\n') {
      let hard = false;
      if (buffer.slice(-2) === '  ' || buffer.slice(-1) === '\\') {
        hard = true;
        buffer = buffer.replace(/[ ]+$/, '').replace(/\\$/, '');
      }
      flush();
      pushSpan(spans, hard ? '\n' : ' ', base);
      i += 1;
      continue;
    }

    if (ch === '*' || ch === '_') {
      const run = countDelimiterRun(text, i, ch);
      const prev = i > 0 ? text.charAt(i - 1) : '';
      const after = text.charAt(i + run);
      if (ch === '_' && isWordChar(prev) && isWordChar(after)) {
        buffer += ch;
        i += 1;
        continue;
      }

      if (run >= 3) {
        const close = findDelimiterRun(text, i + 3, ch, 3);
        if (close > -1) {
          flush();
          const inner = parseInline(text.slice(i + 3, close), options, depth + 1, { ...base, bold: true, italic: true }, blockDepth, references);
          for (const span of inner) spans.push(span);
          i = close + 3;
          continue;
        }
      }

      if (run >= 2) {
        const close = findDelimiterRun(text, i + 2, ch, 2);
        if (close > -1) {
          flush();
          const inner = parseInline(text.slice(i + 2, close), options, depth + 1, { ...base, bold: true }, blockDepth, references);
          for (const span of inner) spans.push(span);
          i = close + 2;
          continue;
        }
      }

      const close = findDelimiterRun(text, i + 1, ch, 1);
      if (close > -1) {
        flush();
        const inner = parseInline(text.slice(i + 1, close), options, depth + 1, { ...base, italic: true }, blockDepth, references);
        for (const span of inner) spans.push(span);
        i = close + 1;
        continue;
      }
    }

    if (ch === '~' && text.charAt(i + 1) === '~') {
      const close = findDelimiter(text, i + 2, '~~');
      if (close > -1) {
        flush();
        const inner = parseInline(text.slice(i + 2, close), options, depth + 1, { ...base, strike: true }, blockDepth, references);
        for (const span of inner) spans.push(span);
        i = close + 2;
        continue;
      }
    }

    buffer += ch;
    i += 1;
  }

  flush();
  return spans;
}

function readCodeSpan(text, start) {
  let count = 0;
  while (start + count < text.length && text.charAt(start + count) === '`') count += 1;
  let fence = '';
  for (let i = 0; i < count; i += 1) fence += '`';
  const end = text.indexOf(fence, start + count);
  if (end === -1) return null;
  let content = text.slice(start + count, end);
  if (content.length > 2 && content.charAt(0) === ' ' && content.charAt(content.length - 1) === ' ') {
    content = content.slice(1, -1);
  }
  return { text: content, next: end + count };
}

function readInlineMath(text, start) {
  const first = text.charAt(start + 1);
  if (!first || first === '$' || /\s/.test(first)) return null;
  let i = start + 1;
  while (i < text.length) {
    const ch = text.charAt(i);
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '\n') return null;
    if (ch === '$') {
      const content = text.slice(start + 1, i);
      if (!content || /\s$/.test(content)) return null;
      // 后面紧跟数字时按货币处理，避免 $5-$10 被识别成公式。
      const after = text.charAt(i + 1);
      if (after >= '0' && after <= '9') return null;
      return { tex: content, next: i + 1 };
    }
    i += 1;
  }
  return null;
}

function readFootnoteRef(text, start, references) {
  const end = text.indexOf(']', start + 2);
  if (end === -1) return null;
  const id = text.slice(start + 2, end).trim();
  if (!id) return null;
  const footnotes = references ? references.__footnotes__ : null;
  const order = references ? references.__order__ : null;
  if (!footnotes || !order || !footnotes[id]) return null;
  let index = order.indexOf(id);
  if (index === -1) {
    order.push(id);
    index = order.length - 1;
  }
  return { id, index: index + 1, anchor: 'fn-' + slugify(id), next: end + 1 };
}

function readLink(text, start, references) {
  let i = start + 1;
  let bracketDepth = 0;
  let label = '';
  while (i < text.length) {
    const ch = text.charAt(i);
    if (ch === '\\' && i + 1 < text.length) {
      label += text.charAt(i + 1);
      i += 2;
      continue;
    }
    if (ch === '[') bracketDepth += 1;
    else if (ch === ']') {
      if (bracketDepth === 0) break;
      bracketDepth -= 1;
    }
    label += ch;
    i += 1;
  }
  if (i >= text.length || text.charAt(i) !== ']') return null;

  let next = i + 1;
  let href = '';
  let title = '';

  if (text.charAt(next) === '(') {
    const target = readLinkTarget(text, next + 1);
    if (!target) return null;
    href = target.url;
    title = target.title;
    next = target.next;
  } else if (text.charAt(next) === '[') {
    const refEnd = text.indexOf(']', next + 1);
    if (refEnd === -1) return null;
    let refLabel = text.slice(next + 1, refEnd).trim();
    if (!refLabel) refLabel = label;
    const reference = references ? references[refLabel.toLowerCase()] : null;
    if (!reference) return null;
    href = reference.href;
    title = reference.title;
    next = refEnd + 1;
  } else {
    const reference = references ? references[label.trim().toLowerCase()] : null;
    if (!reference) return null;
    href = reference.href;
    title = reference.title;
  }

  return { label, href, title, next };
}

function readLinkTarget(text, start) {
  let i = start;
  let depth = 0;
  let raw = '';
  while (i < text.length) {
    const ch = text.charAt(i);
    if (ch === '\\' && i + 1 < text.length) {
      raw += ch + text.charAt(i + 1);
      i += 2;
      continue;
    }
    if (ch === '(') {
      depth += 1;
      raw += ch;
      i += 1;
      continue;
    }
    if (ch === ')') {
      if (depth === 0) break;
      depth -= 1;
      raw += ch;
      i += 1;
      continue;
    }
    raw += ch;
    i += 1;
  }
  if (i >= text.length) return null;
  const value = raw.trim();
  let url = value;
  let title = '';
  if (value.charAt(0) === '<') {
    const close = value.indexOf('>');
    if (close > -1) {
      url = value.slice(1, close);
      title = value.slice(close + 1).trim();
    }
  } else {
    const split = findTitleStart(value);
    if (split > -1) {
      url = value.slice(0, split).trim();
      title = value.slice(split).trim();
    }
  }
  return { url, title, next: i + 1 };
}

function findTitleStart(value) {
  let quote = '';
  for (let i = 0; i < value.length; i += 1) {
    const ch = value.charAt(i);
    if (quote) {
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === ' ' || ch === '\t') return i;
  }
  return -1;
}

function readAutolink(text, start) {
  const end = text.indexOf('>', start + 1);
  if (end === -1) return null;
  const value = text.slice(start + 1, end);
  if (/^(https?:\/\/|mailto:)/i.test(value)) {
    return { text: value, href: value, next: end + 1 };
  }
  return null;
}

function readAutoLinkLiteral(text, start) {
  const prev = start > 0 ? text.charAt(start - 1) : '';
  if (prev && !/\s/.test(prev) && '([<{'.indexOf(prev) === -1) return null;

  const rest = text.slice(start);
  let match = /^https?:\/\/[^\s<>，。；：！？、（）【】《》]+/.exec(rest);
  if (!match) match = /^www\.[^\s<>，。；：！？、（）【】《》]+/.exec(rest);
  if (match) {
    let raw = match[0];
    while (raw.length > 0 && '.,;:!?)]}\'"'.indexOf(raw.charAt(raw.length - 1)) > -1) {
      raw = raw.slice(0, -1);
    }
    if (!raw) return null;
    const href = raw.indexOf('http') === 0 ? raw : 'http://' + raw;
    return { text: raw, href, next: start + raw.length };
  }

  const email = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.exec(rest);
  if (email) {
    return { text: email[0], href: 'mailto:' + email[0], next: start + email[0].length };
  }
  return null;
}

function readEntity(text, start) {
  const end = text.indexOf(';', start + 1);
  if (end === -1 || end - start > 10) return null;
  const body = text.slice(start + 1, end);
  const named = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: '\u00A0',
    copy: '\u00A9',
    reg: '\u00AE',
    trade: '\u2122',
    hellip: '\u2026',
    mdash: '\u2014',
    ndash: '\u2013',
    laquo: '\u00AB',
    raquo: '\u00BB',
    times: '\u00D7',
    divide: '\u00F7',
    plusmn: '\u00B1',
    deg: '\u00B0',
    micro: '\u00B5',
    para: '\u00B6',
    sect: '\u00A7',
    middot: '\u00B7',
    bull: '\u2022',
    dagger: '\u2020',
    Dagger: '\u2021',
    euro: '\u20AC',
    pound: '\u00A3',
    yen: '\u00A5',
    cent: '\u00A2',
    larr: '\u2190',
    rarr: '\u2192',
    uarr: '\u2191',
    darr: '\u2193',
    harr: '\u2194',
    ne: '\u2260',
    le: '\u2264',
    ge: '\u2265',
    asymp: '\u2248',
    equiv: '\u2261',
    sum: '\u2211',
    prod: '\u220F',
    radic: '\u221A',
    infin: '\u221E',
    alpha: '\u03B1',
    beta: '\u03B2',
    gamma: '\u03B3',
    delta: '\u03B4',
    pi: '\u03C0',
    sigma: '\u03C3',
    omega: '\u03C9',
    Omega: '\u03A9',
  };
  if (named[body] !== undefined) return { text: named[body], next: end + 1 };
  if (body.charAt(0) === '#') {
    let code = NaN;
    if (body.charAt(1) === 'x' || body.charAt(1) === 'X') code = parseInt(body.slice(2), 16);
    else code = parseInt(body.slice(1), 10);
    if (!isNaN(code)) return { text: String.fromCharCode(code), next: end + 1 };
  }
  return null;
}

function findDelimiter(text, start, delimiter) {
  let i = start;
  while (i < text.length) {
    if (text.charAt(i) === '\\') {
      i += 2;
      continue;
    }
    if (text.charAt(i) === '`') {
      const code = readCodeSpan(text, i);
      if (code) {
        i = code.next;
        continue;
      }
    }
    if (text.slice(i, i + delimiter.length) === delimiter) return i;
    i += 1;
  }
  return -1;
}

function countDelimiterRun(text, start, char) {
  let count = 0;
  while (start + count < text.length && text.charAt(start + count) === char) count += 1;
  return count;
}

function findDelimiterRun(text, start, char, count) {
  let i = start;
  while (i < text.length) {
    if (text.charAt(i) === '\\') {
      i += 2;
      continue;
    }
    if (text.charAt(i) === '`') {
      const code = readCodeSpan(text, i);
      if (code) {
        i = code.next;
        continue;
      }
    }
    if (text.charAt(i) === char) {
      const run = countDelimiterRun(text, i, char);
      if (run === count) return i;
      i += run;
      continue;
    }
    i += 1;
  }
  return -1;
}

function isWordChar(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9') || ch === '_';
}

function pushSpan(spans, text, style) {
  if (!text) return;
  const next = { text };
  if (style.code) next.code = true;
  if (style.bold) next.bold = true;
  if (style.italic) next.italic = true;
  if (style.strike) next.strike = true;
  if (style.href) next.href = style.href;
  if (style.image) next.image = style.image;
  if (style.math) {
    next.math = true;
    if (style.tex) next.tex = style.tex;
  }
  if (style.footnote) {
    next.footnote = true;
    next.footnoteId = style.footnoteId;
    next.footnoteIndex = style.footnoteIndex;
    next.anchor = style.anchor;
  }

  const last = spans.length > 0 ? spans[spans.length - 1] : null;
  if (
    last &&
    !last.image &&
    !next.image &&
    !last.math &&
    !next.math &&
    !last.footnote &&
    !next.footnote &&
    !!last.code === !!next.code &&
    !!last.bold === !!next.bold &&
    !!last.italic === !!next.italic &&
    !!last.strike === !!next.strike &&
    (last.href || '') === (next.href || '')
  ) {
    last.text += next.text;
    return;
  }
  spans.push(next);
}

function spansToBlocks(spans) {
  const blocks = [];
  let paragraph = [];
  const flush = () => {
    if (!paragraph.length) return;
    blocks.push({ type: 'paragraph', spans: paragraph });
    paragraph = [];
  };
  for (const span of spans || []) {
    if (span.image) {
      flush();
      blocks.push({ type: 'image', src: span.image, alt: span.text || '' });
    } else if (span.math && isComplexInlineMath(span.tex)) {
      // 行内无法放大矩阵/多行等结构，自动升级成块级公式，避免让使用者手改写。
      flush();
      blocks.push({ type: 'math', tex: span.tex });
    } else {
      paragraph.push(span);
    }
  }
  flush();
  return blocks;
}

export function collectToc(blocks) {
  const toc = [];
  const walk = (items) => {
    for (const block of items || []) {
      if (block.type === 'heading') {
        toc.push({ id: block.id, level: block.level, text: plainText(block.spans), k: block.k });
      } else if (block.type === 'callout' || block.type === 'quote') {
        walk(block.blocks);
      } else if (block.type === 'list') {
        for (const item of block.items || []) walk(item.blocks);
      }
    }
  };
  walk(blocks);
  return toc;
}

function plainText(spans) {
  let out = '';
  for (const span of spans || []) out += span.text || '';
  return out;
}

function uniqueSlug(state, text) {
  const base = slugify(text);
  const count = state.slugCounts[base] || 0;
  state.slugCounts[base] = count + 1;
  return count === 0 ? base : base + '-' + count;
}

function slugify(text) {
  let value = String(text || '').trim().toLowerCase();
  value = value.replace(/\s+/g, '-');
  value = value.replace(/[^\w\u4e00-\u9fa5-]/g, '');
  value = value.replace(/-+/g, '-').replace(/^-|-$/g, '');
  return value || 'section';
}

// 行内公式无法放 WebView，用 TeX → Unicode 近似，保证文字流里可读。
const TEX_SYMBOLS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ',
  eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν',
  xi: 'ξ', omicron: 'ο', pi: 'π', varpi: 'ϖ', rho: 'ρ', sigma: 'σ', varsigma: 'ς', tau: 'τ',
  upsilon: 'υ', phi: 'φ', varphi: 'ϕ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ',
  Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  times: '×', div: '÷', pm: '±', mp: '∓', cdot: '·', ast: '∗', star: '⋆', circ: '∘', bullet: '•',
  le: '≤', leq: '≤', leqslant: '≤', ge: '≥', geq: '≥', geqslant: '≥', ne: '≠', neq: '≠', approx: '≈', sim: '∼', simeq: '≃',
  cong: '≅', equiv: '≡', propto: '∝', infty: '∞', partial: '∂', nabla: '∇',
  sum: '∑', prod: '∏', coprod: '∐', int: '∫', iint: '∬', iiint: '∭', oint: '∮',
  angle: '∠', measuredangle: '∡', prime: '′', backprime: '‵',
  ldots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱',
  to: '→', rightarrow: '→', leftarrow: '←', gets: '←', Rightarrow: '⇒', Leftarrow: '⇐',
  leftrightarrow: '↔', Leftrightarrow: '⇔', mapsto: '↦', longrightarrow: '⟶', longleftarrow: '⟵',
  rightsquigarrow: '⇝', leadsto: '⇝', implies: '⟹', impliedby: '⟸',
  in: '∈', notin: '∉', ni: '∋', subset: '⊂', supset: '⊃', subseteq: '⊆', supseteq: '⊇',
  cup: '∪', cap: '∩', setminus: '∖', forall: '∀', exists: '∃', nexists: '∄',
  emptyset: '∅', varnothing: '∅', neg: '¬', lnot: '¬', land: '∧', wedge: '∧', lor: '∨', vee: '∨',
  oplus: '⊕', otimes: '⊗', perp: '⊥', parallel: '∥', because: '∵', therefore: '∴',
  triangle: '△', triangleq: '≜', square: '□', checkmark: '✓', dag: '†', ddag: '‡',
  copyright: '©', pounds: '£', euro: '€', yen: '¥', degree: '°',
};

const TEX_FUNCTIONS = {
  sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc',
  arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctan',
  sinh: 'sinh', cosh: 'cosh', tanh: 'tanh', log: 'log', ln: 'ln', lg: 'lg',
  exp: 'exp', lim: 'lim', liminf: 'liminf', limsup: 'limsup', max: 'max', min: 'min',
  sup: 'sup', inf: 'inf', det: 'det', dim: 'dim', ker: 'ker', deg: 'deg', gcd: 'gcd',
  hom: 'hom', mod: 'mod', bmod: 'mod', pmod: 'mod',
};

const TEX_TEXT_COMMANDS = {
  text: true, textrm: true, textbf: true, textit: true, textsf: true, texttt: true,
  mathrm: true, mathbf: true, mathit: true, mathsf: true, mathtt: true,
  mathcal: true, mathbb: true, mathfrak: true, operatorname: true, boxed: true,
};

const TEX_SPACING = {
  ',': ' ', ';': ' ', ':': ' ', '!': '', ' ': ' ', quad: ' ', qquad: '  ', enspace: ' ',
};

const TEX_DELIMITER_COMMANDS = {
  left: true, right: true, big: true, Big: true, bigg: true, Bigg: true,
  bigl: true, bigr: true, Bigl: true, Bigr: true, biggl: true, biggr: true,
  Biggl: true, Biggr: true, middle: true,
};

const SUPERSCRIPTS = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ', j: 'ʲ', k: 'ᵏ', l: 'ˡ',
  m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ',
  A: 'ᴬ', B: 'ᴮ', D: 'ᴰ', E: 'ᴱ', G: 'ᴳ', H: 'ᴴ', I: 'ᴵ', J: 'ᴶ', K: 'ᴷ', L: 'ᴸ', M: 'ᴹ',
  N: 'ᴺ', O: 'ᴼ', P: 'ᴾ', R: 'ᴿ', T: 'ᵀ', U: 'ᵁ', V: 'ⱽ', W: 'ᵂ',
};

const SUBSCRIPTS = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ',
  r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ',
};

const BLACKBOARD = {
  B: '𝔹', C: 'ℂ', E: '𝔼', F: '𝔽', G: '𝔾', H: 'ℍ', I: '𝕀', J: '𝕁', K: '𝕂', L: '𝕃',
  M: '𝕄', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', T: '𝕋', U: '𝕌', V: '𝕍', W: '𝕎', X: '𝕏',
  Y: '𝕐', Z: 'ℤ',
};

export function texToUnicode(tex) {
  return convertTex(String(tex == null ? '' : tex));
}

function convertTex(source) {
  let out = '';
  let i = 0;

  const readGroup = () => {
    let depth = 0;
    let j = i;
    while (j < source.length) {
      const ch = source.charAt(j);
      if (ch === '\\') {
        j += 2;
        continue;
      }
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
      j += 1;
    }
    const inner = source.slice(i + 1, j);
    i = j + 1;
    return inner;
  };

  const readArg = () => {
    if (source.charAt(i) === '{') return readGroup();
    if (i < source.length) {
      const ch = source.charAt(i);
      i += 1;
      return ch;
    }
    return '';
  };

  while (i < source.length) {
    const ch = source.charAt(i);
    if (ch === '\\') {
      const match = /^\\([A-Za-z]+|[\s\S])/.exec(source.slice(i));
      const name = match ? match[1] : '';
      i += match ? match[0].length : 1;
      if (name === 'frac' || name === 'dfrac' || name === 'tfrac' || name === 'cfrac') {
        const numerator = convertTex(readArg());
        const denominator = convertTex(readArg());
        out += fracText(numerator, denominator);
        continue;
      }
      if (name === 'binom') {
        const top = convertTex(readArg());
        const bottom = convertTex(readArg());
        out += 'C(' + top + ',' + bottom + ')';
        continue;
      }
      if (name === 'sqrt') {
        let degree = '';
        if (source.charAt(i) === '[') {
          const end = source.indexOf(']', i);
          if (end > -1) {
            degree = convertTex(source.slice(i + 1, end));
            i = end + 1;
          }
        }
        const inner = convertTex(readArg());
        out += (degree ? mapChars(degree, SUPERSCRIPTS) : '') + '√' + (isSimpleTex(inner) ? inner : '(' + inner + ')');
        continue;
      }
      if (name === 'mathbb' || name === 'mathcal' || name === 'mathfrak' || name === 'mathsf') {
        const inner = convertTex(readArg());
        out += name === 'mathbb' ? mapChars(inner, BLACKBOARD) : inner;
        continue;
      }
      if (name === 'textcolor' || name === 'colorbox') {
        readArg();
        out += convertTex(readArg());
        continue;
      }
      if (name === 'color') {
        readArg();
        continue;
      }
      if (name === 'overset' || name === 'underset') {
        const mark = convertTex(readArg());
        out += convertTex(readArg()) + mapChars(mark, SUPERSCRIPTS);
        continue;
      }
      if (name === 'pmod') {
        out += ' (mod ' + convertTex(readArg()) + ')';
        continue;
      }
      if (name === 'fbox') {
        out += '[' + convertTex(readArg()) + ']';
        continue;
      }
      if (name === 'phantom' || name === 'hphantom' || name === 'vphantom') {
        convertTex(readArg());
        continue;
      }
      if (name === 'label' || name === 'tag' || name === 'nonumber' || name === 'notag'
        || name === 'displaystyle' || name === 'textstyle' || name === 'scriptstyle' || name === 'scriptscriptstyle'
        || name === 'limits' || name === 'nolimits') {
        continue;
      }
      if (TEX_TEXT_COMMANDS[name]) {
        const inner = readArg();
        out += name === 'text' || name.indexOf('text') === 0 ? inner : convertTex(inner);
        continue;
      }
      if (name === 'overline' || name === 'bar' || name === 'hat' || name === 'widehat' || name === 'vec'
        || name === 'overrightarrow' || name === 'overleftarrow' || name === 'overleftrightarrow'
        || name === 'tilde' || name === 'widetilde' || name === 'dot' || name === 'ddot' || name === 'underline') {
        const inner = convertTex(readArg());
        const marks = {
          overline: '\u0304', bar: '\u0304', hat: '\u0302', widehat: '\u0302', vec: '\u20D7',
          overrightarrow: '\u20D7', overleftarrow: '\u20D6', overleftrightarrow: '\u20E1',
          tilde: '\u0303', widetilde: '\u0303', dot: '\u0307', ddot: '\u0308', underline: '\u0332',
        };
        out += combineMarks(inner, marks[name]);
        continue;
      }
      if (TEX_DELIMITER_COMMANDS[name]) {
        if (source.charAt(i) === '.') i += 1;
        continue;
      }
      if (TEX_SPACING[name] !== undefined) {
        out += TEX_SPACING[name];
        continue;
      }
      if (name === '\\') {
        out += ' ';
        continue;
      }
      if (TEX_FUNCTIONS[name] !== undefined) {
        out += TEX_FUNCTIONS[name];
        continue;
      }
      if (TEX_SYMBOLS[name] !== undefined) {
        out += TEX_SYMBOLS[name];
        continue;
      }
      out += name;
      continue;
    }
    if (ch === '^' || ch === '_') {
      i += 1;
      let raw = '';
      if (source.charAt(i) === '{') raw = readGroup();
      else if (i < source.length) {
        raw = source.charAt(i);
        i += 1;
      }
      const inner = convertTex(raw);
      out += ch === '^' ? mapChars(inner, SUPERSCRIPTS) : mapChars(inner, SUBSCRIPTS);
      continue;
    }
    if (ch === '{') {
      out += convertTex(readGroup());
      continue;
    }
    if (ch === '}' || ch === '&') {
      i += 1;
      continue;
    }
    if (ch === '~') {
      out += ' ';
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }

  return out.trim();
}

function fracText(numerator, denominator) {
  const wrap = (value) => (/^[A-Za-z0-9\u0370-\u03FF.′²³]+$/.test(value) ? value : '(' + value + ')');
  return wrap(numerator) + '/' + wrap(denominator);
}

function isSimpleTex(value) {
  return /^[A-Za-z0-9\u0370-\u03FF.]+$/.test(value);
}

function mapChars(value, map) {
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const ch = value.charAt(i);
    out += map[ch] !== undefined ? map[ch] : ch;
  }
  return out;
}

function combineMarks(value, mark) {
  let out = '';
  for (let i = 0; i < value.length; i += 1) out += value.charAt(i) + mark;
  return out;
}

export function sanitizeHref(href) {
  const value = String(href || '').trim();
  if (!value) return '';
  const lower = value.toLowerCase();
  if (lower.indexOf('javascript:') === 0 || lower.indexOf('data:') === 0 || lower.indexOf('vbscript:') === 0) return '';
  return value;
}

export function sanitizeImageSrc(src) {
  const value = String(src || '').trim();
  if (!value) return '';
  const lower = value.toLowerCase();
  if (lower.indexOf('javascript:') === 0 || lower.indexOf('vbscript:') === 0) return '';
  if (lower.indexOf('data:') === 0) return '';
  return value;
}

function matchFence(line) {
  const match = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)?\s*$/.exec(line);
  if (!match) return null;
  let lang = String(match[2] || '').toLowerCase();
  if (lang.charAt(0) === '{') {
    const end = lang.indexOf('}');
    lang = end > -1 ? lang.slice(1, end) : lang.slice(1);
  }
  return { char: match[1].charAt(0), len: match[1].length, lang };
}

function matchMathFence(line) {
  const match = /^ {0,3}\$\$(.*)$/.exec(line);
  if (!match) return null;
  const rest = match[1].trim();
  if (rest.length > 1 && rest.slice(-2) === '$$') {
    return { tex: rest.slice(0, -2).trim(), closed: true };
  }
  return { tex: rest, closed: false };
}

function isClosingFence(line, char, len) {
  let count = 0;
  let i = 0;
  while (i < line.length && line.charAt(i) === ' ' && i < 4) i += 1;
  while (i + count < line.length && line.charAt(i + count) === char) count += 1;
  if (count < len) return false;
  const rest = line.slice(i + count).trim();
  return rest === '';
}

function matchHeading(line) {
  const match = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
  if (!match) return null;
  return { level: match[1].length, text: match[2] || '' };
}

function matchHr(line) {
  return /^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/.test(line);
}

function matchQuote(line) {
  const match = /^ {0,3}>\s?(.*)$/.exec(line);
  return match ? match[1] : null;
}

function matchCallout(line) {
  const match = /^ {0,3}:::\s*([A-Za-z-]*)\s*(.*?)\s*$/.exec(line);
  if (!match) return null;
  const kind = String(match[1] || 'note').toLowerCase();
  return { kind, title: match[2] || '' };
}

function isClosingCallout(line) {
  return /^ {0,3}:::\s*$/.test(line);
}

function matchListMarker(line) {
  const match = /^(\s*)([-+*]|\d{1,9}[.)])\s+(.*)$/.exec(line);
  if (!match) return null;
  const ordered = /^\d/.test(match[2]);
  return {
    indent: match[1].length,
    ordered,
    marker: match[2],
    content: match[3] || '',
    contentStart: match[0].length - (match[3] || '').length,
  };
}

function startsBlock(lines, index, end) {
  const line = lines[index];
  if (matchFence(line) || matchMathFence(line) || matchHeading(line) || matchHr(line) || matchCallout(line) || matchListMarker(line)) return true;
  if (line.indexOf('>') > -1 && /^ {0,3}>/.test(line)) return true;
  return isTableStart(lines, index, end);
}

function isTableStart(lines, index, end) {
  if (index + 1 >= end) return false;
  if (lines[index].indexOf('|') === -1) return false;
  const separator = splitTableRow(lines[index + 1]);
  if (separator.length === 0) return false;
  for (const cell of separator) {
    if (!/^\s*:?-+:?\s*$/.test(cell)) return false;
  }
  return true;
}

function isBlank(line) {
  return /^\s*$/.test(line);
}

function isIndentedCode(line) {
  return line.charAt(0) === '\t' || line.slice(0, 4) === '    ';
}

function stripCodeIndent(line) {
  return line.charAt(0) === '\t' ? line.slice(1) : line.slice(4);
}

function setextLevel(line) {
  const match = /^ {0,3}(=+|-+)\s*$/.exec(line);
  if (!match) return 0;
  return match[1].charAt(0) === '=' ? 1 : 2;
}

function countIndent(line) {
  let i = 0;
  while (i < line.length && line.charAt(i) === ' ') i += 1;
  return i;
}

function stripIndent(line, count) {
  let i = 0;
  while (i < count && i < line.length && line.charAt(i) === ' ') i += 1;
  return line.slice(i);
}
