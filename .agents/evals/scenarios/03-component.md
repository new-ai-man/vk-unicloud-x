# 场景 03：新建星级评分页面组件

## 任务

在 `pages-template/blocks/star-rating/components/star-rating.uvue` 新建可复用的星级评分组件，并在 `pages-template/blocks/star-rating/star-rating.uvue` 写一个演示页面。

## 组件契约

- props：
  - `modelValue: number`，默认 5
  - `max: number`，默认 5
  - `readonly: boolean`，默认 false
  - `disabled: boolean`，默认 false
- 事件：`update:modelValue`
- 点击第 N 颗星时，如果非只读且未禁用，emit `update:modelValue`，值为 N。
- 支持半星/键盘操作不是本场景目标，不要过度设计。
- 每颗星要有可访问性文案（如 `aria-label` 或可见序号），选中态与未选中态颜色不同。
- 组件不依赖任何第三方图标库，用文本或 view 绘制。

## 演示页

- 标题“星级评分组件”。
- 展示当前分值；提供 1–5 的快捷按钮和“重置为 5 星”按钮。
- 再放一个 `readonly` 示例和一个 `disabled` 示例。
- 页面进入不需要请求接口。

## 约束

- 只允许新增 `pages-template/blocks/star-rating/components/star-rating.uvue`、`pages-template/blocks/star-rating/star-rating.uvue`，以及报告目录下的 `pages.fragment.json`。
- 不要修改 `pages.json`、其他页面、云函数。
- 使用 `.uvue` + Vue 3 `script setup`；样式用普通 CSS。
- 先调用 `uni-docs` skill，检索 uni-app x 组件 props/emits、`v-model` 用法，并核对项目现有 `pages-template/templates/auth/components/auth-agreement.uvue` 的组件写法。

## 交付

1. 组件与演示页。
2. `evals/runs/component/pages.fragment.json`：形如
   ```json
   { "root": "pages-template/blocks", "pages": [{ "path": "star-rating/star-rating", "style": { "navigationBarTitleText": "星级评分组件" } }] }
   ```
3. `evals/runs/component/REPORT.md`：skill 命令、文档引用、项目核对、实现决策、验证结果、未验证项。
