<!-- ## movable-view -->

<!-- UTSCOMJSON.movable-view.name -->

<!-- UTSCOMJSON.movable-view.description -->

<!-- UTSCOMJSON.movable-view.compatibility -->

之所以有movable-area和movable-view，是因为逻辑层和视图层分离，从视图层发送数据给逻辑层，处理后再传回视图层会产生损耗，导致拖动卡顿。\
于是通过一个框架实现好的组件，在视图层内部处理拖动，避免来回通信。

但在uni-app x上，web和app上不存在通信损耗。小程序上，通过UniElement操作style并编译成了小程序的wxs和ajs，也不再存在通信损耗了。

可以在需要拖动的组件上监听touchmove，touchmove中使用UniElement.style?.setProperty('transform', 'translate(' + x + 'px,' + y + 'px)')。该写法跨平台且高性能。

在hello uni-app x里有示例，可以自由的监听view的拖动并移动其位置。[详见](https://gitcode.com/dcloud/hello-uni-app-x/blob/alpha/pages/component/general-event/touch-event.uvue)

<!-- UTSCOMJSON.movable-view.attribute -->

<!-- UTSCOMJSON.movable-view.event -->

<!-- UTSCOMJSON.movable-view.component_type -->

<!-- UTSCOMJSON.movable-view.children -->

<!-- UTSCOMJSON.movable-view.example -->

<!-- UTSCOMJSON.movable-view.reference -->
