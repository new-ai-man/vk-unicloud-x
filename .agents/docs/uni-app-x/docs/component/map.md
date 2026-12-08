<!-- ## map -->

<!-- UTSCOMJSON.map.name -->

<!-- UTSCOMJSON.map.description -->

地图由三方专业地图厂商提供SDK。在App和Web中，使用三方SDK需在[manifest](../collocation/manifest.md)中进行配置。

<!-- UTSCOMJSON.map.compatibility -->

不同图商在不同平台的兼容性（高德为插件版本）
|图商		|Web|Android|iOS	|harmony|
|:-:		|:-:|:-:		|:-:	|:-:		|
|腾讯		|√	|4.31+	|4.31+|4.61+	|
|高德		|√	|√		  |√	  |插件 1.5.0+（仅 Vapor）|
|Google	|√	|x			|x		|x			|

App标准基座里地图是腾讯地图，如需高德地图版本，请在插件市场单独安装，需要自定义基座运行：[官方高德地图插件](https://ext.dcloud.net.cn/plugin?id=25947)。内置map组件基于腾讯地图实现，使用 map 标签名称；该插件基于高德地图实现，使用 amap 标签名称。Android平台自`1.4.0`起，本节列出的属性、事件和上下文 API 与内置 map 组件的功能对齐；iOS平台自`1.3.0`起功能对齐；Harmony 平台自`1.5.0`起支持，仅限 Vapor（bytecode）模式。详见[高德地图插件功能差异](#amap)。

除了内置支持的图商，还可以在插件市场寻找更多地图解决方案：
1. [插件市场的三方地图插件](https://ext.dcloud.net.cn/search?q=%E5%9C%B0%E5%9B%BE&orderBy=Relevance&uni-appx=1)
2. 使用web-view中的地图

<!-- UTSCOMJSON.map.attribute -->

<!-- UTSCOMJSON.map.event -->

<!-- UTSCOMJSON.map.component_type -->

<!-- UTSCOMJSON.map.children -->

::: warning 注意事项
- App平台 `layer-style` 属性用于设置个性化地图样式，可用于适配实现地图的暗黑模式。使用前需在腾讯位置服务后台 “个性化样式” 的 “[我的样式](https://lbs.qq.com/dev/console/custom/mapStyle)” 中创建，并在 “[样式应用](https://lbs.qq.com/dev/console/custom/apply)” 中将相应的Key绑定样式，`layer-style` 的值为绑定样式的序号。更多信息可参考腾讯地图官方文档[Android平台个性化地图](https://lbs.qq.com/mobile/androidMapSDK/developerGuide/personalized)、[iOS平台个性化地图](https://lbs.qq.com/mobile/iOSMapSDK/mapGuide/mapStyle)。
:::

### 上下文对象API

map组件的操作api为[uni.createMapContext()](../api/create-map-context.md)。

给map组件设一个id属性，将id的值传入uni.createMapContext()，即可得到map组件的上下文对象，进一步可使用`.addMarkers()`等方法。


<!-- UTSCOMJSON.map.example -->

## 三方地图SDK@mapsdk

### 腾讯地图

#### app-android平台仓储依赖
- com.tencent.map:tencent-map-vector-sdk:6.13.0.260731.bb0666d5.209828299
- com.tencent.openmap:foundation:0.9.1.6875646
- com.tencent.map:sdk-utilities:1.0.12
- com.tencent.map.geolocation:TencentLocationSdk-openplatform:7.5.4.3
- com.facebook.fresco:fresco:3.4.0

#### app-ios平台Cocoapods依赖
- {"name":"Tencent-MapSDK", "version": "5.7.0"}
- {"name": "Tencent-MapVisualPlugin", "version": "3.1.0"}
- {"name": "Tencent-MapFoundation", "version": ">=3.3.0"}
- {"name": "Tencent-MapUtils", "version": "1.2.3"}

#### 审图号

GS粤（2023）1171号

#### Map Key配置

app平台目前还没有可视化界面，采用摇树机制，即调用地图相关api才会把地图组件编译到基座中，Map Key配置方式如下：

- iOS平台：需要在info.plist中配置对应的Key，参考[iOS平台配置腾讯地图Key](../collocation/manifest-ios.html#maptencent)
- Android平台：需要在AndroidManifest.xml配置Key， 参考[Android平台配置腾讯地图Key](../collocation/manifest-android.html#maptencent)
- Harmony平台：需要在`/harmony-configs/entry/src/main/module.json5`的metadata属性内配置Key，同时 manifest.json 内还需要配置 app.distribute.modules.uni-map 参考[Harmony平台配置腾讯地图Key](../collocation/manifest-harmony.html#uni-map-tencent)

### 高德地图@amap

App平台的高德地图由插件市场 [官方高德地图插件 uni-map-amap](https://ext.dcloud.net.cn/plugin?id=25947) 提供，使用 `<amap>` 标签，内置腾讯地图使用`<map>` 标签，需要自定义基座运行，支持 Android、iOS 平台，自插件 `1.5.0` 起支持 Harmony（仅 Vapor）。

Harmony 平台要求 HBuilderX 5.34 及以上、HarmonyOS API 20 及以上，仅支持 Vapor（bytecode）模式。

高德地图插件与内置 map 组件（腾讯地图）的功能差异概览：

| 差异项 | 内置 map 组件（腾讯地图） | 高德地图插件 |
| :- | :-: | :-: |
| 基础属性：longitude、latitude、scale、theme、min-scale、max-scale、layer-style、show-location、enable-satellite、enable-traffic | √ | Android：1.0.0+；iOS：1.1.0+；Harmony：1.5.0+ |
| markers 标记点 | √ | Android：1.0.0+；iOS：1.1.0+；Harmony：1.5.0+ |
| 覆盖物属性：polyline（`<amap>` 使用 `polylines`）、polygons、circles、controls、include-points | √ | Android：1.4.0+；iOS：1.3.0+；Harmony：1.5.0+ |
| 手势视角属性：enable-3D、show-compass、enable-zoom、enable-scroll、enable-rotate、rotate、skew、enable-overlooking | √ | Android：1.4.0+；iOS：1.3.0+；Harmony：1.5.0+ |
| 显示控制属性：show-scale、enable-poi、enable-building、enable-indoorMap | √ | Android：1.4.0+；iOS：1.3.0+；Harmony：1.5.0+ |
| 事件：@markertap、@controltap、@regionchange、@updated、@tap、@callouttap、@anchorpointtap、@poitap | √ | Android：1.4.0+；iOS：1.3.0+；Harmony：1.5.0+ |
| 上下文 API：`uni.createAmapContext` 及已实现的上下文方法 | √ | Android：1.4.0+；iOS：1.3.0+；Harmony：1.5.0+ |

高德插件通过 `uni.createAmapContext(mapId, component)` 获取上下文，与内置腾讯地图的 `uni.createMapContext(mapId)` 不同。Android 1.4.0+ 和 iOS 1.3.0+ 支持 `getCenterLocation`、`moveToLocation`、`translateMarker`、`includePoints`、`getRegion`、`getScale`、`addMarkers`、`removeMarkers`、`moveAlong`、`addGroundOverlay`、`updateGroundOverlay`、`removeGroundOverlay`。

Harmony 1.5.0+（仅 Vapor）支持上述全部上下文方法。

高德地图插件在 Harmony 平台的行为差异：

- `layer-style` 的值为 `2`～`6` 的整数时，选择对应的高德内置地图类型，而非腾讯个性化样式序号。样式优先级为：`enable-satellite=true` 或 `theme="satellite"` → 有效的非默认 `layer-style` → `theme`。
- `translateMarker`、`moveAlong` 的成功回调表示动画请求已被接受，不代表动画结束；没有实际动画时也可能立即返回。
- `updated` 在初始配置应用后的首次有效绘制时派发一次，不表示在线地图瓦片已全部加载完成。

#### Harmony 平台 Map Key 配置

在宿主项目 `harmony-configs/entry/src/main/module.json5` 的 `module.metadata` 数组中添加以下配置，保留已有配置项：

```json5
{ name: 'AMAP_API_KEY', value: 'your_harmony_api_key' }
```

将 `your_harmony_api_key` 替换为高德开放平台创建的 Harmony Key，确保应用标识和签名与申请 Key 时一致。Android、iOS 和 Harmony 的 Key 不能混用，修改配置后需要重新打包自定义基座。

完整差异明细、插件版本支持情况及 API Key 配置说明，详见插件市场 [uni-map-amap 插件文档](https://ext.dcloud.net.cn/plugin?id=25947)。

### 地图扩展

所谓地图扩展就是可以通过获取map组件的形式扩展地图功能，暂时只有Android支持，步骤如下：

1. 新建一个uts插件，配置依赖腾讯地图SDK
2. 在uvue页面调用`uni.getElementById()`获取组件对象`UniElement`，将`UniElement`对象传入uts插件
3. 在uts插件中通过`UniElement`的`getAndroidView`获取原生地图View，使用原生地图view与地图SDK提供的API开发扩展功能,例：

```ts
import { CameraUpdateFactory } from "com.tencent.tencentmap.mapsdk.maps"
import { MapView } from "com.tencent.tencentmap.mapsdk.maps"
export function setScale(element : UniElement, scale : number) : void {
	(element?.getAndroidView() as MapView)?.map?.moveCamera(CameraUpdateFactory.zoomTo(scale.toFloat()));
}
```


## Tips
- 在App和Web平台，没有在manifest中配置好图商的sdk key信息，将无法使用地图。某些图商的sdk key，区分Web、Android、iOS，注意别配混了。有些sdk key，会绑定校验web的域名或app的包名和签名证书摘要，都要匹配准确才能使用地图。
- 谷歌地图仅支持 `wgs84` 坐标，中国的各个地图仅支持 `gcj02` 坐标，注意使用定位API获取的位置，需与map组件的图商需求一致，把 wgs84 的坐标显示在中国地图上会导致偏移。
- 地图是商业服务，需购买商业地图授权（5万/年）。如果没有授权，不但使用会被限频，还会被某些应用商店拒绝上架。DCloud与地图厂商谈判，给开发者提供了优惠，点此详询 [地图商业授权咨询](https://ask.dcloud.net.cn/explore/map/)。
- 鸿蒙App蒸汽模式下仅支持鸿蒙真机运行，不支持模拟器运行

<!-- UTSCOMJSON.map.reference -->
