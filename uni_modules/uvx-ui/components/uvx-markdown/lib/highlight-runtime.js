// uvx-markdown 运行时轻量高亮器
// 目标不是完整 highlight.js，而是为常见语言提供稳定的 token 语义，
// 供渲染层按 keyword / string / number / comment / tag / attr 等类型着色。

const JS_KEYWORDS = [
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'default', 'delete', 'do',
  'else', 'export', 'extends', 'finally', 'for', 'from', 'function', 'get', 'if', 'import', 'in',
  'instanceof', 'let', 'new', 'of', 'return', 'set', 'static', 'super', 'switch', 'this', 'throw',
  'try', 'typeof', 'var', 'void', 'while', 'yield',
];

const TS_KEYWORDS = JS_KEYWORDS.concat([
  'abstract', 'as', 'declare', 'enum', 'implements', 'interface', 'namespace', 'override', 'private',
  'protected', 'public', 'readonly', 'satisfies', 'type',
]);

const BASH_KEYWORDS = [
  'if', 'then', 'else', 'elif', 'fi', 'for', 'while', 'do', 'done', 'case', 'esac', 'function', 'in',
  'return', 'local', 'export', 'source',
];

const BASH_BUILTINS = [
  'awk', 'bun', 'cat', 'cd', 'chmod', 'chown', 'cp', 'curl', 'docker', 'echo', 'find', 'git', 'grep',
  'ls', 'mkdir', 'mv', 'node', 'npm', 'pnpm', 'rm', 'sed', 'sudo', 'yarn',
];

const LITERALS = ['true', 'false', 'null', 'undefined', 'NaN', 'Infinity'];
const TYPES = [
  'any', 'bigint', 'boolean', 'Date', 'Error', 'Map', 'never', 'number', 'object', 'Promise', 'Record',
  'Set', 'string', 'symbol', 'unknown', 'void',
];

const PUNCT = '{}()[];,.:=+-*/<>!&|?~';

export function highlightCode(code, lang) {
  const profile = getProfile(lang);
  if (!profile) return null;
  const lines = String(code || '').split('\n');
  const state = {
    blockComment: false,
    htmlMode: 'html',
    cssInBlock: false,
  };
  const tokens = [];
  let hasType = false;
  for (const line of lines) {
    let lineTokens;
    if (profile.mode === 'html') lineTokens = scanHtmlLine(line, profile, state);
    else if (profile.mode === 'css') lineTokens = scanCssLine(line, profile, state);
    else lineTokens = scanGenericLine(line, profile, state);
    if (lineTokens.length === 0) lineTokens = [{ text: line || ' ' }];
    for (const token of lineTokens) {
      if (token.t) hasType = true;
    }
    tokens.push(lineTokens);
  }
  return hasType ? tokens : null;
}

function getProfile(lang) {
  const value = String(lang || '').toLowerCase();
  if (value === 'vue' || value === 'uvue') return { mode: 'html', script: 'ts' };
  if (value === 'html' || value === 'xml') return { mode: 'html', script: 'js' };
  if (value === 'css' || value === 'scss' || value === 'less') return { mode: 'css' };
  if (value === 'json' || value === 'jsonc') return { mode: 'generic', keysFollowColon: true, json: true };
  if (value === 'bash' || value === 'sh' || value === 'shell' || value === 'zsh') {
    return { mode: 'generic', keywords: BASH_KEYWORDS, builtins: BASH_BUILTINS, lineComments: ['#'] };
  }
  if (value === 'ts' || value === 'typescript' || value === 'uts') {
    return {
      mode: 'generic',
      keywords: TS_KEYWORDS,
      lineComments: ['//'],
      blockComment: true,
      keysFollowColon: true,
    };
  }
  if (value === 'js' || value === 'javascript' || value === 'jsx' || value === 'tsx') {
    return {
      mode: 'generic',
      keywords: JS_KEYWORDS,
      lineComments: ['//'],
      blockComment: true,
      keysFollowColon: true,
    };
  }
  return null;
}

