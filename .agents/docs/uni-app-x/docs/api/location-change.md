> HBuilder5.41及以上版本app-android/app-ios/app-harmony平台uni-app x项目内置高德（后台）持续定位及监听功能，HBuilder5.41以下版本需下载插件：[uni-location-amap](https://ext.dcloud.net.cn/plugin?name=uni-location-amap)

<!-- UTSAPIJSON.onLocationChange.name -->

<!-- UTSAPIJSON.onLocationChange.description -->

<!-- UTSAPIJSON.onLocationChange.compatibility -->

<!-- UTSAPIJSON.onLocationChange.param -->

<!-- UTSAPIJSON.onLocationChange.returnValue -->

<!-- UTSAPIJSON.onLocationChange.example -->

<!-- UTSAPIJSON.onLocationChange.tutorial -->

<!-- UTSAPIJSON.offLocationChange.name -->

<!-- UTSAPIJSON.offLocationChange.description -->

<!-- UTSAPIJSON.offLocationChange.compatibility -->

<!-- UTSAPIJSON.offLocationChange.param -->

<!-- UTSAPIJSON.offLocationChange.returnValue -->

<!-- UTSAPIJSON.offLocationChange.example -->

<!-- UTSAPIJSON.offLocationChange.tutorial -->

<!-- UTSAPIJSON.onLocationChangeError.name -->

<!-- UTSAPIJSON.onLocationChangeError.description -->

<!-- UTSAPIJSON.onLocationChangeError.compatibility -->

<!-- UTSAPIJSON.onLocationChangeError.param -->

<!-- UTSAPIJSON.onLocationChangeError.returnValue -->

<!-- UTSAPIJSON.onLocationChangeError.example -->

<!-- UTSAPIJSON.onLocationChangeError.tutorial -->

<!-- UTSAPIJSON.offLocationChangeError.name -->

<!-- UTSAPIJSON.offLocationChangeError.description -->

<!-- UTSAPIJSON.offLocationChangeError.compatibility -->

<!-- UTSAPIJSON.offLocationChangeError.param -->

<!-- UTSAPIJSON.offLocationChangeError.returnValue -->

<!-- UTSAPIJSON.offLocationChangeError.example -->

<!-- UTSAPIJSON.offLocationChangeError.tutorial -->

<!-- UTSAPIJSON.startLocationUpdate.name -->

<!-- UTSAPIJSON.startLocationUpdate.description -->

<!-- UTSAPIJSON.startLocationUpdate.compatibility -->

<!-- UTSAPIJSON.startLocationUpdate.param -->

<!-- UTSAPIJSON.startLocationUpdate.returnValue -->

<!-- UTSAPIJSON.startLocationUpdate.example -->

<!-- UTSAPIJSON.startLocationUpdate.tutorial -->

### 注意

<md-hperm :permissions="['ohos.permission.APPROXIMATELY_LOCATION', 'ohos.permission.LOCATION', { name: 'ohos.permission.LOCATION_IN_BACKGROUND', desc: '自身只启动前台持续定位；但如果后续调用 uni.startLocationUpdateBackground 且已有 watchId，会额外检查后台定位权限。' }]" />

<!-- UTSAPIJSON.stopLocationUpdate.name -->

<!-- UTSAPIJSON.stopLocationUpdate.description -->

<!-- UTSAPIJSON.stopLocationUpdate.compatibility -->

<!-- UTSAPIJSON.stopLocationUpdate.param -->

<!-- UTSAPIJSON.stopLocationUpdate.returnValue -->

<!-- UTSAPIJSON.stopLocationUpdate.example -->

<!-- UTSAPIJSON.stopLocationUpdate.tutorial -->

<!-- UTSAPIJSON.startLocationUpdateBackground.name -->
### 注意
- iOS平台：如果应用需要后台定位能力，需要在 info.plist 中配置 UIBackgroundModes 的 location，注意需在Xcode工程中添加相对应 Capabilities 中的 Background Modes，并且勾选 Location updates。
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  	<key>UIBackgroundModes</key>
		<array>
			<string>location</string>
		</array>

	</dict>
</plist>
```

<md-hperm :permissions="['ohos.permission.APPROXIMATELY_LOCATION', 'ohos.permission.LOCATION', 'ohos.permission.LOCATION_IN_BACKGROUND']" />

<!-- UTSAPIJSON.startLocationUpdateBackground.description -->

<!-- UTSAPIJSON.startLocationUpdateBackground.compatibility -->

<!-- UTSAPIJSON.startLocationUpdateBackground.param -->

<!-- UTSAPIJSON.startLocationUpdateBackground.returnValue -->

<!-- UTSAPIJSON.startLocationUpdateBackground.example -->

<!-- UTSAPIJSON.startLocationUpdateBackground.tutorial -->

<!-- UTSAPIJSON.locationChange.example -->

<!-- UTSAPIJSON.general_type.name -->

<!-- UTSAPIJSON.general_type.param -->
