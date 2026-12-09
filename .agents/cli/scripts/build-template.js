'use strict';

const fs = require('node:fs');
const path = require('node:path');
const tar = require('tar');

const cliRoot = path.resolve(__dirname, '..');
const projectRoot = path.resolve(cliRoot, '..', '..');
const archive = path.join(cliRoot, 'template.tar.gz');

const ignoredTopLevel = new Set([
  '.git',
  '.hbuilderx',
  '.tmp',
  'cli',
  'node_modules',
  'unpackage',
]);

function filter(entry) {
  const normalized = entry.replace(/^\.\//, '').replace(/\\/g, '/');
  if (!normalized || normalized === '.') return true;

  const parts = normalized.split('/');
  if (ignoredTopLevel.has(parts[0])) return false;
  if (parts.includes('node_modules')) return false;
  if (normalized === '.agents/cli' || normalized.startsWith('.agents/cli/')) return false;

  if (normalized === 'docs/.env.local') return false;
  if (normalized.startsWith('docs/.vitepress/dist/')) return false;
  if (normalized.startsWith('docs/.vitepress/cache/')) return false;

  if (normalized === '.agents/config.local.json') return false;
  if (normalized.startsWith('.agents/evals/runs/')) return false;
  if (normalized.includes('/__pycache__/')) return false;
  if (normalized.endsWith('.pyc')) return false;
  if (normalized.endsWith('.DS_Store')) return false;
  if (normalized.endsWith('.tgz')) return false;

  return true;
}

function check(name, target) {
  if (!fs.existsSync(target)) {
    throw new Error(`缺少 ${name}：${target}`);
  }
}

check('uniCloud 目录', path.join(projectRoot, 'uniCloud-alipay'));
check('文档目录', path.join(projectRoot, '.agents', 'docs'));
check('AGENTS.md', path.join(projectRoot, 'AGENTS.md'));

fs.rmSync(archive, { force: true });

tar
  .c(
    {
      gzip: true,
      file: archive,
      cwd: projectRoot,
      filter,
    },
    ['.'],
  )
  .then(() => {
    const size = fs.statSync(archive).size;
    console.log(`template.tar.gz 已生成：${(size / 1024 / 1024).toFixed(1)} MB`);
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
