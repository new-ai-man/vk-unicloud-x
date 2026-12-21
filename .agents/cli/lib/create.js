'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const tar = require('tar');
const pkg = require('../package.json');

const BLOCK_START = '<!-- vk-unicloud-skills:rules:start -->';
const BLOCK_END = '<!-- vk-unicloud-skills:rules:end -->';

function usage() {
  return `create-vk-unicloud-x ${pkg.version}

创建一套已配置好的 vk-unicloud + uni-app x 项目。

用法：
  npx create-vk-unicloud-x <目录> [选项]

选项：
  --name <名称>   项目显示名（默认取目录名）
  --design <id>   设计系统 id（默认 editorial-ink；用 design.sh list 查看）
  --demo          包含 pages/demo 演示与官方组件示例（默认不包含）
  --no-demo       兼容旧参数；默认即为不包含演示
  --force         目标目录已存在时删除后重建
  -h, --help      显示帮助
  -v, --version   显示版本

示例：
  npx create-vk-unicloud-x my-vk-app
  npx create-vk-unicloud-x my-app --design product-console
  npx create-vk-unicloud-x ./apps/demo --name demo --demo

说明：
  - 默认生成干净业务项目；--demo 才加入 pages/demo 与官方组件示例。
  - 模板内含 .agents/docs 文档快照、.agents/skills、.agents/design-systems 与云函数。
  - 设计系统决定字体、密度、圆角、布局和 UVX 组件配色；创建后仍可用 design.sh 切换。
  - 创建后请用 HBuilderX 打开目录，并先绑定 uniCloud 服务空间。
  - 不会自动执行 npm install / 部署云函数 / 写生产数据库。
`;
}

function parseArgs(argv) {
  const out = { force: false, help: false, version: false, demo: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      out.help = true;
    } else if (arg === '-v' || arg === '--version') {
      out.version = true;
    } else if (arg === '--force') {
      out.force = true;
    } else if (arg === '--demo') {
      out.demo = true;
    } else if (arg === '--no-demo') {
      // 兼容旧参数；默认就是不含演示。
      out.demo = false;
    } else if (arg === '--design') {
      i += 1;
      if (!argv[i] || argv[i].startsWith('-')) {
        throw new Error('--design 后面需要设计系统 id');
      }
      out.design = argv[i];
    } else if (arg === '--name') {
      i += 1;
      if (!argv[i] || argv[i].startsWith('-')) {
        throw new Error('--name 后面需要项目名称');
      }
      out.name = argv[i];
    } else if (arg.startsWith('-')) {
      throw new Error(`未知选项：${arg}\n\n${usage()}`);
    } else if (!out.target) {
      out.target = arg;
    } else {
      throw new Error(`只能指定一个目标目录：${out.target} / ${arg}`);
    }
  }
  return out;
}

function isInside(child, parent) {
  const rel = path.relative(parent, child);
  return rel === '' || (!rel.startsWith(`..${path.sep}`) && rel !== '..' && !path.isAbsolute(rel));
}

function toPackageName(input) {
  const name = String(input)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 214);
  return name || 'vk-app';
}

async function pathExists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

async function findCloudDir(target) {
  const entries = await fs.readdir(target, { withFileTypes: true });
  const dirs = entries
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('uniCloud-'))
    .map((entry) => entry.name);
  if (dirs.includes('uniCloud-alipay')) return 'uniCloud-alipay';
  if (dirs.length > 0) return dirs[0];
  throw new Error('模板里没有找到 uniCloud-* 目录');
}

async function findRouterName(target, cloudDir) {
  const functionsDir = path.join(target, cloudDir, 'cloudfunctions');
  if (!(await pathExists(functionsDir))) return 'router';
  const entries = await fs.readdir(functionsDir, { withFileTypes: true });
  const names = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  return names.includes('router') ? 'router' : names[0] || 'router';
}

async function findDocsRoot(target) {
  const candidates = [
    path.join(target, '.agents', 'docs', 'vk-unicloud', 'docs'),
    path.join(target, '.agents', 'docs', 'vk-unicloud'),
    path.join(target, '.agents', 'docs'),
  ];
  for (const candidate of candidates) {
    if (await pathExists(candidate)) return candidate;
  }
  throw new Error('模板里没有找到 .agents/docs 文档目录');
}

