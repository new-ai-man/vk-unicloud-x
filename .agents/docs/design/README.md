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

`pages.json` 的 `globalStyle.navigationStyle` 已是 `custom`，新页面必须放 `web-header`，不要再依赖原生导航栏。演示区页面用 `section="demo"`，登录相关用 `section="auth"`。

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

规则：

- 页面里不写 `#111111`、`#f7f7f7` 这类主色/背景色；只允许主题文件、品牌 logo、状态色、第三方色板写死，并在旁边说明原因。
- `var(--main-color)` 是兼容旧页面的强调色别名；新代码用 `--color-accent`。
- 正文字号不小于 14px；正文颜色不要用 `--color-muted` 之外的浅灰。

## 6. 主题与明暗切换

```vue
<theme-switcher />
```

`components/theme-switcher/theme-switcher.uvue` 是唯一入口；它读写 `common/theme/index.js`，主题和明暗模式都存本机。不要在页面里另写 `uni.setStorageSync('theme', ...)`。

明暗模式有 `auto` / `light` / `dark` 三态：

```js
import { mode, resolvedMode, setMode, toggleMode } from '@/common/theme';
setMode('dark');   // 手动深色
setMode('auto');   // 跟随系统
toggleMode();      // 浅/深切换
```

`auto` 在 H5 用 `prefers-color-scheme`，App/小程序用系统主题 API；`resolvedMode` 是最终生效值。手动切换后会同步 uvx 的 `setTheme`，让输入框、picker、slider 等依赖 `isDark` 的组件也一起变暗。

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
4. `uvx` 的 `widescreen` 是 `"x"`，不要指望它自动做桌面布局；宽屏由页面 CSS 断点负责。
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

完整可运行示例：`pages/demo/design/design.uvue`。它同时验证设计系统信息、主题切换、按钮、输入、开关和单元格。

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

演示页统一放 `pages/demo/`，根节点同样加 `themeClass`；可以 `@import '../../common/demo.css';` 复用按钮、输入、卡片样式。不要复制一套 demo.css。

需要“PC 看文档 + 手机 iframe 预览”时，用 `docs/` 的 VitePress 站点；组件页首行写 `<h5-demo src="pages/...">` 指向示例页：

```md
<h5-demo src="pages/basic/button/button" />
```

H5 先运行、并确认是 demo 模式（`npm run pages:demo`），文档站再启动（默认 5175）。手机/窄屏只显示文档正文，iframe 在宽屏显示；不解析 Markdown，不另建演示页面壳。样板见 `docs/components/button.md` 与 `pages/basic/button/button.uvue`。

## 9. AI 工作流

1. 读 `AGENTS.md` 和本文件。
2. 读 `.agents/design-systems/current` 和对应 `DESIGN.md`。
3. 判断页面类型：内容、工具、表单、商品；不要拿一套系统的规则套另一类页面。
4. 页面根节点加 `themeClass`；颜色/字号/间距只引用 token；组件优先 `uvx-*`。
5. 提交前跑：

```bash
bash .agents/tools/project/design.sh check
bash .agents/tools/project/check-design.sh --files pages/<新页面>.uvue
npm test
```

`check-design.sh` 会拦紫色渐变、硬编码色值、emoji、过小字号和直接写死的圆角/阴影。已知例外用 `--allow <关键词>`。

6. 新增或改动 UI 后至少跑一次 H5 编译；涉及小程序再跑 `cli publish mp-weixin --project . --upload false`（没有真实 AppID 时以“编译成功”为准）。

## 10. 已知坑

- `uvx-page` 会自动加 `uvx-light`/`uvx-dark`；用普通 `<view>` 做根节点时，必须自己加主题类。
- 只引 `index.scss` 不给根节点主题类，按钮背景和文字变量会缺失。
- `theme.scss` 是编译期默认值，升级 `uni_modules` 会被覆盖；运行时换肤只改 CSS 变量。
- 微信小程序没有真实 AppID 时，`cli publish` 能编译成功但开发者工具会报 `code 10`，这不是页面代码错误。
- `editorial-ink` 的内容宽度是 820px；把商品列表或数据表套进去会显得空，先换系统或改布局，不要只改颜色。
