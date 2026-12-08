<!-- ## list-view -->

<!-- UTSCOMJSON.list-view.name -->

<!-- UTSCOMJSON.list-view.description -->

list-view和scroll-view都是滚动组件，list适用于长列表场景，其他场景适用于scroll-view。

在App中，基于复用回收的list，才能实现长列表的渲染资源复用，以保障列表加载很多项目时，不会一直增加渲染内容。list-view就是基于复用回收的list组件。

每个list由1个父组件list-view及若干子组件list-item构成。可接收的子组件有限制，[见下](#children-tags)

<!-- UTSCOMJSON.list-view.compatibility -->

<!-- UTSCOMJSON.list-view.attribute -->

<!-- UTSCOMJSON.list-view.event -->

<!-- UTSCOMJSON.list-view.component_type-->

### 自定义下拉刷新样式

list-view组件有默认的下拉刷新样式，使用方式与scroll-view的自定义下拉刷新相同。[详见](./scroll-view.md#customrefresh)

1. 设置`refresher-default-style`属性为 none 不使用默认样式
2. 设置 list-item 定义自定义下拉刷新元素并声明为 `slot="refresher"`，需要设置刷新元素宽高信息否则可能无法正常显示！

uni-ui x 提供了开源的自定义下拉刷新组件，可以体验：[uni-refresh-box](https://doc.dcloud.net.cn/uni-app-x/component/uni-ui-x/uni-refresh-box.html)

   ```html
   <template>
   	<list-view refresher-default-style="none" :refresher-enabled="true" :refresher-triggered="refresherTriggered"
   			 @refresherpulling="onRefresherpulling" @refresherrefresh="onRefresherrefresh"
   			 @refresherrestore="onRefresherrestore" style="flex:1" >

   		<list-item v-for="i in 10" class="content-item">
   			<text class="text">item-{{i}}</text>
   		</list-item>

   		<!-- 自定义下拉刷新元素 -->
   		<list-item slot="refresher" class="refresh-box">
   			<text class="tip-text">{{text[state]}}</text>
   		</list-item>
   	</list-view>
   </template>
   ```
3. 通过组件提供的refresherpulling、refresherrefresh、refresherrestore、refresherabort下拉刷新事件调整自定义下拉刷新元素！实现预期效果

** VDOM模式注意：**
+ 自定义下拉刷新元素不支持放在list-view的首个子元素位置上。可能无法正常显示

### 嵌套模式

scroll-view开启嵌套模式后，list-view 可作为内层滚动视图与外层 scroll-view 实现嵌套滚动

设置内层 list-view 的 `associative-container` 属性为 "nested-scroll-view"，开启内层 list-view 支持与外层 scroll-view 嵌套滚动

<!-- UTSCOMJSON.list-view.children -->

子组件sticky-header/section用于处理吸顶的场景。

<!-- UTSCOMJSON.list-view.example -->

<!-- UTSCOMJSON.list-view.reference -->

### 蒸汽模式list-view调整及注意事项 <Badge text="App Vapor"/>

VDOM模式下，app平台list-view仅对渲染层复用，不会对vue数据层和DOM层复用。

蒸汽模式下，app平台list-view，首先没有VDOM了，且内置支持对vue数据和渲染层同时复用，性能表现大幅提升。

在蒸汽模式使用list-view需要注意以下几点：

- list-item内部组件如果有内部状态不受绑定数据影响则需要依赖onReuse、onRecycle等生命周期函数进行状态重置，否则会出现状态错乱的问题，参考：[组件生命周期文档](../vue/component.md#component-lifecycle)
- list-view下仅第一个在list-item上的v-for支持复用，其他list-item会被当做view对待。
- list-item的**v-for必须要有:key属性**，否则不会复用，此时list-item也会被当做view对待
- list-item不支持设置margin样式
- list-item不支持设置position样式，可能会导致排版异常
- list-view不支持横向滚动

### 列表性能优化@performance

1. 不要放大图。video组件的封面图不能太大。
2. 尽可能减少列表item中的元素数量
3. 没有必要监听事件的View、text、image，都设置flatten拍平属性
4. 不要包装太多vue组件，包括native-view组件。原始的view、text、image的性能最高
5. 减少圆角阴影的使用

#### VDOM模式额外注意事项
VDOM模式的长列表性能要弱于蒸汽模式很多。推荐升级蒸汽模式。如果暂时不能升级，需要注意以下优化方式：
1. 不要一次性加载太多数据，而是分批加载。
2. 对VNode、DOM进行虚拟化
这些技巧另有专门[教程](../performance.md#长列表)

另外在用法上需要注意：

1. 避免对list-item组件的子元素设置event事件，复用后list-item组件部分子元素可能无法正常响应event，有相关业务需要对子元素设置event事件，可对list-item组件设置独立的type实现不复用。
2. App-iOS平台：使用 v-for 遍历集合方式创建 list-item 时，需要绑定 :key 并要保证值唯一，最好不要使用 index，否则可能会引起 list-item 显示顺序错乱的问题；
4. App平台list-view组件默认高度取值：
	- list-view组件的子元素高度之和未超过list-view组件的父元素高度：
		+ list-view组件的默认高度取值为子元素高度之和
	- list-view组件的子元素高度之和超过list-view组件的父元素高度：
		+ 3.9版本list-view组件默认高度取值为list-view组件父元素的高度。子元素高度之和超过list-view组件的高度，list-view组件可滚动。
		+ 4.0版本开始list-view组件的默认高度取值为子元素高度之和。高度相同list-view组件无法滚动。开发者需要设置css属性定义list-view组件高度，让list-view组件高度小于子元素高度之和，实现滚动能力。

<!-- ## list-item -->

<!-- UTSCOMJSON.list-item.name -->

<!-- UTSCOMJSON.list-item.description -->

<!-- UTSCOMJSON.list-item.compatibility -->

<!-- UTSCOMJSON.list-item.attribute -->

### list-item复用机制

> 仅App平台支持复用 (iOS 4.25+版本支持)。Web平台仅渲染当前屏幕及上下一定高度内的元素，没有对list-item进行复用。

+ 良好的复用，需要在list-item上使用v-for且配置:key。
+ type属性定义list-item组件类型。不赋值type属性默认值为0，每一个type类型都会有对应的list-item组件缓存池。
+ 鸿蒙平台在VDOM模式不支持type属性，会将一个list-view下所有list-item放在一个缓存池进行复用。蒸汽模式支持type分类复用。
+ list-view组件加载list-item组件时，会优先查询对应type缓存池是否存在可复用的list-item组件。有则复用没有则创建新的list-item组件。
+ list-item组件被滑动出屏幕则会优先添加到对应类型的list-item缓存池
	* VDOM模式下，每个类型缓存最大5~8个（不同平台缓存最大值不固定），如果缓存池已满则进行组件销毁！
	* 蒸汽模式下，未限制每种类型最大缓存数量，具体数量根据渲染区域可显示的条目数决定
+ 部分list-item组件存在子元素个数差异时。请尽可能的配置不同的type，可以规避获取相同type类型的list-item组件因子元素个数差异导致重新创建，增加性能消耗。
	* 举例1：list-item里放置banner图，该list-item应该设置独立的type，不需要复用，每次从缓存池拿出即可，触发复用反而会出现滚动位置异常图片重新加载等异常情况。
	* 举例2：list-item子元素个数存在差异应设置不同的type，type相同则会导致list-item复用时因子元素个数差异复用失败，元素重新创建增加性能消耗。具体可参考示例：

```html
	<template>
	  <view class="content">
		<list-view ref="listView" class="list" direction="vertical">
		  <list-item v-for="(item,index) in list" :key="item" class="content-item1" type=1>
			<text class="text">title-{{item}}</text>
			<text class="text">content-{{item}}</text>
		  </list-item>
		  <list-item v-for="(item,index) in list" :key="item" class="content-item2" type=2>
		  	<image class="image" src ="/static/test-image/logo.png"></image>
		  </list-item>
		  <list-item type=3>
			<text class="loading">{{text}}</text>
		  </list-item>
		</list-view>
	  </view>
	</template>
```

示例中有三种类型的list-item组件。如果type都是默认值0，list-item组件滑动出屏幕后都归类到type=0的缓存池。当触发list-item组件重新加载时，获取type=0的缓存池的组件，获取到的list-item组件可能是两个text子组件也可能是一个image子组件或一个text子组件，底层复用判断时则认为该情况异常不复用，重新创建新的list-item组件！复用失败未能优化性能。正确的方式则是不同的类型设置不同的type。加载时则会获取对应type类型缓存池中的list-item组件实现复用。

<!-- UTSCOMJSON.list-item.event -->

<!-- UTSCOMJSON.list-item.component_type-->

<!-- UTSCOMJSON.list-item.children -->

<!-- UTSCOMJSON.list-item.example -->

<!-- UTSCOMJSON.list-item.reference -->

### scroll-anchoring属性

> 新增于HBuilderX 5.25，仅蒸汽模式App平台支持此属性

仅支持锚定到list-view下的直接子list-item，且此list-item必须在可回收复用的范围内，list-view内含sticky-section时锚定不生效。

### scroll-into-view属性

#### 蒸汽模式

> 新增于HBuilderX 5.25

蒸汽模式下由于list-item组件的复用机制，在触发滚动前可能并不能准确获取到滚动目标list-item组件的位置，因此使用scrollTop等方式滚动可能并不能得到预期的效果。使用scroll-into-view属性时list-view内部会计算预估位置，无动画时滚动到预估位置再进行渲染，有动画时会在滚动期间持续调整目标位置以使最终位置准确。iOS平台scroll-into-view不支持带动画滚动。

#### Web平台VDOM模式

+ web平台仅渲染当前屏幕及上下一定距离的内容，滚动高度为空白容器占位，因此如果使用dom API获取list-item内的元素可能无法取到。
+ scroll-with-animation属性在safari 15.4以下版本不支持
+ 尽量避免在list-item上使用浏览器的[外边距折叠特性](https://developer.mozilla.org/zh-CN/docs/Web/CSS/CSS_box_model/Mastering_margin_collapsing)会导致list-view无法准确计算回收的元素的高度，进而导致滚动出现异常。即不要同时为list-item设置上边距（margin-top）和下边距（margin-bottom）。

## 示例代码

- 联网联表：[hello uni-app x 的 /pages/template/news-feed-list/news-feed-list.uvue](https://gitcode.com/dcloud/hello-uni-app-x/blob/master/pages/template/news-feed-list/news-feed-list.uvue)
- 可左右滑动的多个列表：[hello uni-app x 的 /pages/template/long-list](https://gitcode.com/dcloud/hello-uni-app-x/tree/master/pages/template/long-list)

### Bug & Tips@tips

- 如需im那样的倒序列表，App端可给组件style配置 `transform: rotate(180deg)` 来实现。注意与下拉刷新有冲突，此时应避免启用下拉刷新。可参考[uni-ai x源码](https://ext.dcloud.net.cn/plugin?id=23902)
- list-view组件的overflow属性不支持配置visible
- list-view组件不适合做瀑布流，多列瀑布流另见 [waterflow组件](./waterflow.md)
- 受限于list-item回收复用的特性，scroll-into-view可能无法准确滚动到指定位置。尤其HBuilderX 5.25之前的蒸汽模式下非渲染区域list-item对应的element都不存在，scroll-into-view更难以准确跳转。
