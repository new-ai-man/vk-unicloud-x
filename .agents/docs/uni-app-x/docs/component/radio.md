<!-- ## radio -->

<!-- UTSCOMJSON.radio.name -->

<!-- UTSCOMJSON.radio.description -->

<!-- UTSCOMJSON.radio.compatibility -->

<!-- UTSCOMJSON.radio.attribute -->

<!-- UTSCOMJSON.radio.event -->

<!-- UTSCOMJSON.radio.component_type -->

<!-- UTSCOMJSON.radio.children -->

### 注意事项

- Web 和 App 蒸汽模式，单选圆圈默认有 `5px` 的右外边距，用于与右侧文字留出间隔。当 `radio` 与选项文字作为同级节点上下排列时，这段外边距会使圆圈看起来偏左。要让圆心与文字的水平中心对齐，请在纵向排列的父容器上设置 `align-items: center`，并在 `radio` 上设置 `margin-right: 0`。
- 支付宝小程序不支持将文本或 `text` 组件放在 `radio` 组件内部。选项文本应与 `radio` 作为同级节点放置，通常可使用 `label` 包裹同级的 `radio` 和文本。

### 暗黑模式

App平台蒸汽模式从 5.25+ 起内置适配 radio 默认样式的暗黑模式。暗黑模式下，radio 未选中时背景色为 `#2c2c2c`，边框色为 `#656565`；选中时背景色和边框色为 `#007AFF`，图标颜色为 `#ffffff`；禁用时边框色为 `#373737`，图标颜色为 `#656565`。

<!-- UTSCOMJSON.radio.example -->

<!-- UTSCOMJSON.radio.reference -->