function buildAgentsBlock(cloudDir, routerName, docsRoot) {
  return `${BLOCK_START}

## 1、环境变量

- \`uniCloud目录\`：\`${cloudDir}\`
- \`router主函数名\`：\`${routerName}\`
- \`文档根目录\`: \`${docsRoot}\`

**注意**：

- \`uniCloud目录\` 为后端代码所在目录，且后端默认使用 \`router主函数\`，位于 \`\${uniCloud目录}/cloudfunctions/\${router主函数名}\` 目录下，当需要编写云函数、云对象等后端代码时，默认均写在此目录下
- 在所有的 \`skills\` 中，当有写 \`\${uniCloud目录}/cloudfunctions/\${router主函数名}\` 这样的方式时，最终文件地址需要替换为绝对路径拼接

${BLOCK_END}`;
}

async function rewriteReadme(target, displayName) {
  const readme = `# ${displayName}

由 \`create-vk-unicloud-x\` 基于 **uni-app x + vk-unicloud** 模板创建，**不是 VK 官方项目**。

## 开始

1. 用支持 **uni-app x 蒸汽模式** 的 HBuilderX 打开本目录。
2. 在 \`manifest.json\` 填写应用信息；\`appid\` 已留空，HBuilderX 首次打开会提示生成/选择。
3. 右键 \`uniCloud-alipay\`，选择「云服务空间初始化向导」，绑定自己的服务空间。
4. 运行项目；需要完整验收时执行 \`bash .agents/evals/scripts/run.sh\`。
5. 需要桌面应用时，在根目录执行 \`npm --prefix electron install\`，再按 \`electron/README.md\` 使用 \`npm run electron:dev\` / \`electron:start\` / \`electron:dist\`。

## 文档与 Agent

- 开发规范：\`AGENTS.md\`
- 工作流与代码模板：\`.agents/skills/vk-dev/\`
- 官方文档快照：\`.agents/docs/\`
- 文档检索：\`python3 .agents/skills/uni-docs/scripts/uni_docs.py search "关键词"\`

## 许可

上游 vk 代码的版权与 MIT 声明确见 \`LICENSE.md\`；DCloud 文档和第三方依赖的归属见 \`NOTICE.md\`。
`;
  await fs.writeFile(path.join(target, 'README.md'), readme, 'utf8');
}

