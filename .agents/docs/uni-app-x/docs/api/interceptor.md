<!-- UTSAPIJSON.addInterceptor.name -->

<!-- UTSAPIJSON.addInterceptor.description -->

<!-- UTSAPIJSON.addInterceptor.compatibility -->

<!-- UTSAPIJSON.addInterceptor.param -->

<!-- UTSAPIJSON.addInterceptor.returnValue -->

<!-- UTSAPIJSON.addInterceptor.tutorial -->


<!-- UTSAPIJSON.removeInterceptor.name -->

<!-- UTSAPIJSON.removeInterceptor.description -->

<!-- UTSAPIJSON.removeInterceptor.compatibility -->

<!-- UTSAPIJSON.removeInterceptor.param -->

<!-- UTSAPIJSON.removeInterceptor.returnValue -->

<!-- UTSAPIJSON.removeInterceptor.tutorial -->

<!-- UTSAPIJSON.interceptor.example -->

<!-- UTSAPIJSON.general_type.name -->

<!-- UTSAPIJSON.general_type.param -->

## 蒸汽模式常见API拦截器支持情况

| API					| Web	| 微信小程序	| Android	| iOS	| HarmonyOS	|
| ---					| :---:	| :---:		| :---:		| :---:	| :---:		|
| navigateTo			| ✅		| ✅			| ✅			| ✅		| ✅			|
| redirectTo			| ✅		| ✅			| ✅			| ✅		| ✅			|
| reLaunch				| ✅		| ✅			| ✅			| ✅		| ✅			|
| switchTab				| ✅		| ✅			| ✅			| ✅		| ✅			|
| navigateBack			| ✅		| ✅			| ✅			| ✅		| ✅			|
| loadFontFace			| ✅		| ✅			| ❌			| ❌		| ✅			|
| pageScrollTo			| ✅		| ✅			| ✅			| ✅		| ✅			|
| startPullDownRefresh	| ✅		| ✅			| ❌			| ❌		| ❌			|
| setNavigationBarColor	| ✅		| ✅			| ✅			| ✅		| ✅			|
| setNavigationBarTitle	| ✅		| ✅			| ✅			| ✅		| ✅			|
| setTabBarBadge		| ✅		| ✅			| ✅			| ✅		| ✅			|
| removeTabBarBadge		| ✅		| ✅			| ✅			| ✅		| ✅			|
| setTabBarItem			| ✅		| ✅			| ✅			| ✅		| ✅			|
| setTabBarStyle		| ✅		| ✅			| ✅			| ✅		| ✅			|
| hideTabBar			| ✅		| ✅			| ✅			| ✅		| ✅			|
| showTabBar			| ✅		| ✅			| ✅			| ✅		| ✅			|
| showTabBarRedDot		| ✅		| ✅			| ✅			| ✅		| ✅			|
| hideTabBarRedDot		| ✅		| ✅			| ✅			| ✅		| ✅			|
| request				| ✅		| ✅			| ❌			| ❌		| ✅			|

## VDOM模式常见API拦截器支持情况

| API					| Web	| 微信小程序	| Android	| iOS	| HarmonyOS	|
| ---					| :---:	| :---:		| :---:		| :---:	| :---:		|
| navigateTo			| ✅		| ✅			| ✅			| ✅		| ✅			|
| redirectTo			| ✅		| ✅			| ✅			| ✅		| ✅			|
| reLaunch				| ✅		| ✅			| ✅			| ✅		| ✅			|
| switchTab				| ✅		| ✅			| ✅			| ✅		| ✅			|
| navigateBack			| ✅		| ✅			| ✅			| ✅		| ✅			|
| loadFontFace			| ✅		| ✅			| ✅			| ✅		| ✅			|
| pageScrollTo			| ✅		| ✅			| ✅			| ✅		| ✅			|
| startPullDownRefresh	| ✅		| ✅			| ✅			| ✅		| ✅			|
| setNavigationBarColor	| ✅		| ✅			| ✅			| ✅		| ✅			|
| setNavigationBarTitle	| ✅		| ✅			| ✅			| ✅		| ✅			|
| setTabBarBadge		| ✅		| ✅			| ✅			| ✅		| ✅			|
| removeTabBarBadge		| ✅		| ✅			| ✅			| ✅		| ✅			|
| setTabBarItem			| ✅		| ✅			| ✅			| ✅		| ✅			|
| setTabBarStyle		| ✅		| ✅			| ✅			| ✅		| ✅			|
| hideTabBar			| ✅		| ✅			| ✅			| ✅		| ✅			|
| showTabBar			| ✅		| ✅			| ✅			| ✅		| ✅			|
| showTabBarRedDot		| ✅		| ✅			| ✅			| ✅		| ✅			|
| hideTabBarRedDot		| ✅		| ✅			| ✅			| ✅		| ✅			|
| request				| ✅		| ✅			| ❌			| ❌		| ✅			|

## Tips@tips

* 如需在无法拦截request的平台拦截request，可在插件市场搜索[拦截器插件](https://ext.dcloud.net.cn/search?q=%E6%8B%A6%E6%88%AA%E5%99%A8&uni-appx=1)
* 小程序端拦截器无法拦截navigator组件
