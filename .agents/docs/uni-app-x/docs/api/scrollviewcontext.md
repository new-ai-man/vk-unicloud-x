## ScrollViewContext

<!-- CUSTOMTYPEJSON.ScrollViewContext.description -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.compatibility -->

### 适用组件

- App 蒸汽模式：[scroll-view](../component/scroll-view.md)、[list-view](../component/list-view.md)、[waterflow](../component/waterflow.md)。
- 微信小程序：[scroll-view](../component/scroll-view.md)。

### 获取方式

通过 [uni.createSelectorQuery()](./create-selector-query.md) 选中滚动组件，调用 `NodesRef.node()` 并执行 `exec()`，在回调结果的 `node` 属性中获取 `ScrollViewContext` 对象。

在组件渲染完成后获取，例如在页面的 `onReady` 中获取 id 为 `scroll-view` 的组件：

```ts
onReady(() => {
  uni.createSelectorQuery()
    .select('#scroll-view')
    .node((result) => {
      if (result != null) {
        const scrollViewContext = result.node as ScrollViewContext
        scrollViewContext.scrollTo({ top: 100, animated: true })
      }
    })
    .exec()
})
```

<!-- CUSTOMTYPEJSON.ScrollViewContext.extends -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.param -->


### ScrollViewContext 的方法 @scrollviewcontext-methods
<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollTo.name -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollTo.originName -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollTo.description -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollTo.compatibility -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollTo.param -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollTo.fileFormats -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollTo.returnValue -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollTo.tutorial -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollIntoView.name -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollIntoView.originName -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollIntoView.description -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollIntoView.compatibility -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollIntoView.param -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollIntoView.fileFormats -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollIntoView.returnValue -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.scrollIntoView.tutorial -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerRefresh.name -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerRefresh.originName -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerRefresh.description -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerRefresh.compatibility -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerRefresh.param -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerRefresh.fileFormats -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerRefresh.returnValue -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerRefresh.tutorial -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeRefresh.name -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeRefresh.originName -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeRefresh.description -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeRefresh.compatibility -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeRefresh.param -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeRefresh.fileFormats -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeRefresh.returnValue -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeRefresh.tutorial -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerTwoLevel.name -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerTwoLevel.originName -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerTwoLevel.description -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerTwoLevel.compatibility -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerTwoLevel.param -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerTwoLevel.fileFormats -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerTwoLevel.returnValue -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.triggerTwoLevel.tutorial -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeTwoLevel.name -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeTwoLevel.originName -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeTwoLevel.description -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeTwoLevel.compatibility -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeTwoLevel.param -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeTwoLevel.fileFormats -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeTwoLevel.returnValue -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.methods.closeTwoLevel.tutorial -->

<!-- CUSTOMTYPEJSON.ScrollViewContext.example -->
