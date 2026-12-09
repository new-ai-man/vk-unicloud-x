# uvx-ui 审计（文档 / 移植 / 宽屏）

审计时间：2026-12-08
审计对象：`uvx-ui`（uni-app x 组件库，第三方，MIT）

## 结论先说

1. **它是真的 uv-ui 体系移植/重写，不是同名壳子。** 组件命名、Props、注释和样式变量高度对应；核心组件在 H5 实测可渲染、可交互。
2. **但不是 uv-ui 的无缝替代。** 有组件缺失、Props 改名/收窄、默认值变化、平台支持不一致；没有看到自动化移植测试，主要靠示例页人工验证。
3. **文档明显滞后于代码，不能按安装页照抄。** 文档停在 1.0.0 前后（2026-10-08），代码已到 1.0.3（2026-12-07）；安装依赖、组件数量、支付宝支持、1.0.1+ 新组件都对不上。
4. **宽屏确实没有适配。** 包元数据 `widescreen: "x"`；1440px 下按钮被拉到 1392px 宽、高度仍 40px，弹窗默认 650rpx 会变成约 1248px 宽。它适合手机/小程序，不适合直接做桌面端主 UI。

## 版本与来源

| 项 | 值 |
|---|---|
| 文档仓库 | `https://gitee.com/toothdy/uvx-ui-doc.git` |
| 文档 commit | `431981c90232dd7af1a56427f979a5dfad30afde` |
| 文档日期 | 2026-10-08 16:20:32 |
| 文档文件数 | 86 个 Markdown |
| 代码仓库 | `https://gitee.com/toothdy/uvx-ui.git` |
| 代码最新 commit | `42403be87f32b0c830dce8c2f2d513c55592ed06` |
| 代码最新版本 | 1.0.3（2026-12-07） |
| 当前项目安装 | 1.0.2（`uni_modules/uvx-ui/package.json`） |
| 许可证 | MIT，`Copyright (c) 2025 牙学长` |

代码提交时间线（摘录）：

- 2026-10-08：首次发布 1.0.0（文档也停在这时）
- 2026-10-21：1.0.1，新增地区选择、条形码、签名板，移除 `lime-dayuts`
- 2026-12-06：1.0.2，弹层触摸拦截、根容器 `flex:1` 压裁、Props 可选
- 2026-12-07：1.0.3，签名保存、支付宝小程序适配、Subsection 重构、Swiper/滑块修复

## 与 uv-ui 的关系

`uvx-ui` 的 `package.json` 关键词直接包含 `uvui,uv-ui`，组件目录、Props 命名和注释与 uv-ui 高度一致；例如 `uvx-button` 的 `hairline/type/size/shape/plain/disabled/loading/...` 与 uv-ui 的 `uv-button` 基本同构。

### 覆盖度

- uv-ui 源仓库：79 个 `uv-*` 组件目录。
- uvx-ui：101 个 `uvx-*` 组件目录（含 `grid-item`、`form-item`、`tabbar-item` 等子组件）。
- uv-ui 有、uvx 没有的实际组件：`uv-calendars`（多日历）、`uv-skeletons`（多骨架屏；单骨架 `uvx-skeleton` 已有）。
- uvx 还新增了 `signature`、`barcode`、`region-picker`、`float-view`、`float-drawer` 等。

### API 差异（抽样）

| 组件 | uv-ui | uvx-ui | 影响 |
|---|---|---|---|
| `button` | `customTextStyle`、`dataName` | 改为 `uTextStyle`；去掉 `dataName` | 旧代码直接迁移会丢样式/参数 |
| `button` | `loadingText` 可 `String\|Number`，默认空 | 只 `String`，默认“加载中” | 类型变窄、默认文案变化 |
| `button` | `showMessageCard` 默认 `true`，`lang` 默认 `en` | 默认 `false`，`lang` 默认 `zh_CN` | 行为变化 |
| `popup` | `show` prop + `change` 事件 | 改为 `ref.open()/close()`，无 `show` prop | 不能按旧写法直接控制显隐 |
| `input` | 有 `autoBlur`、`ignoreCompositionEvent` | 没有这两个 Props | 输入法/失焦细节可能不同 |
| `picker` | 有 `immediateChange` | 没有 | 滚动过程中是否即时触发变化不同 |

结论：**API 是“近似兼容”，不是“可直接替换”**。迁移要按组件逐个核对 Props、默认值和事件。

## H5 实测（当前项目，1.0.2）

测试条件：HBuilderX 5.38、uni-app x H5、Chrome 158、VDOM 模式；未测试 Android/iOS/鸿蒙/微信/支付宝。

已验证：

- `uvx-page` + `uvx-button` 正常渲染；按钮点击回调触发。
- `uvx-input` 可输入，`v-model` 更新。
- `uvx-grid`/`uvx-grid-item`、`uvx-cell-group`/`uvx-cell` 正常渲染。
- 主题变量需要 `uvx-page` 根节点（它会给根节点加 `uvx-light`/`uvx-dark`）。**如果只引 `index.scss` 而不用 `uvx-page` 包裹，`--uvx-*` 变量没有作用域，按钮背景/文字会异常。** 文档没有把这个前提讲清楚。
- 组件内部在 Web 端会渲染原生 `button` 层；用选择器点击时要找 `.uvx-button__native`，不要只点外层 `view`。

