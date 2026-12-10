# 产品控制台 使用指南

## Read Order

1. 先读 `DESIGN.md`，确认视觉立场和反模式。
2. 再读 `tokens.css`，只使用语义 token，不写死色值/字号/圆角。
3. 需要换色时读 `themes.css`，只覆盖主题色，不改结构 token。
4. 页面实现参考 `pages-template/blocks/design-system/` 与 `.agents/docs/design/`。

## Design Highlights

- 高密度、低装饰的工具界面，适合后台、数据与操作型产品。
- 适合：管理后台、数据看板、开发者工具、操作密集型工作流。
- 结构 token 与主题色分离：换主题不改变排版、密度和交互。

## Do

- 页面根节点挂 `themeClass`，并优先使用 `uvx-page` 建立主题作用域。
- 用 `--space-*`、`--text-*`、`--color-*` 和 `--uvx-*` 语义变量。
- 交互控件保留 hover / focus / disabled 状态；移动端点击区不小于 44px。
- 宽屏用页面级响应式布局，不把移动端单列直接拉满。

## Avoid

- 避开：长文阅读、品牌官网、需要强情绪表达的营销页。
- 不引入紫色渐变、彩色光晕、玻璃拟态、emoji 图标。
- 不在业务页面另造一套颜色、字号或圆角体系。
