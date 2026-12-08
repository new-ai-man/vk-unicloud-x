<!-- ## textarea -->

<!-- UTSCOMJSON.textarea.name -->

<!-- UTSCOMJSON.textarea.description -->

<!-- UTSCOMJSON.textarea.compatibility -->

<!-- UTSCOMJSON.textarea.attribute -->

<!-- UTSCOMJSON.textarea.event -->

<!-- UTSCOMJSON.textarea.component_type-->


#### 获取原生view对象

为增强uni-app x组件的开放性，从 `HBuilderX 4.25` 起，UniElement对象提供了 [getAndroidView](../dom/unielement.md#getandroidview) 和 [getIOSView](../dom/unielement.md#getiosview) 方法。

该方法可以获取到 textarea 组件对应的原生对象，即Android的`AppCompatEditText`对象、iOS的`UITextView`对象。

进而可以调用原生对象提供的方法，这极大的扩展了组件的能力。

**Android 平台：**

获取textarea组件对应的UniElement对象，通过UniElement对象的[getAndroidView](../dom/unielement.md#getandroidview-2)方法获取组件原生AppCompatEditText对象

```uts
//导入安卓原生AppCompatEditText对象
import AppCompatEditText from "androidx.appcompat.widget.AppCompatEditText"

//通过textarea组件定义的id属性值，获取textarea标签的UniElement对象
const textareaElement = uni.getElementById(id)
//UniElement.getAndroidView设置泛型为安卓底层AppCompatEditText对象，直接获取AppCompatEditText， 如果泛型不匹配会返回null
if(textareaElement != null) {
	//editText就是textarea组件对应的原生view对象
	const editText = textareaElement.getAndroidView<AppCompatEditText>()
}
```

**iOS 平台：**

获取textarea组件对应的UniElement对象，通过UniElement对象的[getIOSView](../dom/unielement.md#getiosview)方法获取组件原生UITextView对象。

```uts
//通过 textarea 组件定义的 id 属性值，获取 textarea 标签的 UniElement 对象
const textareaElement = uni.getElementById(id)
//获取原生 view
const view = inputElement?.getIOSView();
//判断 view 是否存在，类型是否为 UITextView
if (view != null && view instanceof UITextView) {
    //将 view 转换为 UITextView 类型
    const textField = view! as UITextView;
}
```

+ iOS平台 uvue 环境使用 js 驱动无法处理原生类型，getIOSView 方法需要在 uts 插件中使用。

更多示例请参考 uts 插件 [uts-get-native-view](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/uni_modules/uts-get-native-view/utssdk/app-ios/index.uts)

<!-- UTSCOMJSON.textarea.children -->

<!-- UTSCOMJSON.textarea.example -->

<!-- UTSCOMJSON.textarea.reference -->

## 键盘上推专题
input和textarea组件都一个属性`adjust-position`，默认为true，即软键盘弹出时，默认上推页面以显示出输入框，避免输入框被软键盘遮挡。

因为此处内容与input重复，详见[input文档](input.md#adjust-position)

## inputmode说明

inputmode 兼容性：Chrome >= 66、Edge >= 79、Firefox >= 95、Chrome Android >= 66、Firefox for Android >= 79、Safari on iOS >= 12.2、WebView Android >= 66

## 默认样式和自定义样式
- textarea 的 font-size 默认值统一为 16px，width 默认值为300px。
- HBuilder 5.36+，App 平台蒸汽模式下，textarea 组件支持通过 CSS `caret-color` 自定义光标颜色，例如 `style="caret-color: red"`，也可在 `class` 中设置，并支持 CSS 变量和媒体查询。若同时设置 `cursor-color` 组件属性，则优先使用 `cursor-color` 的值。
- HBuilder 5.36 的 Web平台 和 App平台蒸汽模式下，input 组件默认设置了背景色：light主题下，文字颜色为 `#000000`；dark主题下，默认文字颜色为 `#ffffff`。此问题仅存在于该版本，5.37起恢复了背景色透明。

### placeholder-style和placeholder-class说明
- HBuilder 5.37+，全平台统一，light主题下文字颜色为#808080、dark主题下文字颜色为#5f5f5f。HBuilder 5.37前，各平台input默认place-holder文字颜色未统一，建议显式设置文字颜色。
- placeholder-style支持的css和普通文字css相同。

App平台 VDOM模式 特殊说明：
1. place-holder支持的css有限：`color`、`font-size`、`font-weight`、`font-family`、`font-style`、`text-align`，其中`text-align`仅App-Android平台支持，App-iOS平台的placeholder位置取决于input的`text-align`。`font-size`样式不支持rpx单位。）
2. App-HarmonyOS VDOM模式 `placeholder-class` 不支持 css 变量。

## Tips
* 由于Android系统限制，textarea的键盘右下角按钮只能是`换行`，所以暂时不提供`confirm-type`属性。
* 当软键盘右下角为 换行 时，confirm-hold 恒为 true，设置为false也不生效，即按下 换行 时，软键盘不会消失。
* 在Android 9以下的系统版本，样式`line-height`点击键盘换行时行间距设置无效，此问题是Android系统的bug，后续解决。
* 所有 boolean 类型的属性，只有设置为布尔类型的 false 才会关闭该属性，其他任何值（包括字符串 "false"）都会被当做 true 处理（微信小程序中空字符串会被视为 false）。
* 支付宝小程序默认开启字数显示功能。真机上外层套用 `scroll-view` 时，点击 textarea 内容可能溢出组件范围。
