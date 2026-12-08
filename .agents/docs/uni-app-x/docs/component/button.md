<!-- ## button -->

<!-- UTSCOMJSON.button.name -->

<!-- UTSCOMJSON.button.description -->

<!-- UTSCOMJSON.button.compatibility -->

<!-- UTSCOMJSON.button.attribute -->

<!-- UTSCOMJSON.button.event -->

<!-- UTSCOMJSON.button.component_type-->

<!-- UTSCOMJSON.button.children -->

<!-- UTSCOMJSON.button.example -->

<!-- UTSCOMJSON.button.reference -->

## 样式修改 @style

button 的 size、type 属性是预置样式，适合快速使用；如需修改文字、背景、边框、尺寸等样式，可直接在 button 组件上使用 style 或 class 覆盖。如需保持样式一致，建议不要依赖 type 的默认颜色。

APP 蒸汽模式不支持属性选择器，建议使用 class 或 style 自定义样式。

APP蒸汽模式、WEB 和微信小程序平台的 button 组件在 `plain` 为 `true` 时，通过 class 配置的 `background-color` 样式不生效，只能通过 style 设置。

```html
<template>
	<button class="custom-button" hover-class="custom-button-hover">按钮</button>
</template>

<style>
.custom-button {
	color: #ffffff;
	background-color: #1AAD19;
	border-color: #1AAD19;
}

.custom-button-hover {
	color: rgba(255, 255, 255, 0.6);
	background-color: #179b16;
	border-color: #179b16;
}
</style>
```

## 暗黑模式

App平台蒸汽模式从 5.25+ 起内置适配 button 默认样式的暗黑模式。暗黑模式下，默认按钮背景色为 `#343434`，文字色为 `#d6d6d6`；按下时背景色为 `rgba(255, 255, 255, 0.1)`；禁用时背景色为 `rgba(255, 255, 255, 0.08)`，文字色为 `rgba(255, 255, 255, 0.2)`。

暗黑模式下，默认镂空按钮背景色为 `transparent`，边框色和文字色为 `#353535`；镂空按钮按下时背景色为 `rgba(50, 50, 50, 0.2)`，边框色和文字色为 `rgba(150, 150, 150, 0.6)`；镂空按钮禁用时背景色为 `transparent`，边框色和文字色为 `rgba(255, 255, 255, 0.2)`。

## hover-class 属性值

button 按下后触发 hover-class 效果。点击态取消后的触发规则如下：

- Android 平台：手指不松开并持续在屏幕上移动，离开 button 组件范围后，hover-class 效果消失。
- iOS 平台：手指按下后，hover-class 效果会保持到手指抬起时消失。
- 鸿蒙平台、Web 平台：手指移动一点后，即便未离开 button 范围，hover-class 效果也会消失。

button 设置 hover-class 属性规则如下：

- 如果 hover-class 属性值设置为 button-hover 或者不设置 hover-class 属性值，在 style 样式里面设置了同名的 button-hover 样式，点击效果将使用 button-hover 样式。
- 如果 hover-class 属性值设置为无效值（或非法值），没有点击态效果。

## 点击跳转

button 组件没有 url 属性，点击后需要跳转页面时，可在 @click 中调用路由 API，也可以使用 [navigator](./navigator.md) 组件实现声明式跳转。

```html
<template>
	<view>
		<button @click="gotoAbout">跳转到 about 页面</button>
		<navigator url="/pages/about/about" open-type="navigate">
			<button>使用 navigator 跳转到 about 页面</button>
		</navigator>
	</view>
</template>

<script setup>
	function gotoAbout() {
		uni.navigateTo({
			url: '/pages/about/about'
		})
	}
</script>
```

## 隐私协议授权

`open-type="agreePrivacyAuthorization"` 用于开发者在让用户同意隐私协议时，放置“同意”按钮。它不是强制拦截能力，只是开发者和插件作者之间的一种通信方式；未点击该按钮，并不代表技术上会拦截涉及隐私的 API 调用。[详见](../api/privacy.md)

## 文本显示

- 如果 button 组件的文本内容包含 `\n`，VDOM 模式 APP 和 web 会被渲染为字符，不会换行，微信小程序会移除换行符号。蒸汽模式 APP 会移除 `\n` 旁的文字。
- VDOM 模式 button 默认文字大小为 18px，文字行高为 2.5。自定义高度时，需要同步调整 line-height。
- APP 蒸汽模式下，button 的文字居中依赖 padding。调整 height 和 line-height 时，建议同时将 padding-top、padding-bottom 设置为 0。

```html
<template>
	<button style="height: 50px; line-height: 50px; padding-top: 0; padding-bottom: 0;">按钮</button>
</template>
```
