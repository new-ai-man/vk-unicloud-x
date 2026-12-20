# 项目设计系统与 uvx-ui 调用指南

这份文档是给 AI 和新页面用的执行约定。组件完整 API 看 `.agents/docs/uvx-ui/docs/components/`，查用法用 `uni-docs` skill。

## 1. 三层模型

不要把“风格”“颜色”“明暗”混在一起：

| 层 | 决定什么 | 存在哪里 | 谁改 |
| --- | --- | --- | --- |
| 设计系统 | 字体、字号、密度、圆角、边框、布局、组件配方 | `.agents/design-systems/<id>/` | 创建项目时 `--design` 选一套 |
| 主题 | 同一系统内的语义色（主色、底色、正文、边框） | `common/css/themes.css` | 页面上的 `theme-switcher` |
| 明暗模式 | 同一主题的 light / dark / auto | `common/theme/index.js` + `themes.css` 的 `.mode-dark` | `theme-switcher` 的明暗按钮 |

设计系统固定；主题和明暗模式可切换。页面不直接写颜色、字号和圆角，只引用变量。

## 2. 可用设计系统

| id | 名称 | 适合 | 不适合 |
| --- | --- | --- | --- |
| `editorial-ink` | 墨白编辑部 | 法律/合规、文档、长文、品牌叙事 | 高密度后台、强促销 |
| `product-console` | 产品控制台 | 管理后台、数据看板、开发者工具 | 长文、品牌官网 |
| `warm-service` | 暖调服务 | 预约、咨询、生活服务、表单 | 高密度数据、冷科技 |
| `commerce-clean` | 清爽货架 | 商品列表/详情、轻量电商、套餐 | 长文、复杂后台 |

查看和切换：

```bash
bash .agents/tools/project/design.sh list
bash .agents/tools/project/design.sh current
bash .agents/tools/project/design.sh show product-console
bash .agents/tools/project/design.sh use product-console
```

每个系统目录至少有：

```text
manifest.json    OpenDesign v1 元数据：id / 名称 / 分类 / source / files
DESIGN.md        AI 和设计师读的规则：气质、色彩、字体、布局、组件、反模式
tokens.css       OpenDesign 语义 token + 本项目结构变量，必须有 :root
USAGE.md         AI 读取顺序与 Do/Avoid
runtime.json     本项目扩展：主题列表、适合/不适合场景
themes.css       语义色变量：--color-* / --uvx-*，按主题覆盖
```

