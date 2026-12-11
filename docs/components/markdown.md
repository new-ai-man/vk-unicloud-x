<h5-demo src="pages-template/components/other/markdown/markdown" title="Markdown 渲染" />

# Markdown 渲染

`uvx-markdown` 是面向 uni-app x 的运行时 Markdown 渲染组件。它把 Markdown 解析成结构化 Block，再用原生 `view` / `text` / `scroll-view` 渲染；只有块级公式和 Mermaid 会借助 iframe / `web-view` 加载渲染引擎。

示例页包含从标题、行内样式、列表、代码、表格到提示块的完整语法清单；手机壳预览内可以上下滚动查看。

## 平台兼容性

| Android | iOS | 鸿蒙 | H5 | 微信 |
| :-: | :-: | :-: | :-: | :-: |
| √ | √ | √ | √ | √ |

正文、列表、代码、表格等使用 uvue 原生节点，Web、App、小程序走同一套解析与渲染逻辑；公式与 Mermaid 按平台选择 iframe / `web-view` / 源码降级。首次接入新平台时，建议先运行本页示例确认字体和滚动表现。

### 能力

| 能力 | 说明 |
| :--- | :--- |
| 标题 | ATX（`#`）和 Setext（`===` / `---`）两种写法 |
| 基础语法 | 段落、加粗、斜体、嵌套强调、删除线、行内代码、分割线 |
| 链接 | 行内链接、引用式链接、裸 URL、裸邮箱、`<https://...>` |
| 图片 | 行内图片、引用式图片、预览、保存到相册、复制图片/链接 |
| 列表 | 有序 / 无序 / 嵌套 / 任务列表 / 松散列表 |
| 代码块 | 围栏代码块、四空格缩进代码块、语言标签、语法高亮、复制、自动换行、最大高度折叠 |
| 表格 | GFM 表格、列对齐、按内容自适应列宽、拖拽列宽、细滚动条、横向滚动 |
| 引用与提示 | 引用块（含 lazy continuation）、`::: tip` / `::: warning` / `::: danger` 等提示块 |
| 脚注 | `[^id]` 引用与 `[^id]: 定义`，按首次引用顺序生成文末脚注区，支持回跳 |
| 数学公式 | 块级 `$$...$$` / ` ```math ` 用 WebView 渲染 KaTeX；行内 `$...$` 轻量排版，复杂结构自动升级块级；支持复制/下载 PNG |
| Mermaid | ` ```mermaid ` 围栏用内置 Mermaid 渲染图表，离线可用；支持复制/下载 PNG，失败时回退为源码 |
| 锚点与目录 | 标题自动生成 id，`ready` 返回目录，支持 `scrollToAnchor` 和可折叠的 `uvx-markdown-toc` |
| 主题 | 内置 default / github / vue / ink 四套主题，支持浅色、深色与跟随系统 |
| 流式内容 | `streaming` 模式下合并解析，适合 AI 输出 |
| 安全 | 默认剥离原生 HTML，拦截 `javascript:` / `data:` 等危险地址 |

## 基础用法

```vue
<template>
  <uvx-markdown :content="markdown" @ready="onReady" @link="onLink" />
</template>

<script setup>
  const markdown = `# 标题

支持 **加粗**、\`行内代码\` 和 [链接](https://example.com)。

\`\`\`ts
const message: string = 'hello';
\`\`\`
`;

  function onReady(payload) {
    console.log('目录', payload.toc);
  }

  function onLink(href) {
    console.log('点击链接', href);
  }
