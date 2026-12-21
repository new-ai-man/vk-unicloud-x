#!/usr/bin/env node
// 统一门禁入口：按 manifest 选择并执行门禁；check.sh / check-changed.sh 都只是薄包装。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { gates, platformProfiles } from './manifest.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');

function usage() {
  console.log(`用法: node .agents/gates/runner.mjs [选项]
  --stage=full|changed   全量或增量（默认 changed）
  --changed              等价 --stage=changed
  --full                 等价 --stage=full
  --staged               只统计 git 暂存区改动（pre-commit 使用）
  --base=<ref>           增量基线（默认 CHECK_BASE 或 HEAD）
  --platform=web,app,mp,desktop  只跑指定平台相关门禁（默认全部）
  --mp                   额外启用小程序编译门禁
  --dry-run              只列出将运行的门禁
  --list                 列出门禁清单与平台矩阵
  -h, --help             显示帮助`);
}

const opts = {
  stage: 'changed',
  staged: false,
  base: process.env.CHECK_BASE || 'HEAD',
  platforms: null,
  forceOptIn: new Set(),
  dryRun: false,
  list: false,
};
const labels = ['web', 'app', 'mp', 'desktop'];

for (let i = 0; i < process.argv.length - 2; i++) {
  const arg = process.argv.slice(2)[i];
  if (arg === '--dry-run') opts.dryRun = true;
  else if (arg === '--staged') opts.staged = true;
  else if (arg === '--mp') opts.forceOptIn.add('mp');
  else if (arg === '--full') opts.stage = 'full';
  else if (arg === '--changed') opts.stage = 'changed';
  else if (arg === '--list') opts.list = true;
  else if (arg === '-h' || arg === '--help') { usage(); process.exit(0); }
  else if (arg.startsWith('--stage=')) {
    const value = arg.slice('--stage='.length);
    if (!['full', 'changed'].includes(value)) { console.error(`未知 stage: ${value}`); process.exit(2); }
    opts.stage = value;
  } else if (arg.startsWith('--base=')) opts.base = arg.slice('--base='.length);
  else if (arg.startsWith('--platform=')) {
    const list = arg.slice('--platform='.length).split(',').map((x) => x.trim()).filter(Boolean);
    const bad = list.filter((x) => !labels.includes(x));
    if (bad.length || !list.length) { console.error(`未知平台: ${bad.join(',') || '(空)'}；可选 ${labels.join('/')}`); process.exit(2); }
    opts.platforms = new Set(list);
  } else { console.error(`未知参数: ${arg}`); usage(); process.exit(2); }
}

function run(command, args, options = {}) {
  return spawnSync(command, args, { cwd: ROOT, encoding: 'utf8', ...options });
}

function globToRegExp(pattern) {
  let p = pattern.replace(/\\/g, '/');
  if (p.endsWith('/')) p += '**';
  let re = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '*') {
      if (p[i + 1] === '*') {
        if (p[i + 2] === '/') { re += '(?:.*/)?'; i += 2; }
        else { re += '.*'; i += 1; }
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else if (c === '[') {
      const end = p.indexOf(']', i + 1);
      if (end === -1) re += '\\[';
      else { re += p.slice(i, end + 1); i = end; }
    } else if ('.+^${}()|'.includes(c)) re += '\\' + c;
    else re += c;
  }
  return new RegExp('^' + re + '$');
}
const globCache = new Map();
function matches(file, patterns) {
  for (const pattern of patterns || []) {
    if (!globCache.has(pattern)) globCache.set(pattern, globToRegExp(pattern));
    if (globCache.get(pattern).test(file)) return true;
  }
  return false;
}

function git(args) {
  return run('git', ['-C', ROOT, ...args]);
}

function collectChanged() {
  if (opts.stage === 'full') return [];
  const gitDir = git(['rev-parse', '--is-inside-work-tree']);
  if (gitDir.status !== 0) return null;
  const files = new Set();
  const add = (res) => {
    if (res.status !== 0) return;
    for (const rel of (res.stdout || '').split('\0')) if (rel) files.add(rel);
  };
  if (opts.staged) {
    add(git(['diff', '--cached', '--name-only', '-z', '--']));
  } else {
    add(git(['diff', '--name-only', '-z', opts.base, '--']));
    add(git(['ls-files', '-z', '--others', '--exclude-standard']));
  }
  return [...files].sort();
}

function previewRunning() {
  return run('bash', [path.join(ROOT, '.agents/tools/project/dev.sh'), 'status'], { stdio: 'ignore' }).status === 0;
}