function scanGenericLine(line, profile, state) {
  const tokens = [];
  let i = 0;

  if (state.blockComment) {
    const end = line.indexOf('*/');
    if (end === -1) {
      push(tokens, line, 'comment');
      return tokens;
    }
    push(tokens, line.slice(0, end + 2), 'comment');
    state.blockComment = false;
    i = end + 2;
  }

  while (i < line.length) {
    const ch = line.charAt(i);

    if (ch === ' ' || ch === '\t') {
      let j = i + 1;
      while (j < line.length && (line.charAt(j) === ' ' || line.charAt(j) === '\t')) j += 1;
      push(tokens, line.slice(i, j), '');
      i = j;
      continue;
    }

    if (profile.blockComment && ch === '/' && line.charAt(i + 1) === '*') {
      const end = line.indexOf('*/', i + 2);
      if (end === -1) {
        push(tokens, line.slice(i), 'comment');
        state.blockComment = true;
        break;
      }
      push(tokens, line.slice(i, end + 2), 'comment');
      i = end + 2;
      continue;
    }

    if (profile.lineComments) {
      let matched = '';
      for (const marker of profile.lineComments) {
        if (line.slice(i, i + marker.length) === marker) {
          matched = marker;
          break;
        }
      }
      if (matched) {
        push(tokens, line.slice(i), 'comment');
        break;
      }
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      const end = readStringEnd(line, i, ch);
      const text = line.slice(i, end);
      const next = nextNonSpace(line, end);
      const isKey = profile.json && line.charAt(next) === ':';
      push(tokens, text, isKey ? 'attr' : 'string');
      i = end;
      continue;
    }

    if (isDigit(ch) || (ch === '.' && isDigit(line.charAt(i + 1)))) {
      let j = i + 1;
      while (j < line.length && /[0-9a-fA-FxX._]/.test(line.charAt(j))) j += 1;
      push(tokens, line.slice(i, j), 'number');
      i = j;
      continue;
    }

    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < line.length && isIdentPart(line.charAt(j))) j += 1;
      const word = line.slice(i, j);
      const next = nextNonSpace(line, j);
      let type = '';
      if (profile.keywords && profile.keywords.indexOf(word) > -1) type = 'keyword';
      else if (profile.builtins && profile.builtins.indexOf(word) > -1) type = 'meta';
      else if (TYPES.indexOf(word) > -1) type = 'type';
      else if (LITERALS.indexOf(word) > -1) type = 'literal';
      else if (line.charAt(next) === '(') type = 'function';
      else if (profile.keysFollowColon && line.charAt(next) === ':') type = 'attr';
      push(tokens, word, type);
      i = j;
      continue;
    }

    if (PUNCT.indexOf(ch) > -1) {
      push(tokens, ch, 'punct');
      i += 1;
      continue;
    }

    push(tokens, ch, '');
    i += 1;
  }

  return tokens;
}

function scanCssLine(line, profile, state) {
  const tokens = [];
  let i = 0;
  while (i < line.length) {
    const ch = line.charAt(i);
    if (ch === ' ' || ch === '\t') {
      let j = i + 1;
      while (j < line.length && (line.charAt(j) === ' ' || line.charAt(j) === '\t')) j += 1;
      push(tokens, line.slice(i, j), '');
      i = j;
      continue;
    }
    if (ch === '/' && line.charAt(i + 1) === '*') {
      const end = line.indexOf('*/', i + 2);
      if (end === -1) {
        push(tokens, line.slice(i), 'comment');
        break;
      }
      push(tokens, line.slice(i, end + 2), 'comment');
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const end = readStringEnd(line, i, ch);
      push(tokens, line.slice(i, end), 'string');
      i = end;
      continue;
    }
    if (isDigit(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9a-fA-FxX._%]/.test(line.charAt(j))) j += 1;
      push(tokens, line.slice(i, j), 'number');
      i = j;
      continue;
    }
    if (isIdentStart(ch) || ch === '.' || ch === '#' || ch === '-') {
      let j = i + 1;
      while (j < line.length && (isIdentPart(line.charAt(j)) || line.charAt(j) === '-' || line.charAt(j) === '#')) j += 1;
      const word = line.slice(i, j);
      const next = nextNonSpace(line, j);
      if (!state.cssInBlock) push(tokens, word, 'tag');
      else if (line.charAt(next) === ':') push(tokens, word, 'attr');
      else push(tokens, word, '');
      i = j;
      continue;
    }
    if (ch === '{') state.cssInBlock = true;
    else if (ch === '}') state.cssInBlock = false;
    if (PUNCT.indexOf(ch) > -1) {
      push(tokens, ch, 'punct');
      i += 1;
      continue;
    }
    push(tokens, ch, '');
    i += 1;
  }
  return tokens;
}

