> HBuilder5.41及以上版本app-android/app-ios/app-harmony平台uni-app x项目内置高德定位功能，HBuilder5.41以下版本需下载插件：[uni-location-amap](https://ext.dcloud.net.cn/plugin?name=uni-location-amap)

<!-- ## uni.getLocation(options) @getlocation -->

<!-- UTSAPIJSON.getLocation.name -->

<!-- UTSAPIJSON.getLocation.description -->

<!-- UTSAPIJSON.getLocation.compatibility -->

<!-- UTSAPIJSON.getLocation.param -->

<!-- UTSAPIJSON.getLocation.returnValue -->

### 注意

<md-hperm :permissions="['ohos.permission.APPROXIMATELY_LOCATION', {name:'ohos.permission.LOCATION', desc:'仅当 isHighAccuracy 为 true 时申请该权限。'}]" />

### 坐标系、系统定位、三方定位等概念

wgs84坐标是国际GPS坐标系，gcj02是中国国内坐标系。同一个位置，2种坐标系数值不同。

中国的地图厂商（如高德、腾讯、百度），仅能使用gcj02坐标。如果将wgs84坐标显示在中国地图上，就会发现偏移。

同理，将gcj02坐标显示在google地图上，也会偏移。

|						|Web					|Android			|iOS					|harmonyOS|微信小程序		|支付宝小程序	|抖音小程序						|
|--					|--						|--						|--						|--				|--						|--						|--										|
|wgs84			|系统定位			|系统定位			|系统定位			|系统定位	|内置定位			|内置定位			|内置定位							|
|gcj02			|需三方SDK定位	|需三方SDK定位	|需三方SDK定位	|系统定位	|内置定位			|内置定位			|内置定位							|
|逆地址解析	|需三方SDK定位	|需三方SDK定位	|系统定位			|系统定位	|需三方SDK定位	|内置定位			|内置定位iOS上有限支持	|

逆地址解析：指传入坐标、返回地址信息（城市、街道等）。

三方SDK定位是需要商业授权的，需要在地图厂商注册开发者账户、创建应用、申请key或secret信息，并且在发行时要把三方SDK打包进去。

地图厂商的商业授权较贵，如需购买，请点击[获取优惠](https://ask.dcloud.net.cn/explore/map/)。

如果运行在微信浏览器中的Web应用，可以使用微信的jssdk的定位能力。此时开发者无需配置自己的key，不涉及商业授权。

Android/iOS手机厂商默认都是wgs84坐标，也即入参type设为system或不填时，只能返回wgs84坐标。

iOS设备的系统定位会返回逆地址解析，即geocode，将坐标转换为城市街道信息。Android设备的系统定位不支持逆地址解析。

某些老型号国产Android Rom（常见于Android6以下）因gms阉割问题不支持系统定位，另部分国产Rom可能不支持高度信息。

纯血鸿蒙手机的系统定位功能较全面，wgs84、gcj02坐标、逆地址解析都支持。

在Android/iOS上，如不使用系统定位，而使用专业地图厂商provider，则可以使用gcj02坐标、逆地址解析geocode功能、以及稳定的所有设备均支持的定位服务。

获取gcj02坐标，有2种方式：
1. 使用国内地图厂商的SDK，也即使用provider，打包时需包含相应模块，并配置向地图厂商申请的key信息。
2. 手机端获取系统定位，拿到wgs84坐标后，使用国内地图厂商的web接口，将wgs84坐标转换为gcj02坐标，web接口也有逆地址解析功能。

不管通过哪种方式获取gcj02坐标，都需要向地图厂商缴纳商业授权费用。DCloud提供了优惠获取地图商业授权的方案，[详见](https://uniapp.dcloud.net.cn/tutorial/app-geolocation.html#lic)


### 定位模块配置  
定位功能使用 [provider机制](../api/provider.md) 实现，需在 `manifest.json` 中配置使用的定位服务。  

使用三方定位，需要在地图厂商注册账户、创建应用、获取key。然后将key填写到 `manifest.json` 中。

地图厂商在App端大多会校验包名和证书，请务必保证在地图厂商后台创建的应用，填写的包名、证书摘要，和实际运行的应用匹配，否则无法使用三方定位。

web平台也分系统定位的SDK定位。系统定位只有wgs84坐标。三方SDK定位，在manifest的Web配置中寻找定位和地图。填入key后需注意校验，如果在地图厂商后台开启了域名、ip校验，那么如果Web运行或发行后的域名与地图厂商后台配置的不符，就无法获取定位。

小程序平台的定位，是小程序引擎自身集成的定位SDK。比如微信小程序使用的是腾讯定位、支付宝小程序使用的是高德定位。由小程序平台免费给开发者提供。


#### Android平台
参考 [Android平台配置“uni-location（定位）”](../collocation/manifest-android.md#moduleslocation)  

使用腾讯定位时，需配置对应的Key，参考[Android平台配置腾讯定位](../collocation/manifest-android.md#locationtencent)

#### iOS平台
参考 [iOS平台配置“uni-location（定位）”](../collocation/manifest-ios.md#moduleslocation)。

使用腾讯定位时，需配置对应的Key，参考[iOS平台配置腾讯定位](../collocation/manifest-ios.md#locationtencent)。

使用高精度定位，需要配置 `NSLocationTemporaryUsageDescriptionDictionary`，参考[](../collocation/manifest-ios.md#hightprecision)。

如果应用需要后台定位能力，需在 `manifest.json` 中的 [后台运行能力](../collocation/manifest-ios.md#backgroundmodes) 配置 `location`。  

#### 鸿蒙平台
参考 [鸿蒙平台配置“uni-location（定位）”](../collocation/manifest-harmony#moduleslocation)。

鸿蒙平台暂时仅支持系统定位，参考 [鸿蒙平台配置“系统定位”](../collocation/manifest-harmony.md#locationsystem)。


### 权限@permission

定位属于隐私权限，不管在浏览器、App还是小程序，都需要用户同意授权才可以获取。

并且普通精度定位和高精度定位的权限也不同。

获取手机端app是否拥有定位权限，请使用API [uni.getAppAuthorizeSetting](get-app-authorize-setting.md)

除了用户未给app赋予定位权限，有的设备可能直接关闭了定位功能。此时可通过 [uni.getSystemSetting](get-system-setting.md) 来获取系统定位开关。

HarmonyOS平台调用此 API 需要申请定位权限`ohos.permission.APPROXIMATELY_LOCATION`、`ohos.permission.LOCATION`，需自行在项目中配置权限。

### 定位的原理和精度

定位包括gps等卫星定位和基站wifi等网络定位。

卫星定位的精度较高，但卫星定位要求手机设备与高空卫星之间没有阻挡，在阴天、室内，卫星定位会受影响。

有时设备可连接的高空卫星数量较少，定位精度就会较差。如果连接不到任何卫星，定位会失败。

而基于基站和wifi路由的网络定位，精度要被卫星定位差很多。网络定位的核心是手机要有网，无需顾忌和高空卫星之间的阻挡。网络定位一般只能知道设备在某个基站周围，但没有很精细的位置。

- 当设备无法获取定位坐标时，需检查：
	* 手机定位开关是否关闭
	* web站或App是否被拒绝了定位权限
	* 设备是否即没有卫星信号又没有网络
	* 使用三方定位时，地图厂商的校验是否通过，web的域名、ip、签名；app的包名、证书摘要，这些信息在地图厂商配置的和实际运行的，是否一致
	* 地图厂商后台的配额是否足够、权限是否开通

- 当设备可以获取坐标，但在地图上有偏差时，需检查：
	* 是否没有卫星信号，只有网络定位的话精度确实有误差
	* 是否没有高精度定位权限
	* 坐标系是否匹配，把wgs84坐标显示在只支持gcj02的中国地图上肯定是会偏差的

<!-- UTSAPIJSON.getLocation.tutorial -->

<!-- UTSAPIJSON.getLocation.example -->

<!-- UTSAPIJSON.general_type.name -->

<!-- UTSAPIJSON.general_type.param -->


## 定位provider对象描述 @providerdes

UniLocationSystemProvider(系统定位)继承自[UniProvider](./provider.md#uniprovider)

UniLocationTencentProvider(腾讯定位)继承自[UniProvider](./provider.md#uniprovider)

UniLocationAmapProvider(高德定位)继承自[UniProvider](./provider.md#uniprovider) <Badge text="HBuilderX 5.41+" />

## 自定义定位provider接入到uni API @customprovider

背景：uni-app x 引擎已内置系统定位、腾讯定位，并从 HBuilderX 5.41+ 起支持高德定位。开发者也可以接入其他三方定位 SDK，并通过 `uni.getLocation` 统一调用。

以往接入其他定位 SDK 通常需要通过独立插件提供专用 API。uni-app x 开放 provider 自接入机制后，开发者可以编写 UTS 插件，将三方 SDK 注册为定位 provider，并对接 `uni.getLocation` 的标准参数、返回值和错误码。Android、iOS 和 HarmonyOS 均支持定位 provider；HarmonyOS 使用此机制时需采用 uni-app x 蒸汽模式。

以下以 `custom-location` 为例，说明如何接入其他三方定位 SDK：

第一步：新建 UTS 插件，在 `interface.uts` 中定义接口，继承 `UniLocationProvider`：

```ts
export interface UniLocationCustomProvider extends UniLocationProvider {
}
```

第二步：在对应平台的 `app-android`、`app-ios` 或 `app-harmony` 目录下创建 `index.uts` 并实现接口：

```ts
import { UniLocationCustomProvider } from '../interface.uts'

export class UniLocationCustomProviderImpl implements UniLocationCustomProvider {

	// custom 仅为示例，实际使用时应替换为插件作者标识，避免与其他 provider 冲突
	override id : String = 'custom-location'

	override description : String = '自定义定位'

	override isAppExist : boolean | null = null

	override getLocation(options : GetLocationOptions) {
		// 接入三方 SDK，按 uni.getLocation 规范处理参数、返回值和错误码
	}

	constructor() {
	}

}
```

第三步：在 `manifest.json` 中注册 provider：

```json
{
  "app": {
    "distribute": {
      "modules": {
        "uni-location": {
          "custom-location": {}
        }
      }
    }
  }
}
```

第四步：打包自定义基座并运行。

完成以上步骤后，即可通过 `uni.getLocation` 调用自定义定位 provider。

uni-app x 内置的腾讯定位同样基于 provider 注册机制实现，可参考[腾讯定位插件源码](https://gitcode.com/dcloud/uni-api/tree/alpha/uni_modules/uni-location-tencent)。

App 平台的三方定位 SDK 可能还提供本 API 未封装的其他能力。如需调用这些能力，可以通过 UTS 直接调用 SDK，并参考上述插件源码的接入方式。

## 历史变更
- Web平台本API调用了腾讯地图的免费gcj02坐标转换接口，该接口从2024年7月18日起被腾讯下线，导致老版本中本API无法使用。请立即升级到 `uni-app 4.24版`。

升级后注意：
1. manifest中配置好自己的地图厂商key
2. 确保在地图厂商那里配额足够
3. 确保在地图厂商那里有周边服务的权限。否则无法获取周围地址
4. 确保自己的域名在地图厂商那里正确配置了域名白名单