function printList() {
  console.log('平台矩阵：');
  for (const [key, profile] of Object.entries(platformProfiles)) {
    const viewports = profile.viewports.map((v) => `${v.name} ${v.width}x${v.height}`).join(', ') || '无自动视口';
    console.log(`  ${key.padEnd(4)} ${profile.title} [${viewports}] — ${profile.runtime}`);
  }
  console.log('\n门禁清单：');
  for (const gate of gates) {
    const flags = [
      `stage=${gate.stages.join(',')}`,
      `platform=${gate.platforms.join(',')}`,
      `cost=${gate.cost}`,
      gate.always ? 'always' : '',
      gate.optIn ? 'opt-in' : '',
      gate.needsPreview ? 'needs-preview' : '',
    ].filter(Boolean).join(' ');
    console.log(`  ${gate.id.padEnd(14)} ${gate.title}  (${flags})`);
    console.log(`    ${gate.script}`);
    console.log(`    触发: ${(gate.triggers || []).join(', ') || '(仅手动/全量)'}`);
    console.log(`    说明: ${gate.description}`);
    console.log(`    反例: ${gate.negativeExample}`);
  }
}

if (opts.list) { printList(); process.exit(0); }

let changed = collectChanged();
let effectiveStage = opts.stage;
if (changed === null) {
  // 非 git 仓库（例如 CLI 生成后的临时目录）没有 diff 基线，增量等同于全量。
  effectiveStage = 'full';
  changed = [];
}

const changedDesignFiles = changed.filter((file) =>
  /\.(uvue|vue|css)$/.test(file) &&
  !file.startsWith('pages-template/components/') &&
  !file.startsWith('uni_modules/')
);

function platformAllowed(gate) {
  if (!opts.platforms) return true;
  if (gate.platforms.includes('all')) return true;
  return gate.platforms.some((p) => opts.platforms.has(p));
}

const selected = [];
for (const gate of gates) {
  if (!gate.stages.includes(effectiveStage)) continue;
  if (!platformAllowed(gate)) continue;
  let reason = '';
  if (effectiveStage === 'full') {
    if (gate.optIn) {
      if (!(opts.platforms && opts.platforms.has('mp'))) continue;
      reason = '全量（显式平台）';
    } else {
      reason = '全量';
    }
  } else {
    if (gate.always) reason = '始终运行';
    else if (gate.optIn) {
      if (opts.forceOptIn.has('mp') || (opts.platforms && opts.platforms.has('mp'))) reason = '显式启用';
      else continue;
    } else {
      const hits = changed.filter((file) => matches(file, gate.triggers));
      if (!hits.length) continue;
      reason = `改动触发 ${hits.length} 个文件`;
    }
  }
  selected.push({ gate, reason });
}

if (opts.stage === 'changed' && effectiveStage === 'changed' && changed.length === 0) {
  console.log('== 增量验收 ==');
  console.log(`  PASS  没有改动（基线 ${opts.base}）`);
  process.exit(0);
}

const title = effectiveStage === 'full' ? '全量门禁' : '增量门禁';
console.log(`== ${title}（${selected.length} 项）==`);
if (effectiveStage === 'changed') {
  console.log(`  改动 ${changed.length} 个（基线 ${opts.staged ? '暂存区' : opts.base}）`);
  for (const file of changed.slice(0, 20)) console.log(`    ${file}`);
  if (changed.length > 20) console.log(`    ... 其余 ${changed.length - 20} 个`);
}
console.log(`  平台: ${opts.platforms ? [...opts.platforms].join(', ') : '全部'}`);

if (opts.dryRun) {
  for (const { gate, reason } of selected) console.log(`  RUN  ${gate.id.padEnd(14)} ${gate.title} — ${reason}`);
  process.exit(0);
}

let passed = 0;
let skipped = 0;
let failed = 0;
let preview = null;

for (let index = 0; index < selected.length; index++) {
  const { gate, reason } = selected[index];
  const prefix = `[${index + 1}/${selected.length}]`;
  if (gate.needsPreview) {
    if (preview === null) preview = previewRunning();
    if (!preview) {
      console.log(`\n${prefix} SKIP ${gate.id}（${gate.title}）：预览未运行，先问用户是否启动 HBuilderX`);
      skipped += 1;
      continue;
    }
  }
  console.log(`\n${prefix} [${gate.id}] ${gate.title} — ${reason}`);
  const ctx = { stage: effectiveStage, changed, changedDesignFiles, platforms: opts.platforms, forceOptIn: opts.forceOptIn, root: ROOT };
  const args = typeof gate.args === 'function' ? (gate.args(ctx) || []) : (gate.args || []);
  const script = path.join(ROOT, gate.script);
  let command = 'bash';
  if (script.endsWith('.mjs') || script.endsWith('.js')) command = process.execPath;
  else if (script.endsWith('.py')) command = 'python3';
  const result = run(command, [script, ...args], {
    stdio: 'inherit',
    env: { ...process.env, PROJECT_ROOT: ROOT, GATE_STAGE: effectiveStage },
  });
  if (result.status === 0) passed += 1;
  else failed += 1;
}

console.log(`\n== 门禁汇总 ==`);
console.log(`  通过 ${passed}，跳过 ${skipped}，失败 ${failed}`);
if (failed > 0) {
  console.log('GATES: FAIL');
  process.exit(1);
}
console.log('GATES: PASS');
