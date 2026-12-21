#!/usr/bin/env node
// 门禁健康检查：manifest 接线、pre-commit、脚本语法、平台矩阵与运行态视口。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { gates, platformProfiles } from './manifest.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const rel = (p) => path.relative(ROOT, p);

let failed = 0;
const pass = (msg) => console.log(`  PASS  ${msg}`);
const fail = (msg) => { console.log(`  FAIL  ${msg}`); failed = 1; };
const warn = (msg) => console.log(`  WARN  ${msg}`);

function exists(file) {
  return fs.existsSync(path.join(ROOT, file));
}

console.log('== 门禁健康检查 ==');

// 1) manifest 完整性
const ids = new Set();
const labels = new Set(['all', ...Object.keys(platformProfiles)]);
const stages = new Set(['full', 'changed']);
const costs = new Set(['fast', 'medium', 'slow']);
let manifestErrors = 0;
for (const gate of gates) {
  const tag = gate.id || '(无 id)';
  if (!gate.id || ids.has(gate.id)) { fail(`manifest: gate id 缺失或重复 ${tag}`); manifestErrors = 1; continue; }
  ids.add(gate.id);
  if (!gate.title || !gate.description || !gate.negativeExample) {
    fail(`manifest: ${tag} 缺少 title/description/negativeExample`);
    manifestErrors = 1;
  }
  if (!gate.script || !exists(gate.script)) {
    fail(`manifest: ${tag} 脚本不存在 ${gate.script || '(空)'}`);
    manifestErrors = 1;
  }
  if (!Array.isArray(gate.platforms) || !gate.platforms.length || gate.platforms.some((p) => !labels.has(p))) {
    fail(`manifest: ${tag} platforms 不合法`);
    manifestErrors = 1;
  }
  if (!Array.isArray(gate.stages) || !gate.stages.length || gate.stages.some((s) => !stages.has(s))) {
    fail(`manifest: ${tag} stages 不合法`);
    manifestErrors = 1;
  }
  if (!costs.has(gate.cost)) { fail(`manifest: ${tag} cost 不合法`); manifestErrors = 1; }
  if (gate.stages?.includes('changed') && !gate.always && !gate.optIn && !(gate.triggers || []).length) {
    fail(`manifest: ${tag} 增量门禁必须声明 triggers/always/optIn`);
    manifestErrors = 1;
  }
}
if (!manifestErrors) pass(`manifest 合法（${gates.length} 个门禁）`);

// 2) 平台矩阵：web/app/mp 都要有定义和覆盖；Web 视口与 browser_smoke 对齐
let platformErrors = 0;
for (const key of ['web', 'app', 'mp', 'desktop']) {
  const profile = platformProfiles[key];
  if (!profile || !profile.title || !profile.runtime) {
    fail(`平台矩阵缺少 ${key} 的 title/runtime`);
    platformErrors = 1;
    continue;
  }
  const covered = gates.some((gate) => gate.platforms?.includes('all') || gate.platforms?.includes(key));
  if (!covered) { fail(`平台 ${key} 没有任何门禁覆盖`); platformErrors = 1; }
}
const smokeFile = path.join(ROOT, '.agents/evals/scripts/browser_smoke.py');
if (!fs.existsSync(smokeFile)) {
  fail('缺少 .agents/evals/scripts/browser_smoke.py');
  platformErrors = 1;
} else {
  const smoke = fs.readFileSync(smokeFile, 'utf8');
  const viewports = platformProfiles.web?.viewports || [];
  if (!viewports.length) { fail('Web 平台未声明运行态视口'); platformErrors = 1; }
  for (const viewport of viewports) {
    if (!smoke.includes(`set_viewport(cdp, ${viewport.width}, ${viewport.height})`)) {
      fail(`browser_smoke.py 未覆盖 ${viewport.name} 视口 ${viewport.width}x${viewport.height}`);
      platformErrors = 1;
    }
  }
  // 反向检查：脚本里实际测的视口必须登记在平台矩阵，避免删了 manifest 就漏检。
  const declared = new Set(viewports.map((v) => `${v.width}x${v.height}`));
  for (const match of smoke.matchAll(/set_viewport\(cdp,\s*(\d+),\s*(\d+)\)/g)) {
    const key = `${match[1]}x${match[2]}`;
    if (!declared.has(key)) {
      fail(`browser_smoke.py 测试了未登记的 Web 视口 ${key}`);
      platformErrors = 1;
    }
  }
  if (smoke.includes('set_viewport(cdp, 768')) {
    // 平板视口需要同时断言布局档位，避免只测了宽度没测行为。
    if (!smoke.includes('768 平板')) { fail('browser_smoke.py 的 768 视口缺少平板布局断言'); platformErrors = 1; }
  }
}
if (!platformErrors) pass('平台矩阵与运行态视口完整（web/app/mp/desktop；375/768/1440）');

