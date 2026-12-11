## 未发布
- 新增 Markdown 渲染组件 `uvx-markdown`：运行时解析、原生节点渲染、代码高亮/复制/折叠、表格、任务列表、脚注、数学公式、Mermaid、锚点、流式与安全过滤
- 新增 Markdown 目录组件 `uvx-markdown-toc`
- 优化 Markdown 标题层级字号与锚点尺寸、收紧块间距，提示块/引用块改为无左边框的圆角卡片；表格支持按内容自适应列宽、拖拽调整列宽与 4px 细滚动条
- Markdown 公式与 Mermaid 改用内置离线资源；行内公式复杂结构自动升级为块级渲染；脚注引用改为右上角上标
- Markdown 公式、Mermaid 与图片支持复制/下载图片，App 端可保存到相册
- Markdown 目录组件支持折叠，示例页调整为“标题 → 目录 → 正文”并去掉重复标题
- Markdown 新增 default / github / vue / ink 四套主题与浅色、深色、跟随系统模式，支持通过 CSS 变量自定义主题
- 整理 Markdown 内部结构：递归渲染器与代码/表格/公式/Mermaid/图片块统一收纳到 `uvx-markdown/blocks/`，依赖方向改为 `uvx-markdown → blocks → lib` 单向，内部组件不再占用公共组件目录
- `uvx-markdown-toc` 标题与展开/收起文案接入组件库语言包，文档站右侧大纲改用该组件并移除重复实现
## 1.0.2 (2026-12-06)
- 修复弹层内 Picker 滚轮、Calendar 年月选择无法滑动的问题
- 修复 Text/Input/Textarea/Search/LoadMore 多实例同页时内容上下被压裁的问题
- 修复 Input/Textarea 未传入 formatter 时控制台 Missing required prop 告警（全库带默认值 Props 属性改为可选）
- 优化 Button 点击态与 Swiper 视频轮播的跨平台兼容性
## 1.0.1 (2026-10-21)
- 新增 Barcode 条形码、Signature 签名板和 RegionPicker 地区选择组件
- 优化 QRCode 图片导出能力及多个组件的跨平台兼容性
- 修复 Vtabs 在 Web 端程序化滚动后锁定的问题
- 修复 DatetimePicker 未传入过滤器或格式化器时的类型问题
## 1.0.0 (2026-10-08)
首次发布