async function rewriteAgents(target, displayName, cloudDir, routerName, docsRoot) {
  const agentsPath = path.join(target, 'AGENTS.md');
  const block = buildAgentsBlock(cloudDir, routerName, docsRoot);
  let content = '';

  if (await pathExists(agentsPath)) {
    content = await fs.readFile(agentsPath, 'utf8');
    if (content.includes(BLOCK_START) && content.includes(BLOCK_END)) {
      content = content.replace(
        new RegExp(`${escapeRegExp(BLOCK_START)}[\\s\\S]*?${escapeRegExp(BLOCK_END)}`),
        block,
      );
    } else {
      content = `${content.trimEnd()}\n\n${block}\n`;
    }
  } else {
    content = `# ${displayName}\n\n${block}\n`;
  }

  if (/^# .+$/m.test(content)) {
    content = content.replace(/^# .+$/m, `# ${displayName}`);
  }
  await fs.writeFile(agentsPath, content, 'utf8');

  const claudePath = path.join(target, 'CLAUDE.md');
  let claude = (await pathExists(claudePath)) ? await fs.readFile(claudePath, 'utf8') : '';
  if (!claude.includes('@AGENTS.md')) {
    claude = `${claude.trimEnd()}\n\n@AGENTS.md\n`;
    await fs.writeFile(claudePath, claude.replace(/^\n+/, ''), 'utf8');
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function readDesignManifests(target) {
  const systemsDir = path.join(target, '.agents', 'design-systems');
  if (!(await pathExists(systemsDir))) {
    throw new Error('模板里缺少 .agents/design-systems');
  }
  const entries = await fs.readdir(systemsDir, { withFileTypes: true });
  const designs = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const manifestPath = path.join(systemsDir, entry.name, 'manifest.json');
    if (!(await pathExists(manifestPath))) continue;
    const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
    if (manifest.id !== entry.name) {
      throw new Error(`设计系统 id 与目录不一致：${entry.name}`);
    }
    designs.push(manifest);
  }
  designs.sort((a, b) => a.id.localeCompare(b.id));
  if (designs.length === 0) throw new Error('模板里没有设计系统');
  return designs;
}

async function applyDesign(target, requested) {
  const systemsDir = path.join(target, '.agents', 'design-systems');
  const designs = await readDesignManifests(target);
  let designId = requested;
  if (!designId) {
    try {
      designId = (await fs.readFile(path.join(systemsDir, 'current'), 'utf8')).trim();
    } catch {
      designId = 'editorial-ink';
    }
  }
  const manifest = designs.find((item) => item.id === designId);
  if (!manifest) {
    throw new Error(`设计系统不存在：${designId}\n可选：${designs.map((item) => item.id).join(', ')}`);
  }
  const pack = path.join(systemsDir, designId);
  const tokens = await fs.readFile(path.join(pack, 'tokens.css'), 'utf8');
  const themes = await fs.readFile(path.join(pack, 'themes.css'), 'utf8');

  const designDir = path.join(target, 'common', 'design');
  const cssDir = path.join(target, 'common', 'css');
  await fs.mkdir(designDir, { recursive: true });
  await fs.mkdir(cssDir, { recursive: true });
  await fs.writeFile(
    path.join(cssDir, 'design-system.css'),
    `/* generated by create-vk-unicloud-x; design: ${manifest.name} (${designId}) */\n${tokens.trimEnd()}\n`,
    'utf8',
  );
  await fs.writeFile(path.join(cssDir, 'themes.css'), themes, 'utf8');
  await fs.writeFile(
    path.join(designDir, 'current.js'),
    `/* generated by create-vk-unicloud-x; design: ${manifest.name} (${designId}) */\n` +
      `export const DESIGN = ${JSON.stringify(manifest, null, 2)};\n` +
      `export const DESIGNS = ${JSON.stringify(designs, null, 2)};\n`,
    'utf8',
  );
  await fs.writeFile(path.join(systemsDir, 'current'), `${designId}\n`, 'utf8');
  return manifest;
}

async function rewriteJson(file, update) {
  const raw = await fs.readFile(file, 'utf8');
  const data = JSON.parse(raw);
  update(data);
  await fs.writeFile(file, `${JSON.stringify(data, null, 4)}\n`, 'utf8');
}

async function extractTemplate(target, archive) {
  await tar.x({ file: archive, cwd: target, strict: true });
}

const DEMO_ROOTS = [
  'pages-template/components',
  'pages-template/blocks',
  'pages-template/showcase',
  'pages-template/docs',
];

const DEMO_PAGES = new Map([
  ['pages-template/templates', new Set(['index', 'detail'])],
]);

async function resetHandoff(target) {
  const handoffPath = path.join(target, '.agents', 'handoff', 'HANDOFF.md');
  if (!(await pathExists(handoffPath))) return;
  let handoff = await fs.readFile(handoffPath, 'utf8');
  handoff = handoff
    .replace(/^status:.*$/m, 'status: done')
    .replace(/^base_commit:.*$/m, 'base_commit: 无')
    .replace(/^next:.*$/m, 'next: "无"');
  await fs.writeFile(handoffPath, handoff, 'utf8');
}

async function removeDemo(target) {
  const pagesPath = path.join(target, 'pages.json');
  const pages = JSON.parse(await fs.readFile(pagesPath, 'utf8'));
  const roots = new Set(DEMO_ROOTS);
  if (Array.isArray(pages.pages)) {
    pages.pages = pages.pages.filter((item) => {
      const route = String(item && item.path || '');
      return !DEMO_ROOTS.some((root) => route === root || route.startsWith(`${root}/`));
    });
  }
  if (Array.isArray(pages.subPackages)) {
    pages.subPackages = pages.subPackages
      .filter((item) => item && !roots.has(item.root))
      .map((item) => {
        const hidden = DEMO_PAGES.get(item.root);
        if (!hidden) return item;
        return {
          ...item,
          pages: (item.pages || []).filter((page) => !hidden.has(page.path)),
        };
      });
  }
  await fs.writeFile(pagesPath, `${JSON.stringify(pages, null, 2)}\n`, 'utf8');

  const appConfigPath = path.join(target, 'app.config.js');
  let appConfig = await fs.readFile(appConfigPath, 'utf8');
  for (const root of DEMO_ROOTS) {
    const route = `/${root}/*`;
    appConfig = appConfig.replace(new RegExp(`\\s*['"]${escapeRegExp(route)}['"],?`, 'g'), '');
  }
  for (const route of ['/pages-template/templates/index', '/pages-template/templates/detail']) {
    appConfig = appConfig.replace(new RegExp(`\\s*['"]${escapeRegExp(route)}['"],?`, 'g'), '');
  }
  await fs.writeFile(appConfigPath, appConfig, 'utf8');

  const vitePath = path.join(target, 'vite.config.js');
  let vite = await fs.readFile(vitePath, 'utf8');
  vite = vite.replace("import { generateSsrSite } from './.agents/tools/docs/build-ssr.mjs';\n", '');
  vite = vite.replace(
    /\n\s*\/\/ 构建期预渲染公开文档与首页首屏；history 模式下再生成应用入口回退文件。\n\s*const result = await generateSsrSite\(\{ outDir \}\);\n\s*console\.log\(`SSR: 预渲染 \$\{result\.pages\} 个页面，生成 \$\{result\.routes\} 个路由回退文件`\);\n/,
    '\n',
  );
  await fs.writeFile(vitePath, vite, 'utf8');

  const homePath = path.join(target, 'pages', 'index', 'index.uvue');
  let home = await fs.readFile(homePath, 'utf8');
  home = home.replace(
    /\n\s*<view v-if="demoEnabled" class="home-grid">[\s\S]*?<\/view>\s*\n\s*<view v-else class="home-actions">/,
    '\n        <view class="home-actions">',
  );
  home = home.replace("  import { DEMO_ENABLED } from '@/config/demo.js';\n", '');
  home = home.replace('  const demoEnabled = DEMO_ENABLED;\n', '');
  home = home.replace(/\n  const entries = \[[\s\S]*?\n  \];\n/, '\n');
  home = home.replace(/\n  function openEntry\(entry\) \{[\s\S]*?\n  \}\n/, '\n');
  await fs.writeFile(homePath, home, 'utf8');

  await fs.writeFile(
    path.join(target, 'config', 'demo.js'),
    "// 干净项目不包含演示区。\nexport const DEMO_ENABLED = false;\n",
    'utf8',
  );
  for (const root of DEMO_ROOTS) {
    await fs.rm(path.join(target, root), { recursive: true, force: true });
  }
  await fs.rm(path.join(target, 'pages-template', 'components'), { recursive: true, force: true });
  await fs.rm(path.join(target, 'pages-template', 'templates', 'index.uvue'), { force: true });
  await fs.rm(path.join(target, 'pages-template', 'templates', 'detail.uvue'), { force: true });
  await fs.rm(path.join(target, 'docs'), { recursive: true, force: true });
  await fs.rm(path.join(target, 'static', 'showcase'), { recursive: true, force: true });
  await fs.rm(path.join(target, 'common', 'demo'), { recursive: true, force: true });
  await fs.rm(path.join(target, 'config', 'showcase.manifest.json'), { force: true });
  await fs.rm(path.join(target, '.agents', 'tools', 'project', 'build-showcase.mjs'), { force: true });
  await fs.rm(path.join(target, '.agents', 'tools', 'project', 'capture-showcase.py'), { force: true });
  await fs.rm(path.join(target, '.agents', 'tools', 'docs'), { recursive: true, force: true });
  await fs.rm(path.join(target, 'config', 'pages.demo.json'), { force: true });
  await fs.rm(path.join(target, '.agents', 'tools', 'project', 'pages-mode.js'), { force: true });

  await rewriteJson(path.join(target, 'package.json'), (data) => {
    if (!data.scripts) return;
    delete data.scripts['pages:app'];
    delete data.scripts['pages:demo'];
    delete data.scripts['pages:status'];
    delete data.scripts['demo:remove'];
    delete data.scripts['docs:data'];
    delete data.scripts['seo:build'];
    delete data.scripts['ssr:build'];
    delete data.scripts['showcase:build'];
    delete data.scripts['showcase:check'];
    delete data.scripts['showcase:previews'];
    if (data.scripts['design:check']) {
      data.scripts['design:check'] = 'bash .agents/tools/project/design.sh check';
    }
  });
}

async function main(argv) {
  const opts = parseArgs(argv);
  if (opts.help) {
    process.stdout.write(usage());
    return;
  }
  if (opts.version) {
    process.stdout.write(`${pkg.version}\n`);
    return;
  }
  if (!opts.target) {
    process.stdout.write(usage());
    process.exitCode = 2;
    return;
  }

  const packageRoot = path.resolve(__dirname, '..');
  const archive = path.join(packageRoot, 'template.tar.gz');
  if (!(await pathExists(archive))) {
    throw new Error('缺少 template.tar.gz，请先在 .agents/cli 目录执行 npm run build-template');
  }

  const target = path.resolve(process.cwd(), opts.target);
  const home = path.resolve(os.homedir());
  const root = path.parse(target).root;
  if (target === root || target === home) {
    throw new Error(`拒绝在 ${target} 创建项目`);
  }
  if (isInside(target, packageRoot)) {
    throw new Error('目标目录不能位于 CLI 包内部');
  }

  const displayName = (opts.name || path.basename(target) || 'vk-app').trim();
  if (!displayName) throw new Error('项目名称不能为空');
  const packageName = toPackageName(opts.name || path.basename(target));

  let created = false;
  if (await pathExists(target)) {
    if (!opts.force) {
      throw new Error(`目标目录已存在：${target}\n如需覆盖，请加 --force`);
    }
    if (target === process.cwd()) {
      throw new Error('不能对当前目录使用 --force，请指定一个子目录');
    }
    await fs.rm(target, { recursive: true, force: true });
  }

  try {
    await fs.mkdir(target, { recursive: true });
    created = true;
    await extractTemplate(target, archive);

    const design = await applyDesign(target, opts.design);
    const cloudDirName = await findCloudDir(target);
    const cloudDir = path.join(target, cloudDirName);
    const routerName = await findRouterName(target, cloudDirName);
    const docsRoot = await findDocsRoot(target);

    await rewriteAgents(target, displayName, cloudDir, routerName, docsRoot);
    await rewriteReadme(target, displayName);
    await rewriteJson(path.join(target, 'manifest.json'), (data) => {
      data.name = displayName;
      data.appid = '';
      data.description = `${displayName}（uni-app x + vk-unicloud）`;
    });
    await rewriteJson(path.join(target, 'package.json'), (data) => {
      data.name = packageName;
      data.id = packageName;
      data.displayName = displayName;
      data.description = `${displayName}（uni-app x + vk-unicloud）`;
      data.author = '';
      delete data.repository;
      delete data.homepage;
    });

    await resetHandoff(target);
    if (!opts.demo) await removeDemo(target);

    if (!(await pathExists(path.join(target, '.agents', 'docs')))) {
      throw new Error('模板解压后缺少 .agents/docs');
    }
    if (await pathExists(path.join(target, '.agents', 'cli'))) {
      throw new Error('模板里意外包含 .agents/cli/，请重新构建 template.tar.gz');
    }

    process.stdout.write(`
创建完成：${target}

 项目名：${displayName}
 包名：${packageName}
 设计：${design.name} (${design.id})
 演示：${opts.demo ? '包含（pages/demo + 官方组件示例）' : '不包含（默认干净项目）'}
 云函数：${cloudDirName}/cloudfunctions/${routerName}
 文档：${docsRoot}

下一步：
  cd ${target}
  用 HBuilderX 打开该目录，先绑定 uniCloud 服务空间
  然后按 AGENTS.md / .agents/skills/vk-dev 开发

提示：模板不包含 node_modules；本项目用 HBuilderX 编译，不需要在根目录 npm install。使用 Electron 桌面壳时只在 electron/ 内执行 npm --prefix electron install。
`);
  } catch (error) {
    if (created) {
      await fs.rm(target, { recursive: true, force: true }).catch(() => {});
    }
    throw error;
  }
}

module.exports = { main, parseArgs, toPackageName };