// 3) 每个 check-*.sh 必须登记进 manifest 或作为入口包装（check-changed）
const toolDirs = ['.agents/tools/project', '.agents/tools/cloud'];
const registered = new Set(gates.map((gate) => gate.script));
const allowedEntries = new Set(['.agents/tools/project/check-changed.sh']);
let wiringErrors = 0;
for (const dir of toolDirs) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) continue;
  for (const name of fs.readdirSync(full)) {
    if (!/^check-.*\.sh$/.test(name)) continue;
    const file = `${dir}/${name}`;
    if (!registered.has(file) && !allowedEntries.has(file)) {
      fail(`${file} 未登记进 .agents/gates/manifest.mjs`);
      wiringErrors = 1;
    }
  }
}
for (const gate of gates) {
  if (!gate.script?.startsWith('.agents/')) continue;
  if (!fs.existsSync(path.join(ROOT, gate.script))) {
    fail(`登记的脚本不存在: ${gate.script}`);
    wiringErrors = 1;
  }
}
if (!wiringErrors) pass('所有 check-*.sh 均已登记到统一 manifest');

// 4) 入口薄包装：check.sh / check-changed.sh 必须走统一 runner，不能各自维护门禁清单
for (const file of ['.agents/evals/scripts/check.sh', '.agents/tools/project/check-changed.sh']) {
  if (!exists(file)) { fail(`缺少入口脚本 ${file}`); continue; }
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  if (!text.includes('gate-runner') && !text.includes('gates/runner.mjs')) {
    fail(`${file} 未调用统一 runner`);
    wiringErrors = 1;
  }
}
if (exists('.agents/evals/scripts/check.sh')) {
  const text = fs.readFileSync(path.join(ROOT, '.agents/evals/scripts/check.sh'), 'utf8');
  if (text.includes('check-web.sh') || text.includes('check-layout.sh')) {
    fail('check.sh 仍在手写门禁清单，应使用 manifest');
    wiringErrors = 1;
  }
}
if (!wiringErrors) pass('check.sh / check-changed.sh 已收口到统一 runner');

// 5) pre-commit 启用与接线
const isGit = spawnSync('git', ['-C', ROOT, 'rev-parse', '--is-inside-work-tree'], { encoding: 'utf8' }).status === 0;
if (isGit) {
  const hooks = spawnSync('git', ['-C', ROOT, 'config', '--get', 'core.hooksPath'], { encoding: 'utf8' }).stdout.trim();
  if (hooks === '.agents/hooks') pass('项目 pre-commit 已启用（core.hooksPath=.agents/hooks）');
  else fail('项目 pre-commit 未启用；执行 bash .agents/tools/project/install-hook.sh');
  const hook = path.join(ROOT, '.agents/hooks/pre-commit');
  if (fs.existsSync(hook)) {
    const text = fs.readFileSync(hook, 'utf8');
    if (!text.includes('check-changed.sh') || !text.includes('--staged')) fail('pre-commit 未接入 check-changed.sh --staged');
    else pass('pre-commit 调用 check-changed.sh --staged');
  } else fail('缺少 .agents/hooks/pre-commit');
} else {
  warn('非 git 仓库（例如 CLI 临时项目），跳过 pre-commit 配置检查');
}

// 6) 脚本语法检查：门禁自己坏了要立刻发现
let syntaxErrors = 0;
const walk = (dir, out = []) => {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return out;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue;
    const child = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(child, out);
    else out.push(child);
  }
  return out;
};
const files = ['tokens', 'project', 'cloud', 'evals', 'hooks', 'gates']
  .flatMap((dir) => walk(`.agents/${dir}`));
const scriptFiles = files.filter((file) => /\.(sh|js|mjs|py)$/.test(file));
for (const file of scriptFiles) {
  const full = path.join(ROOT, file);
  let result;
  if (file.endsWith('.sh')) result = spawnSync('bash', ['-n', full], { encoding: 'utf8' });
  else if (file.endsWith('.py')) result = spawnSync('python3', ['-c', 'import sys; compile(open(sys.argv[1], encoding="utf-8").read(), sys.argv[1], "exec")', full], { encoding: 'utf8' });
  else result = spawnSync(process.execPath, ['--check', full], { encoding: 'utf8' });
  if (result.status !== 0) {
    fail(`语法错误 ${file}: ${(result.stderr || result.stdout || '').trim().split('\n')[0]}`);
    syntaxErrors = 1;
  }
}
if (!syntaxErrors) pass(`门禁脚本语法检查通过（${scriptFiles.length} 个）`);

console.log();
if (failed) {
  console.log('GATES CHECK: FAIL');
  process.exit(1);
}
console.log('GATES CHECK: PASS');
