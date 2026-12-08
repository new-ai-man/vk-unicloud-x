<!-- UTSCOMJSON.glass-effect-view.name -->

<!-- UTSCOMJSON.glass-effect-view.description -->

本组件适合在iOS26以上制作顶部的左上返回箭头或右上悬浮按钮。
液态玻璃的tabbar，一般不使用本组件，而是在[pages.json](../collocation/pagesjson.md#pages-tabbar)中配置tabbar的glassEffect属性。
如果使用本组件实现tabbar，自定义性会强于pages.json的tabbar，但无法实现iOS UITabBar左右滑动item的动效。

<!-- UTSCOMJSON.glass-effect-view.readme -->

<!-- UTSCOMJSON.glass-effect-view.compatibility -->

- iOS26以下：组件降级为系统毛玻璃效果，"regular" 映射为系统标准毛玻璃材质，"clear" 映射为更轻、更透明的毛玻璃材质，interactive、tint-color 属性将不生效。
- 液态玻璃（Liquid Glass）是iOS26特有效果。它和毛玻璃在显示效果、触摸效果上并不一样。但多端适配时，其他平台应该和iOS26以下一样，降级为毛玻璃效果。毛玻璃/背景高斯模糊使用css的[backdrop-filter](../css/backdrop-filter.md)实现。

<!-- UTSCOMJSON.glass-effect-view.attribute -->

<!-- UTSCOMJSON.glass-effect-view.fileFormates -->

<!-- UTSCOMJSON.glass-effect-view.event -->

<!-- UTSCOMJSON.glass-effect-view.component_type -->

<!-- UTSCOMJSON.glass-effect-view.children -->

### Tips@tips

- 玻璃材质需要实时采样和合成背景内容。大量创建、重叠或在长列表中频繁复用玻璃组件可能增加 GPU 合成开销造成卡顿。

<!-- UTSCOMJSON.glass-effect-view.example -->

<!-- UTSCOMJSON.glass-effect-view.reference -->