</script>
```

## 主题

内置四套主题，切换 `theme` 即可：

| 主题 | 风格 |
| :--- | :--- |
| `default` | 中性配色，跟随应用语义色 |
| `github` | 蓝色链接、灰色代码底、标题分隔线、直角感 |
| `vue` | 绿色强调色、柔和浅底、圆角卡片 |
| `ink` | 暖纸底、琥珀色强调、衬线标题 |

`mode` 控制明暗：`auto` 跟随系统 / 页面主题，`light` 强制浅色，`dark` 强制深色。每套主题都有对应的深色配色。

```vue
<uvx-markdown :content="markdown" theme="github" mode="dark" />
```

自定义主题：覆盖 `.uvx-markdown` 或页面根节点上的语义变量即可，例如：

```css
.uvx-markdown {
  --uvx-primary: #7c3aed;
  --uvx-text-main: #111827;
  --uvx-text-content: #374151;
  --uvx-text-tips: #6b7280;
  --uvx-border: #e5e7eb;
  --uvx-container: #f9fafb;
  --uvx-hover: #f3f4f6;
}
```

## 属性

| 属性 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `content` | String | `''` | 原始 Markdown 内容 |
| `blocks` | Array | `[]` | 已解析的 Block JSON，优先级高于 `content` |
| `anchor` | Boolean | `true` | 是否在标题前显示 `#` 锚点 |
| `selectable` | Boolean | `false` | 是否允许选择文本 |
| `codeMaxHeight` | Number | `400` | 代码块折叠高度，`0` 表示不折叠 |
| `copyable` | Boolean | `true` | 代码块是否显示复制按钮 |
| `wrapCode` | Boolean | `true` | 代码块是否自动换行；关闭后横向滚动 |
| `previewImage` | Boolean | `true` | 图片点击是否调用 `uni.previewImage` |
| `streaming` | Boolean | `false` | 是否按流式内容合并解析 |
| `allowHtml` | Boolean | `false` | 是否保留原始 HTML；默认剥离标签 |
| `highlight` | Boolean | `true` | 是否在解析阶段做代码高亮 |
| `theme` | String | `default` | 内置主题：`default` / `github` / `vue` / `ink` |
| `mode` | String | `auto` | 明暗模式：`auto` 跟随系统，`light` 浅色，`dark` 深色 |

## 事件

| 事件 | 参数 | 说明 |
| :--- | :--- | :--- |
| `ready` | `{ toc }` | 解析完成，返回目录项 |
| `link` | `href` | 点击链接 |
| `image` | `src` | 点击图片 |
| `anchor` | `id` | 点击标题锚点 |
| `code-copy` | `{ lang, code }` | 点击代码块复制 |

## 目录与锚点

`ready` 返回的目录项包含 `id`、`level`、`text`。组件实例暴露 `getToc()` 和 `scrollToAnchor(id)`：

```vue
<uvx-markdown ref="markdownRef" :content="markdown" @ready="onReady" />
<uvx-markdown-toc :items="toc" :active="active" @select="onSelect" />

<script setup>
  import { ref } from 'vue';

  const markdownRef = ref(null);
  const toc = ref([]);
  const active = ref('');

  function onReady(payload) {
    toc.value = payload.toc;
  }

  function onSelect(id) {
    active.value = id;
    markdownRef.value.scrollToAnchor(id);
  }
</script>
```

`uvx-markdown-toc` 只负责展示目录，点击后派发 `select`，由页面决定滚动行为。`title` 不传时跟随组件库语言包（默认「本页目录」），多语言页面可传入已翻译标题。加上 `collapsible` 后标题行可展开/收起，配合 `:default-collapsed="true"` 默认收起以节省空间：

```vue
<uvx-markdown-toc
  :items="toc"
  :active="active"
  title="目录"
  collapsible
  :default-collapsed="true"
  @select="onSelect"
/>
```

## 预解析 Block

文档站可以在构建期把 Markdown 编译成 Block JSON，再交给组件渲染，运行期不需要再解析：

```vue
<uvx-markdown :blocks="doc.blocks" :code-max-height="360" />
```

## 安全说明

- 默认不渲染原生 HTML，标签会被剥离。
- 链接会拦截 `javascript:`、`data:`、`vbscript:` 协议。
- 图片地址会拦截 `javascript:`、`vbscript:` 和 `data:`。
- 公式与 Mermaid 在独立同源 iframe / WebView 中渲染，Mermaid 使用 `securityLevel: strict`，KaTeX 关闭 `trust`。
- 如需渲染外部内容，建议在业务层再做一次白名单校验。

## 脚注、公式与 Mermaid

### 脚注

