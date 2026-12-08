<!-- ## swiper -->

<!-- UTSCOMJSON.swiper.name -->

<!-- UTSCOMJSON.swiper.description -->

<!-- UTSCOMJSON.swiper.compatibility -->

<!-- UTSCOMJSON.swiper.attribute -->

<!-- UTSCOMJSON.swiper.event -->

<!-- UTSCOMJSON.swiper.component_type-->

<!-- UTSCOMJSON.swiper.children -->

<!-- UTSCOMJSON.swiper.example -->

<!-- EXAMPLEJSON.swiper.swiper-list-view -->

<!-- EXAMPLEJSON.swiper.swiper-more -->

## 默认样式@defaultstyle

- web、小程序、app 蒸汽模式、app-harmony vdom模式 的swiper-item为绝对定位，无法撑开swiper。所以swiper组件的默认高度为150px。
- app-android和iOS的vdom模式的swiper默认会以内容高度撑开作为其高度。

## 蒸汽模式注意
- 使用 `auto-height` 属性时，`swiper-item` 组件外层容器和 slot 内容之间会增加一层 `view`，这会导致设置在 `swiper-item` 上的布局样式无法直接影响插槽内的元素（比如 `align-items: center`），请注意避免影响布局。
- 蒸汽模式不再支持 `rebound` 属性，如需控制是否回弹效果，请使用 `disable-bounce` 属性。
- 蒸汽模式不再支持 `indicator-color` 和 `indicator-active-color` 属性，如需自定义指示点颜色及其他样式，请使用 `indicator-style`、`indicator-class` 和 `indicator-active-style`、`indicator-active-class` 属性。
- 蒸汽模式新增通过 `<template v-slot:indicator>` 具名插槽自定义指示点，示例代码如下：
:::
```vue
<template>
	<swiper :current="current" @change="handleSwiperChange">
		<swiper-item>
			<view style="height: 100%; align-items: center; justify-content: center; background-color: #16a085;">
				<text style="color: white;">Item 1</text>
			</view>
		</swiper-item>
		<swiper-item>
			<view style="height: 100%; align-items: center; justify-content: center; background-color: #cccccc;">
				<text style="color: black;">Item 2</text>
			</view>
		</swiper-item>
		<swiper-item>
			<view style="height: 100%; align-items: center; justify-content: center; background-color: #00cc00;">
				<text style="color: white;">Item 3</text>
			</view>
		</swiper-item>
		<template v-slot:indicator>
			<text v-for="(_, index) in 3" class="custom-indicator-text" :class="{ 'active': current === index }">{{index + 1}}</text>
		</template>
	</swiper>
</template>

<script setup lang="ts">
	const current = ref(0)

	const handleSwiperChange = (e : UniSwiperChangeEvent) => {
		current.value = e.detail.current
	}
</script>

<style>
	.custom-indicator-text {
		margin: 0 5px;
	}

	.custom-indicator-text.active {
		font-size: 18px;
		color: yellow;
		font-weight: bold;
	}
</style>
```

**注意事项**

- swiper 滑动时会视情况阻止默认行为。如需在 swiper-item 内自定义滚动效果，需在相应容器中阻止事件冒泡，此时 swiper 将不再接收该事件，从而不触发滚动。


<!-- UTSCOMJSON.swiper-item.name -->

<!-- UTSCOMJSON.swiper-item.description -->

<!-- UTSCOMJSON.swiper-item.compatibility -->

<!-- UTSCOMJSON.swiper-item.attribute -->

<!-- UTSCOMJSON.swiper-item.event -->

<!-- UTSCOMJSON.swiper-item.component_type-->

<!-- UTSCOMJSON.swiper-item.example -->

<!-- UTSCOMJSON.swiper-item.reference -->