function scanHtmlLine(line, profile, state) {
  if (state.htmlMode === 'js' || state.htmlMode === 'css') {
    const trimmed = line.trim();
    if (state.htmlMode === 'js' && trimmed.indexOf('</script') === 0) {
      state.htmlMode = 'html';
      return scanHtmlTags(line, profile, state);
    }
    if (state.htmlMode === 'css' && trimmed.indexOf('</style') === 0) {
      state.htmlMode = 'html';
      return scanHtmlTags(line, profile, state);
    }
    const codeProfile = state.htmlMode === 'js' ? getProfile(profile.script || 'js') : getProfile('css');
    if (codeProfile) {
      if (codeProfile.mode === 'css') return scanCssLine(line, codeProfile, state);
      return scanGenericLine(line, codeProfile, state);
    }
  }
  return scanHtmlTags(line, profile, state);
}

function scanHtmlTags(line, profile, state) {
  const tokens = [];
  let i = 0;
  while (i < line.length) {
    const ch = line.charAt(i);
    if (ch !== '<') {
      let j = i + 1;
      while (j < line.length && line.charAt(j) !== '<') j += 1;
      push(tokens, line.slice(i, j), '');
      i = j;
      continue;
    }

    if (line.slice(i, i + 4) === '<!--') {
      const end = line.indexOf('-->', i + 4);
      if (end === -1) {
        push(tokens, line.slice(i), 'comment');
        break;
      }
      push(tokens, line.slice(i, end + 3), 'comment');
      i = end + 3;
      continue;
    }

    const close = line.charAt(i + 1) === '/';
    let j = i + (close ? 2 : 1);
    let name = '';
    while (j < line.length && /[A-Za-z0-9-]/.test(line.charAt(j))) {
      name += line.charAt(j);
      j += 1;
    }
    if (!name) {
      push(tokens, ch, '');
      i += 1;
      continue;
    }
    push(tokens, line.slice(i, j), 'tag');
    i = j;

    while (i < line.length) {
      const current = line.charAt(i);
      if (current === '>') {
        push(tokens, '>', 'tag');
        i += 1;
        if (!close && name.toLowerCase() === 'script') state.htmlMode = 'js';
        else if (!close && name.toLowerCase() === 'style') state.htmlMode = 'css';
        break;
      }
      if (current === '/' && line.charAt(i + 1) === '>') {
        push(tokens, '/>', 'tag');
        i += 2;
        break;
      }
      if (current === ' ' || current === '\t') {
        let k = i + 1;
        while (k < line.length && (line.charAt(k) === ' ' || line.charAt(k) === '\t')) k += 1;
        push(tokens, line.slice(i, k), '');
        i = k;
        continue;
      }
      if (current === '"' || current === "'") {
        const end = readStringEnd(line, i, current);
        push(tokens, line.slice(i, end), 'string');
        i = end;
        continue;
      }
      if (current === '=') {
        push(tokens, '=', 'punct');
        i += 1;
        continue;
      }
      if (isIdentStart(current) || current === ':' || current === '@' || current === '.') {
        let k = i + 1;
        while (k < line.length && /[A-Za-z0-9-_:@.]/.test(line.charAt(k))) k += 1;
        push(tokens, line.slice(i, k), 'attr');
        i = k;
        continue;
      }
      push(tokens, current, '');
      i += 1;
    }
  }
  return tokens;
}

function readStringEnd(line, start, quote) {
  let i = start + 1;
  while (i < line.length) {
    const ch = line.charAt(i);
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === quote) return i + 1;
    i += 1;
  }
  return line.length;
}

function nextNonSpace(line, start) {
  let i = start;
  while (i < line.length && (line.charAt(i) === ' ' || line.charAt(i) === '\t')) i += 1;
  return i;
}

function isDigit(ch) {
  return ch >= '0' && ch <= '9';
}

function isIdentStart(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_' || ch === '$';
}

function isIdentPart(ch) {
  return isIdentStart(ch) || isDigit(ch);
}

function push(tokens, text, type) {
  if (!text) return;
  const last = tokens.length > 0 ? tokens[tokens.length - 1] : null;
  if (last && (last.t || '') === (type || '')) {
    last.text += text;
    return;
  }
  const token = { text };
  if (type) token.t = type;
  tokens.push(token);
}