```md
正文引用[^1]，同一脚注再次引用[^1]。

[^1]: 脚注定义支持 **加粗**、`行内代码` 和 [链接](https://example.com)。
```

脚注按首次引用顺序编号，文末自动追加脚注区。点击编号跳到定义，点击定义后的 `↩` 回到引用位置；未被引用的定义不会显示。

### 数学公式

````md
行内公式：$E = mc^2$

$$
\int_{0}^{1} x^2 \, dx = \frac{1}{3}
$$

```math
\sum_{i=1}^{n} x_i
```
````

- 块级公式（`$$` 或 ` ```math ` / ` ```latex ` 围栏）由 WebView 加载内置 KaTeX 渲染，支持分式、根号、矩阵等完整 TeX 语法。
- 行内公式 `$...$` 使用内置轻量排版，上下标、分式、根号、希腊字母、运算符等可直接在文字流中阅读；矩阵、多行、`\displaystyle` 等复杂结构会自动升级为块级 KaTeX，不需要手动改写。
- 货币写法 `$5-$10` 不会被误判为公式。

### Mermaid

````md
```mermaid
graph TD
  A[开始] --> B{是否支持}
  B -->|是| C[渲染图表]
  B -->|否| D[显示源码]
```
````

### 平台差异

| 平台 | 公式 / Mermaid 表现 |
| :--- | :--- |
| H5 | 组件内动态创建 iframe，加载 `static/markdown/math.html` / `mermaid.html`，按内容自动回传高度 |
| App | 使用 `<web-view>` 加载同一静态页，`contentheightchange` 自动同步高度；公式/图表导出会保存到系统相册 |
| 微信小程序 | `web-view` 只能全屏，组件降级为代码块并提示暂不支持图形渲染 |

KaTeX 0.16.11 与 Mermaid 10.9.1 已内置在 `static/markdown/vendor/`，公式与图表离线可用，不请求任何 CDN。升级版本时替换该目录即可。微信小程序不使用这些资源，`manifest.json` 的 `mp-weixin.packOptions.ignore` 已把 `static/markdown` 排除在打包之外。

## 复制与下载

- 块级公式、Mermaid 图表：右上角 `⋯` 菜单提供「复制图片」「下载图片」；App 端会保存到系统相册。
- 普通图片：右上角 `⋯` 或长按打开菜单，可预览、保存图片、复制图片（H5）或复制链接。
- H5 复制图片依赖浏览器 Clipboard 能力和 HTTPS/localhost 环境；不支持时会自动降级为下载 PNG。
- 公式导出使用本地 html2canvas，Mermaid 直接把 SVG 转成 2 倍分辨率 PNG，均不依赖网络。

## 表格列宽

表格会根据表头和单元格内容估算列宽（中文按双字宽计算）并自动填满容器；内容超宽时横向滚动，滚动条为 4px 细条。拖动表头列右侧边缘可调整列宽，行高随内容自动换行增长。

::: warning 当前范围

组件覆盖常用 GFM 子集，不是完整 CommonMark 实现。已支持 ATX / Setext 标题、缩进代码块、引用式链接与图片、裸链接/邮箱、嵌套强调、任务列表、表格、脚注、数学公式与 Mermaid。

暂不支持：定义列表、原生 HTML 渲染和完整的 CommonMark 边界规则。

:::

## 语法覆盖范围

已支持：

- ATX 标题、Setext 标题、段落、分割线
- 加粗、斜体、嵌套强调、删除线、行内代码、转义字符
- 行内链接、引用式链接、裸 URL、裸邮箱、`<https://...>` 自动链接
- 行内图片、引用式图片
- 有序 / 无序 / 嵌套 / 任务 / 松散列表
- 围栏代码块、四空格缩进代码块
- GFM 表格、列对齐、单元格行内样式
- 引用块、lazy continuation、`::: tip` 等提示块
- 脚注 `[^id]`、块级 / 行内数学公式、Mermaid 围栏
- 常用 HTML 实体（`&copy;`、`&hellip;`、`&#65;` 等）

暂不支持：

- 定义列表
- 原生 HTML 渲染（默认按文本剥离）
- 完整 CommonMark 的所有边界规则
