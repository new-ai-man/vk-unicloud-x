## backdrop-filter


<!-- CSSJSON.backdrop-filter.description -->

<!-- CSSJSON.backdrop-filter.compatibility -->

<!-- CSSJSON.backdrop-filter.syntax -->

<!-- CSSJSON.backdrop-filter.values -->

<!-- CSSJSON.backdrop-filter.defaultValue -->

<!-- CSSJSON.backdrop-filter.unixTags -->

<!-- CSSJSON.backdrop-filter.example -->

<!-- CSSJSON.backdrop-filter.reference -->

## tips
- 毛玻璃并非iOS液态玻璃，iOS液态玻璃另见[文档](../component/glass-effect-view.md)
- Android 端，无法取样 `SurfaceView`、`GLSurfaceView` 等使用独立 Surface 渲染的内容，叠加在其上的元素取到的背景会是空白、看不到模糊效果，这类场景需要渲染方改用 `TextureView`（如地图组件、CameraX `PreviewView` 的 COMPATIBLE 模式）。