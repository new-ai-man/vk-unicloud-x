<!-- ## image -->

<!-- UTSCOMJSON.image.name -->

<!-- UTSCOMJSON.image.description -->

<!-- UTSCOMJSON.image.compatibility -->

<!-- UTSCOMJSON.image.attribute -->

<!-- UTSCOMJSON.image.event -->

<!-- UTSCOMJSON.image.component_type-->

### 图片格式
- web平台支持的图片格式，不同浏览器有差异，可查询caniuse。
- 小程序平台支持的图片格式与浏览器类似。但由于不同小程序平台的webview版本不一样，需要具体查阅小程序平台的图片组件介绍。\
	注意：webp在不同小程序平台策略不同，有的需要打开 webp 属性，有的仅支持来自服务器的webp。
- App平台支持的图片格式如下：

| 图片格式| Android							| iOS												| HarmonyOS	| 备注																					|
| ---			| ---									| ---												| ---				| ---																					|
| BMP			| √										| √													| √					|																							|
| GIF			| √										| √													| √					|																							|
| ICO			| √										| √													| √					|																							|
| JPG			| √										| √													| √					|																							|
| PNG			| √										| √													| √					|																							|
| WebP		| √										| √													| √					|iOS 14+ 为硬解码，低版本为软解码（软解性能较低）	|
| HEIC		| √ (Android10+)			| √													| √					|																							|
| AVIF		| √ (HBuilder5.08+)	| √ (iOS16+)								| x					|系统支持硬解才有优势，使用三方软解还不如换用其他格式	|
| TIF			| x										| √													| x					|																							|
| SVG			| √ (HBuilder4.81+)	| √ (iOS13+ HBuilder4.81+)	| ️√				|	不支持svg动画。某些场景会解成位图渲染，[详见](#svg-support)		|


如需其他图片格式，可自行开发uts组件插件或搜索插件市场，如
- [apng插件](https://ext.dcloud.net.cn/search?q=apng&orderBy=Relevance&cat1=8&cat2=82)


### src路径支持说明

- 本地路径/static方式
	由于uni-app/uni-app x编译时，只把/static目录下的静态资源copy到app中，所以src均需指向/static目录下。
	其他目录的图片由于不会被打包进去，所以无法访问。
	app平台文件路径会存在大小写敏感问题，为了有更好的兼容性，建议统一按大小写敏感原则处理 [详情](../api/file-system-spec.md#casesensitive)

- 本地绝对路径file:///方式
	app-android平台形如`file:///storage/emulated/0/Android/data/io.dcloud.uniappx/apps/__UNI__4517034/www/static/test-image/logo.png`。
	访问本应用内的资源时无需使用本方式，推荐使用/static方式。上述地址受包名、appid影响。
	file:///方式一般用于download等公共目录。使用前需确保拥有相关权限。

- 支持网络路径
	* 支持http、https。
	* 安卓端image组件内部使用facebook的[fresco](https://github.com/facebook/fresco)库(2.5.0)，自带缓存策略，也会自动清理缓存。
	* iOS端image组件内部使用[SDWebImage](https://github.com/SDWebImage/SDWebImage)库(5.10.0)，自带缓存策略，默认7天缓存，缓存过期后会自动清理。
	* 鸿蒙平台 VDOM 模式 image 组件使用 arkUI 的 image 组件，缓存策略[另见](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ts-basic-components-image?ha_source=Dcloud&ha_sourceId=89000448)
	* 鸿蒙平台蒸汽模式image组件使用[imageknifepro](https://gitcode.com/openharmony-sig/imageknifepro)库(1.0.12)，自带缓存策略，内存缓存256张128MB，磁盘缓存512张128MB，超限采用LRU淘汰。

### svg注意事项@svg-support

1. web平台以外的平台，均不支持svg动画。动画推荐改用基于lottie的[animation-view](./animation-view.md)，全平台均支持。

2. svg图标换色注意事项：

非web平台，不管小程序还是App，均不支持内联svg标签，无法像web那样通过内联标签实现svg图标换色。
- 替代方案1：改用字体图标（推荐）。
- 替代方案2：准备多个svg，动态设置src。可以用独立文件，也可以使用 Data URL。但此方案无法通过css变量设置，暗黑适配时需要写脚本动态修改src。
- 替代方案3：小程序平台，可以利用 filter: drop-shadow 配合 overflow: hidden，可以将原图标的形状“投影”出新的颜色，并把原图标隐藏。App平台不支持此用法。

3. 鸿蒙平台部分情况会按位图渲染，失去矢量能力

svg 是矢量图片，可以无极缩放而不失真。但鸿蒙平台以下情况，会把svg转成位图渲染，此时将丢失矢量能力。
* 如果启用了 `flatten` 拍平，则会转为位图。
* 设置部分 `mode` 属性时会转为位图进行处理。`mode` 设置为 `scaleToFill/aspectFit/aspectFill/widthFix/heightFix` 可以保持矢量能力，设置为其它值会转位图处理。
* 如果 `src` 设置了 `data:image/svg+xml;base64,...` 这种形式的 data url，则会转为位图。
  （例外：鸿蒙系统 API ≥ 26 的时候不会转为位图；svg 图片中包含 `text` 内容的时候会被内部转换成 `path` 并本地缓存，实际使用不再是 data url 从而不会转换成位图）

<!-- UTSCOMJSON.image.children -->

<!-- UTSCOMJSON.image.example -->

<!-- UTSCOMJSON.image.reference -->

### tips
- image组件默认宽度为320px、高度为240px
- 在error事件里监听报错，并重新设置image组件的src，可实现自定义错误图。[详见示例代码](https://gitcode.com/dcloud/hello-uni-app-x/blob/master/pages/component/image/image-path.uvue)
- 图片文件需在static目录（项目下或uni_modules下都支持static目录）下，或者import导入文件，否则文件不会被copy到最终的包中，导致无法访问
- app-android平台由于默认启用了图片缩放（即根据组件实际宽高加载图片，以节省内存），所以可能导致load事件返回的图片尺寸并非图片原始尺寸
- app-android平台不支持CMYK色彩的图片，[详见](https://github.com/facebook/fresco/issues/1404)
- app-ios平台 VDOM模式的image组件不支持padding style（padding-top、padding-left、padding-right、padding-bottom）
- 支付宝小程序中，给 `image` 设置 `padding` 时图片仍可能占满组件区域，不能依赖 `padding` 改变图片的实际显示区域。