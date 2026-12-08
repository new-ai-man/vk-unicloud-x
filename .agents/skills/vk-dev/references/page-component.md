# 页面与组件约定

- 页面：`pages/<module>/<page>/<page>.uvue`，`<script setup>`，页面级状态自己持有。
- 共享组件：根 `components/`；页面局部组件：页面目录下 `components/`。
- `v-model`：`defineProps({ modelValue: ... })` + `defineEmits(['update:modelValue'])`。
- 不直接引第三方 UI 库；样式用项目已有 CSS 变量/类。
- 必须有加载、错误、空状态；异步操作要防重复提交。
- 交互验收：快捷按钮、重置、`readonly`、`disabled` 都要实际点击验证。