包格式对齐 [OpenDesign design-systems v1](https://github.com/nexu-io/open-design/tree/main/design-systems)：
`manifest.json` 只放严格 v1 字段，额外的主题/场景信息放 `runtime.json`；
`design.sh use` 合并两者后生成 `common/design/current.js`。不直接把 151 套
Web 品牌包搬进来，原因见 `.agents/design-systems/README.md`。

`design.sh use` 会生成 `common/design/current.js`、`common/css/design-system.css`，并复制 `themes.css`。不要手改生成文件。

## 3. 新建项目时选系统

npm CLI：

```bash
npx create-vk-unicloud-x my-app --design product-console
```

模板内复制：

```bash
bash .agents/tools/project/create.sh ../my-app --design warm-service
```

不传 `--design` 时使用模板当前系统（默认 `editorial-ink`）。

## 4. 页面必须套 themeClass

页面根节点绑定 `themeClass`。它同时做四件事：

- 挂上 `ds-<design>`，启用该设计系统的字体/密度/圆角/布局变量；
- 挂上 `theme-<id>`，切换品牌色；
- 挂上 `mode-light` / `mode-dark`，切换语义色；
- 挂上 `uvx-light` / `uvx-dark`，让 `uvx-*` 组件拿到完整的 `--uvx-*` 变量。

```vue
<template>
  <view class="page" :class="themeClass">
    <web-header section="demo" />
    <scroll-view class="page-scroll" direction="vertical">
      <view class="page-content">
        <!-- 内容 -->
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
  import { useTheme } from '@/common/theme';

  const { themeClass } = useTheme();
</script>
```

`pages.json` 的 `globalStyle.navigationStyle` 已是 `custom`，新页面必须放 `web-header`，不要再依赖原生导航栏。演示区页面用 `section="demo"`，登录相关用 `section="auth"`。uvx 官方示例页例外：显式设置 `navigationStyle: default`，保留 H5 / App 原生返回按钮。

## 5. 只引用语义 token

结构变量：

| 用途 | 变量 |
| --- | --- |
| 标题/正文字体 | `--font-display` / `--font-body` |
| 数字/代码 | `--font-mono` |
| 字号 | `--text-meta`、`--text-caption`、`--text-small`、`--text-body`、`--text-body-lg`、`--text-card-title`、`--text-h2`、`--text-h1`、`--text-display` |
| 间距 | `--space-1` 到 `--space-12`、`--section-gap` |
| 圆角 | `--radius-sm` / `--radius-md` / `--radius-lg` / `--radius-pill` |
| 布局 | `--layout-content` / `--layout-demo` / `--layout-auth` / `--layout-gutter` |

颜色变量：

| 用途 | 变量 |
| --- | --- |
| 主文字、标题 | `--color-ink` |
| 页面背景 | `--color-surface` |
| 次级文字 | `--color-muted` / `--color-muted-strong` |
| 浅色块 | `--color-soft` / `--color-subtle` |
| 边框、分割线 | `--color-border` / `--color-divider` |
| 强调色、强调色上的文字 | `--color-accent` / `--color-on-accent` |
| 危险状态 | `--color-danger` |
| 代码语法 | `--color-code-keyword` / `--color-code-string` / `--color-code-number` / `--color-code-comment` / `--color-code-function` / `--color-code-type` / `--color-code-tag` / `--color-code-attr` / `--color-code-meta` / `--color-code-punct` |

规则：

- 页面里不写 `#111111`、`#f7f7f7` 这类主色/背景色；只允许主题文件、品牌 logo、状态色、第三方色板写死，并在旁边说明原因。
- `var(--main-color)` 是兼容旧页面的强调色别名；新代码用 `--color-accent`。
- 正文字号不小于 14px；正文颜色不要用 `--color-muted` 之外的浅灰。

## 6. 主题与明暗切换

```vue
<theme-switcher />
<theme-switcher variant="mode-icon" />
<theme-switcher variant="theme-icon" />
```

`components/theme-switcher/theme-switcher.uvue` 是唯一入口；默认内联展开明暗模式与界面主题。`variant="mode-icon"` 是只保留图标的明暗循环按钮（`auto` → `light` → `dark`），`variant="theme-icon"` 是只保留图标的下拉触发器，点击后只展开界面主题选项（Web 顶部使用，两个按钮分开）。它读写 `common/theme/index.js`，主题和明暗模式都存本机。不要在页面里另写 `uni.setStorageSync('theme', ...)`。

Web 顶部使用 `variant="theme-icon"` 时，祖先 `.web-header-wrap`、`.web-header`、`.web-header-inner`、`.web-actions`、`.web-action-slot` 需保持 `overflow: visible`，避免下拉面板被 header 裁切；语言按钮显示当前语言简写（简中 / 繁中 / EN），点击循环切换三语。

明暗模式有 `auto` / `light` / `dark` 三态：

```js
import { mode, resolvedMode, setMode, toggleMode } from '@/common/theme';
setMode('dark');   // 手动深色
setMode('auto');   // 跟随系统
toggleMode();      // 浅/深切换
```

`auto`（系统模式）按本机时间段自动切换：6:00-18:00 为浅色，其余时间为深色；`initThemeMode()` 每分钟校准一次，跨过时间段边界后自动切换。`resolvedMode` 是最终生效值。手动切换后会同步 uvx 的 `setTheme`，让输入框、picker、slider 等依赖 `isDark` 的组件也一起变暗。

新增主题时改对应设计系统的 `runtime.json` 的 `themes` 和 `themes.css`，然后运行：

```bash
bash .agents/tools/project/design.sh use <design-id>
```

同时补 `.theme-<id>` 的 `--uvx-primary`、`--uvx-page`、`--uvx-text-*`、`--uvx-border` 映射，以及 `.theme-<id>.mode-dark` 的暗色覆盖。不映射 UVX 变量，组件会继续用默认蓝色。

注意选择器优先级：uvx 的 `.uvx-light` / `.uvx-dark` 在组件样式之后加载，同层会覆盖 `.theme-<id>`。因此暗色覆盖要同时写成 `.theme-<id>.mode-dark`、`.theme-<id>.mode-dark .uvx-light` 和 `.theme-<id>.mode-dark .uvx-dark`，分别管根节点、嵌套 uvx-page 和内部弹层。

暗色不是第四套色板：只覆盖同一主题的 `--color-*` 与 `--uvx-*`，保留主题的色相倾向；不要新增 `dark-1`、`dark-2` 这类并行主题。

## 7. uvx-ui 调用规则

1. **优先用公开 props / events**，不要给组件内部 class 写样式，也不要用 `:deep` 改结构。
2. 页面根节点的 `themeClass` 必须存在；如果不用 `themeClass`，至少手动加 `mode-light`/`mode-dark` 和 `uvx-light`/`uvx-dark`，否则 `--uvx-*` 变量不完整。
3. 组件库版本固定为 `1.0.2`，支付宝小程序未适配；上线支付宝前升级到 `1.0.3+` 并实测。
4. `uvx` 的 `widescreen` 是 `"x"`，不要指望它自动做桌面布局；宽屏由 `common/layout` 的 `windowClass` 负责。
5. 图标使用 `uvx-icon` 或项目已有图标，不用 emoji 当图标。

### 常用组件

```vue
<uvx-button type="primary" text="主要操作" @click="onSave" />
<uvx-button plain text="次要操作" @click="onCancel" />

<uvx-input v-model="keyword" placeholder="请输入关键词" :maxlength="40" />

<uvx-switch v-model="enabled" />

<uvx-cell-group :border="true">
  <uvx-cell title="当前状态" value="正常" />
  <uvx-cell title="版本" value="1.0.2" />
</uvx-cell-group>

<uvx-divider />

<uvx-grid :col="2" :border="false">
  <uvx-grid-item text="入口一" />
  <uvx-grid-item text="入口二" />
</uvx-grid>
```

完整可运行示例：`pages-template/blocks/design-system/design.uvue`。它同时验证设计系统信息、主题切换、按钮、输入、开关和单元格。

## 8. 页面骨架

### 普通内容页

```vue
<view class="page" :class="themeClass">
  <web-header section="demo" />
  <scroll-view class="page-scroll" direction="vertical">
    <view class="page-content">
      <text class="page-eyebrow">SECTION / NAME</text>
      <text class="page-title">页面标题</text>
      <text class="page-desc">一句话说明这个页面解决什么问题。</text>
    </view>
  </scroll-view>
</view>
```

```css
.page { flex: 1; height: 100%; background-color: var(--color-surface); }
.page-scroll { flex: 1; }
.page-content {
  width: 100%;
  max-width: var(--layout-content);
  margin: 0 auto;
  box-sizing: border-box;
  padding: var(--space-6);
}
.page-title { font-size: var(--text-h1); line-height: 1.25; color: var(--color-ink); }
.page-desc { font-size: var(--text-body); line-height: 1.65; color: var(--color-muted); }
```

### 演示页

模块页统一放 `pages-template/blocks/`，根节点同样加 `themeClass`；可以 `@import '../common/demo.css';` 复用按钮、输入、卡片样式。不要复制一套 demo.css。展示壳和状态示例放 `pages-template/showcase/`。

组件文档首行写 `<h5-demo src="pages-template/components/basic/button/button" />`，由 `.agents/tools/docs/build-docs.mjs` 编译成 demo 块；站点里点击“打开示例”跳到对应 demo 路由，不在文档内嵌 iframe。样板见 `docs/components/button.md` 与 `pages-template/components/basic/button/button.uvue`。

## 9. 窗口等级与宽屏骨架

断点只看窗口宽度，不按设备名或 UA 判断；平台能力差异用 `#ifdef`。

| 等级 / 类名 | 宽度 | 典型场景 | 布局 |
| --- | --- | --- | --- |
| compact (`is-compact`) | < 600 | 手机竖屏 | 单列、顶部导航 |
| medium (`is-medium`) | 600–899 | 大屏手机、平板竖屏 | 单列或两列，仍用顶部导航 |
| wide (`is-wide`) | ≥ 900 | 平板横屏、桌面浏览器 | 页面外壳 + 侧栏，内容区可多栏 |
| content (`is-content`) | ≥ 1000 | 宽内容区 | 内容页左右分栏 |
| contentWide (`is-content-wide`) | ≥ 1200 | 超宽内容区 | 工具页左右分栏、结果常驻 |
| headerCompact (`is-header-compact`) | < 640 | 紧凑头部 | 缩小头部高度、隐藏次要信息 |

读取窗口等级：

```js
import { useWindowSize, usePageWindowSize } from '@/common/layout';

const { windowClass, isWideScreen } = useWindowSize();
usePageWindowSize(); // 页面级调用，处理 App 旋转和分屏
```

`windowClass` 会同时带上 `is-compact` / `is-medium` / `is-wide`，以及 `is-content` / `is-content-wide` / `is-header-compact`。应用页面和组件**不要写 `@media` 宽度查询**：各端支持版本不一致，统一在根节点挂 `windowClass`，CSS 用 `.is-wide .xxx` 这类后代选择器。`@media (hover: hover)` 等非宽度查询仍可使用。

### 9.1 响应式配方：先写 compact，再做增强

多端美观不是把桌面样式压成 100% 宽，而是每个区块在 compact 下都有独立配方。基线：

| 项目 | compact（< 600） | medium（600–899） | wide+（≥ 900） |
| --- | --- | --- | --- |
| 页面留白 | 左右 16–20px，顶部 40–56px | 左右 24px | 内容居中，最大宽度 + 左右 32px |
| 首屏标题 | 32–40px / 40–48px 行高 | 40–48px | 48–56px / 56–64px |
| 卡片网格 | 1 列列表行：索引在左、标题/描述居中、箭头在右 | 2 列卡片 | 2 列，`is-content` 4 列 |
| 卡片内边距 | 14–16px | 20px | 20–24px |
| 区块间距 | 12–16px | 16–24px | 24–32px |
| 正文 | 15–16px，左右留白 ≥16px | 16px | 行宽 640–720px 封顶 |
| 触控目标 | ≥44×44px | ≥44×44px | 鼠标可用时 32–36px 可接受 |

落地约定：

1. 基础样式写 compact 单列，`.is-medium` / `.is-wide` / `.is-content` 只做增强，不反向覆盖。
2. 网格瓦片在 compact 下换成「列表行」结构：索引、标题、描述、箭头重新对齐，不能只把卡片拉成 100% 宽。
3. 桌面 hover 才出现的信息（箭头、次级操作），compact 必须有常驻替代。
4. 一屏只讲一件事：compact 下描述不超过两行，次要说明放到下一屏或折叠。
5. 页面根节点保留 `themeClass` + `windowClass`，并调用 `usePageWindowSize()`。

### 9.2 布局门禁

`npm test` 里的 `check-layout.sh` 除了检查断点来源、rpx、`@media`、`usePageWindowSize()`，还拦截：

- `width: calc(...%)`、`flex-basis: calc(...%)`、`grid-template-columns` 写在 `.is-*` 之外；
- 应用页面直接读 `windowWidth` / `innerWidth` / `deviceType`；
- 非宽高属性使用 rpx。

视觉类问题仍需在 375 / 768 / 1440 三档视口人工或浏览器脚本回归：无横向溢出、首屏关键区块可见、卡片列数与断点一致。

宽屏外壳：

```vue
<web-header section="demo" />
<app-shell :items="demoItems" active="request" side-title="演示">
  <scroll-view class="page-scroll" direction="vertical">
    <!-- 内容 -->
  </scroll-view>
</app-shell>
```

- `items` 结构：`{ key, label, note, path }`；没有 `path` 的项是静态说明。
- `side-position` 默认 `left`，可设为 `right`。
- 侧栏只在 `wide` 且 `items` 非空时出现；`compact` / `medium` 不渲染侧栏。
- 页面根节点仍保留 `themeClass`、`windowClass` 和 `<web-header>`。
- 首页不使用 `app-shell`，由分区内容自己组织；文档页使用 `pages-template/docs/detail.uvue` 的 sidebar + 正文 + TOC 骨架。

页面类型规则：

- 内容页：保持单列居中，宽屏不要把正文拉满；用侧栏或辅助信息利用横向空间。
- 工具页：宽屏左右分栏，结果区常驻；窄屏上下排列。
- 列表/详情：宽屏左列表右详情（页面当组件）；窄屏列表跳详情。
- 表单/登录：最大宽度 420–640，居中。
- 演示目录：宽屏双列卡片，窄屏单列清单。
- 文档页：`wide` 起左侧目录，`content-wide` 起再加右侧 TOC；窄屏用抽屉目录，组件示例跳转到 uvx demo 页。

滚动规则：

- H5 页面高度 `100%` 时，页面根节点不要写 `overflow: hidden`，否则超过一屏的内容会被直接裁掉。
- 应用页面用 `scroll-view` 承载长内容；`uvx-page` 的 H5 分支必须保持 `overflow: visible` + `flex-shrink: 0`，让内容撑开页面。
- 提交前跑 `bash .agents/tools/project/check-layout.sh`，它会检查 `uvx-page` 的滚动保护。

交互与密度：

- hover 样式包在 `@media (hover: hover) and (pointer: fine)` 里，不要把功能只挂在 hover 上。
- 触摸目标不小于 44px；桌面控件可以更紧凑。
- 宽屏正文行宽控制在 45–75 个字符。

## 10. 站点多语言

- 根目录 `locale/{zh-Hans,zh-Hant,en}.json` 是 vue-i18n 词条；`uni_modules/uvx-ui/locales/` 是组件库词条，两套不要混用。
- `i18n.ts` 初始化 vue-i18n，`main.ts` 里 `app.use(i18n)`；页面和组件用 `useI18n()` 的 `t()`。
- 首次启动的语言检测：先读本地 `app-locale`；App 端用 `uni.getAppBaseInfo().appLanguage` / `uni.getDeviceInfo().osLanguage`，Web / 小程序才用 `uni.getLocale()`（该 API 在 Android / iOS / HarmonyOS 不可用）。
- 切换语言用 `i18n.ts` 的 `setAppLocale(id)`：同步 vue-i18n 和 uvx-ui `setLocale`，并持久化 `app-locale`。不要调用 `uni.setLocale`，uvx-ui 的 `onLocaleChange` 会把它映射成 `zh-Hans`，导致组件语言包失配。
- uvx-ui 的组件文案走 `uni_modules/uvx-ui/locales/` 内置语言包；需要覆盖时在 `main.uts` 安装后调用 `appendLocale`，项目根目录不再需要 `locales/`。
- 文档数据由 `.agents/tools/docs/build-docs.mjs` 生成；英文组件正文缺失时回退中文并提示，不要用机翻填充技术文档。
- 提交前跑 `bash .agents/tools/project/check-platform.sh`（已接入 `npm test`），它检查语言 / 系统主题 API 是否在正确的条件编译分支。

## 11. AI 工作流

1. 读 `AGENTS.md` 和本文件。
2. 读 `.agents/design-systems/current` 和对应 `DESIGN.md`。
3. 判断页面类型：内容、工具、表单、商品；不要拿一套系统的规则套另一类页面。
4. 页面根节点加 `themeClass`；颜色/字号/间距只引用 token；组件优先 `uvx-*`。
5. 提交前跑：

```bash
bash .agents/tools/project/design.sh check
bash .agents/tools/project/check-design.sh --files pages/<新页面>.uvue
bash .agents/tools/project/check-layout.sh
npm test
```

`check-design.sh` 会拦紫色渐变、硬编码色值、emoji、过小字号和直接写死的圆角/阴影。`check-layout.sh` 会拦应用页面里的 `@media` 宽度查询、直接读窗口宽度、`rpx` 用在字号/间距/圆角，以及漏掉 `usePageWindowSize()`。已知例外用 `--allow <关键词>`。

6. 新增或改动 UI 后至少跑一次 H5 编译；涉及小程序再跑 `cli publish mp-weixin --project . --upload false`（没有真实 AppID 时以“编译成功”为准）。

## 12. 已知坑

- `uvx-page` 会自动加 `uvx-light`/`uvx-dark`；用普通 `<view>` 做根节点时，必须自己加主题类。
- 只引 `index.scss` 不给根节点主题类，按钮背景和文字变量会缺失。
- `theme.scss` 是编译期默认值，升级 `uni_modules` 会被覆盖；运行时换肤只改 CSS 变量。
- 微信小程序没有真实 AppID 时，`cli publish` 能编译成功但开发者工具会报 `code 10`，这不是页面代码错误。
- `editorial-ink` 的内容宽度是 820px；把商品列表或数据表套进去会显得空，先换系统或改布局，不要只改颜色。