未验证：

- Android/iOS/鸿蒙的原生渲染差异。
- 微信小程序、支付宝小程序（1.0.2 明确不支持支付宝；1.0.3 才补，但 package 平台矩阵仍标 alipay `-`）。
- 所有 101 个组件的交互和边界情况。

## 宽屏实测

包元数据：`dcloudext.widescreen: "x"`，即作者明确未声明宽屏适配。

在当前项目临时测试页测量（同一套 `rpx` 布局）：

| 视口 | 按钮宽度 | 输入框宽度 | 面板宽度 |
|---:|---:|---:|---:|
| 375px | 327px | 327px | 351px |
| 768px | 670px | 670px | 719px |
| 1440px | 1392px | 1392px | 1416px |

1440px 下按钮高度仍是 40px，形成“超宽扁条”；不是比例放大，也不是桌面布局。源码里 96 处固定 `width` 声明；`uvx-modal` 默认 `width: 650rpx`，1440px 下约 `650/750*1440 = 1248px`；`uvx-toast` 的 `max-width: 600rpx` 约 1152px。组件没有 `max-width` 或断点约束。

uni-app x 官方的宽屏方案是：

- Web 窗体级：`pages.json` 配 `leftWindow` / `topWindow` / `rightWindow`；
- 跨端组件级：用 `uni.getWindowInfo().windowWidth` / `match-media` 判断，宽屏分栏、窄屏单列。

这不是 uvx 一个库能自动解决的问题；但选它做主 UI 时，必须自己补这一层。

## 建议

### 如果主要目标是手机 App / 微信小程序

可以用，但要：

1. 锁定 `uni_modules/uvx-ui` 版本，不要盲目追文档；升级前按目标平台跑示例。
2. 页面根节点统一用 `uvx-page`，保证主题变量生效。
3. 以项目内源码的 `types/index.uts` 为准核对 Props；文档只做概念入口。
4. 支付宝小程序必须单独验证；当前 1.0.2 不支持，1.0.3 也只是“新增适配”，平台矩阵仍标 `-`。
5. `uvx-icon` 的 `@font-face` 固定引用 `/static/custom-icon.ttf`；缺失时 Web 可能不报错、`mp-weixin` 会编译失败。模板已用 `uvx-icons.ttf` 副本占位，自定义图标时替换。

### 如果 Web / 桌面是重要目标

不要把 uvx 当桌面 UI 基座。两个选择：

- **保留 uvx**：加应用壳（`max-width: 960px` 居中）、桌面分栏（`leftWindow` 或响应式两栏）、弹窗/Toast 宽度上限；逐页做桌面 QA。
- **桌面优先**：不用 uvx 做页面骨架，改用自定义布局/设计系统；uvx 只作为移动端组件补充。

### 对当前模板的建议

当前模板是手机端起步项目，uvx 可以作为组件层；但 README 必须写清楚“移动优先、宽屏未适配”，不要把 `widescreen` 当成已支持。若模板要同时交付 Web 桌面，应先加统一的应用壳和宽屏示例页，再谈“主库”。

## 证据索引

| 事实 | 位置 |
|---|---|
| 1.0.2、`widescreen:"x"`、平台矩阵 | `uni_modules/uvx-ui/package.json:4`、`:36` |
| 页面主题类名 `uvx-light`/`uvx-dark` | `uni_modules/uvx-ui/components/uvx-page/uvx-page.uvue:22`、`:59` |
| Modal 默认宽度 650rpx | `uni_modules/uvx-ui/components/uvx-modal/uvx-modal.uvue:170` |
| Button 的 `loadingText`/`lang`/`showMessageCard`/`uTextStyle` | `uni_modules/uvx-ui/components/uvx-button/types/index.uts:19`、`:26`、`:31`、`:41` |
| 官方宽屏方案 | `.agents/docs/uni-app-x/adapt.md`（commit `46bbac11`） |
| 宽屏截图 | `/tmp/uvx-wide-1440.png`、`/tmp/uvx-wide2-1440.png`（临时测试文件，测试页已删除） |

## 复现命令

```bash
# 文档/代码来源
git ls-remote https://gitee.com/toothdy/uvx-ui-doc.git HEAD
git ls-remote https://gitee.com/toothdy/uvx-ui.git HEAD

# 当前项目版本
grep '"version"' uni_modules/uvx-ui/package.json

# 宽屏元数据
grep -n 'widescreen' uni_modules/uvx-ui/package.json

# 文档快照
python3 .agents/skills/uni-docs/scripts/uni_docs.py status | grep uvx
python3 .agents/skills/uni-docs/scripts/uni_docs.py search uvx-ui "button" --limit 3 --refresh offline
```
