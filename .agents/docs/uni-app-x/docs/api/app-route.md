## 应用路由事件概述@app-route-event

应用路由事件用于从应用级别监听主页面路由的开始和完成，也可以在路由真正执行前重写目标页面。

应用路由事件 API 从 HBuilder 5.25 起支持。支付宝小程序从 HBuilder 5.31 起支持路由事件监听，暂不支持 `rewriteRoute`。

它适合处理路由上报、全局状态重置、访问控制、无效入口页纠正和页面迁移等与“一次路由”相关的逻辑。如果逻辑只与单个页面的创建、显示或销毁有关，应优先使用对应的[页面生命周期](../page.md#lifecycle)。

应用路由事件只作用于主页面路由。[dialogPage](./dialog-page.md) 的打开、关闭以及随所属页面销毁，均不会触发本页 API。

### API 列表

| API | 说明 |
| --- | --- |
| `uni.onBeforeAppRoute` | 监听路由执行前的事件 |
| `uni.offBeforeAppRoute` | 取消监听路由执行前的事件 |
| `uni.onAppRoute` | 监听路由成功后的事件 |
| `uni.offAppRoute` | 取消监听路由成功后的事件 |
| `uni.rewriteRoute` | 在路由执行前重写本次路由 |

### 事件时序@route-event-timing

一次成功路由的主要执行顺序如下：

```text
发起路由
  -> 解析路径并校验目标
  -> onBeforeAppRoute
  -> 执行路由逻辑
  -> 目标页面 onShow
  -> onAppRoute
  -> 路由转场动画完成
```

新页面创建时，相关事件和页面生命周期的顺序为：

```text
onBeforeAppRoute -> onLoad -> onShow -> onAppRoute
```

返回已有页面或切换到已存在的 tabBar 页面时，不会再次触发 `onLoad`，顺序为：

```text
onBeforeAppRoute -> onShow -> onAppRoute
```

`onBeforeAppRoute` 在页面栈变化以及页面创建、销毁等实际副作用发生前触发。`onAppRoute` 在路由成功且目标页面的 `onShow` 执行后触发，不等待路由转场动画完成。

### 触发场景@route-event-scenes

| 场景 | `onBeforeAppRoute` | `onAppRoute` | 可重写 |
| --- | --- | --- | --- |
| 应用启动并进入有效首页或二级页面 | 触发 | 路由成功后触发 | 是 |
| 应用直接启动到不存在的页面 | 触发，`notFound` 为 `true`；支付宝小程序固定为 `false` | 未重写时按缺页流程触发；支付宝小程序不触发 | 支持 `rewriteRoute` 的平台可重写 |
| `navigateTo`、`redirectTo`、`reLaunch` 成功 | 触发 | 路由成功后触发 | 是 |
| 切换到其他 tabBar 页面 | 触发 | 路由成功后触发 | 是，且目标必须是 tabBar 页面 |
| `switchTab` 到当前 tabBar 页面 | 不触发 | 不触发 | 否 |
| `navigateBack`、系统返回、返回手势或 Web History 后退 | 触发 | 路由成功后触发 | 否 |
| 路由 API 参数错误或目标页面校验失败 | 不触发；支付宝小程序仍会触发，且 `notFound` 为 `false` | 不触发 | 否 |
| `onBeforeAppRoute` 已触发，但路由随后取消或执行失败 | 已触发 | 不触发 | 仅可在同步回调阶段重写 |
| 应用从后台恢复，但主页面路由未变化 | 不触发 | 不触发 | 否 |
| dialogPage 打开、关闭或随所属页面销毁 | 不触发 | 不触发 | 否 |

监听器注册前已经发生的事件不会补发。如需监听或重写 `appLaunch`，应在 `onLaunch` 生命周期中或之前尽早注册监听器。

### 事件参数@app-route-event-fields

`onBeforeAppRoute` 和 `onAppRoute` 的公共事件参数含义如下：

| 属性 | 说明 |
| --- | --- |
| `path` | 目标页面路径，不包含开头的 `/` |
| `query` | 当前轮路由解析得到的页面参数 |
| `openType` | 路由类型。发生重写时保持原路由类型不变 |
| `notFound` | 当前目标页面是否不存在 |
| `routeEventId` | 应用实例内唯一的路由事件标识 |

`onAppRoute` 还会提供 `timeStamp`，表示当前轮路由事件生成时的时间戳。

不同平台可能提供额外的事件字段。编写跨平台代码时，应只依赖本节列出的公共字段。

未发生重写时，同一次路由的 `onBeforeAppRoute` 与 `onAppRoute` 使用相同的 `routeEventId`。每次成功重写都会生成新的路由事件和新的 `routeEventId`，最终的 `onAppRoute` 使用最后一轮 `onBeforeAppRoute` 的 `routeEventId`。

正常调用路由 API 时，参数错误或目标页面不存在会直接失败。除支付宝小程序外，此类失败不会产生应用路由事件。`notFound` 主要用于应用直接启动到不存在页面等已经进入路由流程的场景。

### 路由类型@app-route-open-type

| `openType` | 路由来源 |
| --- | --- |
| `appLaunch` | 应用首次启动；Web 直接访问首页或二级页面等入口路由 |
| `navigateTo` | `uni.navigateTo`；Web History 前进；无法识别为其他类型的新增页面路由 |
| `navigateBack` | `uni.navigateBack`；系统返回、返回手势；Web History 后退；小程序系统返回 |
| `redirectTo` | `uni.redirectTo` |
| `reLaunch` | `uni.reLaunch` |
| `switchTab` | `uni.switchTab`；用户切换到其他 tabBar 页面 |

::: warning 平台差异

- 微信小程序的路由事件监听要求基础库 3.5.5 及以上版本；`rewriteRoute` 要求基础库 3.8.0 及以上版本，并受微信客户端版本、运行平台和分包限制。微信开发者工具模拟器不支持 `rewriteRoute`，应在支持该能力的真机环境中验证。
- 支付宝小程序通过 `my.createRouteObserver` 实现路由事件监听。支付宝小程序开发者工具目前未提供 `my.createRouteObserver`，无法在开发者工具中验证路由事件监听相关 API，应在支持该能力的支付宝客户端真机环境中验证。支付宝的前置事件不提供目标页面是否存在的信息，因此 `onBeforeAppRoute` 的 `notFound` 固定为 `false`。当路由 API 的目标页面不存在时，支付宝仍会触发 `onBeforeAppRoute`，但不会触发 `onAppRoute`；应用直接启动到不存在的页面时同样不会触发 `onAppRoute`。支付宝小程序暂不支持 `rewriteRoute`。

:::

### 代码动态指定首页@dynamic-home-page

应用首次启动时，框架会产生 `openType` 为 `appLaunch` 的路由事件。可以在首页实际创建前监听该事件，并通过 `rewriteRoute` 将启动目标改为其他页面，从而通过代码动态指定本次启动实际进入的首页。重写成功后，原首页不会被创建，也不会触发原首页的页面生命周期。

`onBeforeAppRoute` 不能取消路由。这里的“拦截”是指同步重写启动目标，而不是阻止应用启动。

最常见的场景是根据本地登录状态决定启动后进入业务首页还是登录页。以下示例中，已登录用户正常进入默认首页 `pages/home/home`；未登录用户直接进入 `pages/login/login`，不会先创建默认首页再跳转：

```ts
const DEFAULT_HOME_PATH = 'pages/home/home'
const LOGIN_PAGE_URL = '/pages/login/login?from=appLaunch'

const beforeAppRouteCallback = (event : BeforeAppRouteEvent) => {
  if (
    event.openType == 'appLaunch' &&
    event.path == DEFAULT_HOME_PATH
  ) {
    const accessToken = uni.getStorageSync('access_token')
    if (!accessToken) {
      uni.rewriteRoute({
        url: LOGIN_PAGE_URL,
        success: () => {
          console.log('未登录，进入登录页')
        },
        fail: (error) => {
          console.error(`启动页面重写失败：${error.errMsg}`)
        }
      })
    }
  }
}

// App.uvue
onLaunch(() => {
  uni.onBeforeAppRoute(beforeAppRouteCallback)
})
```

完整示例项目参考 [test-dynamic-homepage](https://gitcode.com/dcloud/test-dynamic-homepage)。该项目使用 uni-app x 蒸汽模式和 TypeScript，演示默认首页为 tabBar 页面时，未登录冷启动重写到非 tabBar 登录页、登录后进入业务首页、退出登录以及重写失败后的兜底处理。

判断 `event.path` 可以只拦截默认首页，并保留扫码、分享链接等直接进入二级页面的启动方式。如果希望所有启动入口都进入同一个页面，可以只判断 `event.openType == 'appLaunch'`。

本地登录状态仅用于选择启动页面，页面访问权限仍需由业务和服务端校验。

`appLaunch` 可以重写到 tabBar 页面或非 tabBar 页面，不要求重写前后的页面类型一致。例如，默认首页是 tabBar 页面时，可以将未登录用户重写到非 tabBar 的登录页。此时登录页是页面栈中的首个页面，不显示 tabBar，也不能通过 `navigateBack` 返回默认首页；登录成功后应使用 `switchTab` 或 `reLaunch` 进入业务首页。

需要固定启动入口时，也可以将 `pages.json` 中的第一个页面配置为入口页，再将入口页重写到实际首页。入口页只用于承接启动路由，不应包含必须执行的业务逻辑。考虑到平台兼容性和重写失败的情况，入口页本身应提供进入实际首页的兜底方式。

监听器必须在 `onLaunch` 生命周期中或之前注册，且 `rewriteRoute` 必须在 `onBeforeAppRoute` 回调中同步调用。不能等待网络请求返回后再决定首页；需要依赖的状态应在启动前准备好，或通过同步方式读取。

支付宝小程序不支持 `rewriteRoute`。微信小程序还受到基础库、客户端及运行环境限制，相关限制详见[平台差异](#app-route-open-type)。

<!-- UTSAPIJSON.onAppRoute.name -->

<!-- UTSAPIJSON.onAppRoute.description -->

<!-- UTSAPIJSON.onAppRoute.compatibility -->

<!-- UTSAPIJSON.onAppRoute.param -->

<!-- UTSAPIJSON.onAppRoute.fileFormats -->

<!-- UTSAPIJSON.onAppRoute.returnValue -->

<!-- UTSAPIJSON.onAppRoute.example -->

<!-- UTSAPIJSON.onAppRoute.tutorial -->

### 使用说明@on-app-route-usage

`onAppRoute` 只描述最终实际生效的路由。一次路由发生重写时，被替换的中间目标不会触发 `onAppRoute`，只有最终成功进入的页面触发一次。

监听器抛出的异常不会中断底层路由流程，但应在监听器内部妥善处理业务异常。

```uts
const appRouteCallback = (event : AppRouteEvent) => {
  console.log(`路由完成：${event.openType} ${event.path}`)
  console.log(`路由参数：${JSON.stringify(event.query)}`)
}

uni.onAppRoute(appRouteCallback)

// 不再监听时，传入注册时的同一个函数对象。
uni.offAppRoute(appRouteCallback)
```

<!-- UTSAPIJSON.offAppRoute.name -->

<!-- UTSAPIJSON.offAppRoute.description -->

<!-- UTSAPIJSON.offAppRoute.compatibility -->

<!-- UTSAPIJSON.offAppRoute.param -->

<!-- UTSAPIJSON.offAppRoute.fileFormats -->

<!-- UTSAPIJSON.offAppRoute.returnValue -->

<!-- UTSAPIJSON.offAppRoute.example -->

<!-- UTSAPIJSON.offAppRoute.tutorial -->

### 移除监听器@off-app-route-usage

传入监听函数时，只移除同一个函数对象对应的监听器；不传参数或传入 `null` 时，移除通过 `onAppRoute` 注册的全部监听器。

```uts
const callback1 = (event : AppRouteEvent) => {
  console.log(event.path)
}
const callback2 = (event : AppRouteEvent) => {
  console.log(event.openType)
}

uni.onAppRoute(callback1)
uni.onAppRoute(callback2)

// 只移除 callback1。
uni.offAppRoute(callback1)

// 移除全部 onAppRoute 监听器。
uni.offAppRoute()
```

`onAppRoute` 和 `onBeforeAppRoute` 的监听器相互独立，清空其中一类不会影响另一类。

<!-- UTSAPIJSON.onBeforeAppRoute.name -->

<!-- UTSAPIJSON.onBeforeAppRoute.description -->

<!-- UTSAPIJSON.onBeforeAppRoute.compatibility -->

<!-- UTSAPIJSON.onBeforeAppRoute.param -->

<!-- UTSAPIJSON.onBeforeAppRoute.fileFormats -->

<!-- UTSAPIJSON.onBeforeAppRoute.returnValue -->

<!-- UTSAPIJSON.onBeforeAppRoute.example -->

<!-- UTSAPIJSON.onBeforeAppRoute.tutorial -->

### 使用说明@on-before-app-route-usage

`onBeforeAppRoute` 回调同步执行。可以根据目标页面、路由参数和路由类型记录信息，也可以在该回调中同步调用 `rewriteRoute`。

```uts
const beforeAppRouteCallback = (event : BeforeAppRouteEvent) => {
  console.log(`准备路由：${event.openType} ${event.path}`)
  console.log(`路由参数：${JSON.stringify(event.query)}`)
}

// 如需处理 appLaunch，应在 App.uvue 的 onLaunch 中尽早注册。
onLaunch(() => {
  uni.onBeforeAppRoute(beforeAppRouteCallback)
})
```

同一个 `routeEventId` 对应的 `onBeforeAppRoute` 最多触发一次。重写后的目标会作为新一轮路由再次触发 `onBeforeAppRoute`，并使用新的 `routeEventId`。

<!-- UTSAPIJSON.offBeforeAppRoute.name -->

<!-- UTSAPIJSON.offBeforeAppRoute.description -->

<!-- UTSAPIJSON.offBeforeAppRoute.compatibility -->

<!-- UTSAPIJSON.offBeforeAppRoute.param -->

<!-- UTSAPIJSON.offBeforeAppRoute.fileFormats -->

<!-- UTSAPIJSON.offBeforeAppRoute.returnValue -->

<!-- UTSAPIJSON.offBeforeAppRoute.example -->

<!-- UTSAPIJSON.offBeforeAppRoute.tutorial -->

### 移除监听器@off-before-app-route-usage

`offBeforeAppRoute` 的移除规则与 `offAppRoute` 相同：传入注册时的同一个函数对象，只移除该监听器；不传参数或传入 `null`，移除全部前置路由监听器。

```uts
const beforeAppRouteCallback = (event : BeforeAppRouteEvent) => {
  console.log(event.path)
}

uni.onBeforeAppRoute(beforeAppRouteCallback)
uni.offBeforeAppRoute(beforeAppRouteCallback)

// 移除全部 onBeforeAppRoute 监听器。
uni.offBeforeAppRoute()
```

<!-- UTSAPIJSON.rewriteRoute.name -->

<!-- UTSAPIJSON.rewriteRoute.description -->

<!-- UTSAPIJSON.rewriteRoute.compatibility -->

<!-- UTSAPIJSON.rewriteRoute.param -->

<!-- UTSAPIJSON.rewriteRoute.fileFormats -->

<!-- UTSAPIJSON.rewriteRoute.returnValue -->

<!-- UTSAPIJSON.rewriteRoute.example -->

<!-- UTSAPIJSON.rewriteRoute.tutorial -->

### 路由重写规则@rewrite-route-rules

`rewriteRoute` 用于重写当前正在处理的路由事件，且不支持 Promise 风格调用。调用时需遵守以下规则：

- 只能在 `onBeforeAppRoute` 回调中同步调用。在回调外调用，或在回调中的异步任务内调用，都会失败。
- 同一个 `routeEventId` 只允许成功重写一次。存在多个前置监听器时，首次重写成功后，同一轮的后续重写调用会失败。
- 重写只改变目标路径和参数，不改变原路由的 `openType`。
- `navigateBack` 路由不允许重写。
- 重写后的目标必须符合原路由类型的约束。例如，`switchTab` 只能重写到 tabBar 页面，`navigateTo` 不能重写到 tabBar 页面。
- 重写目标会重新执行路径、页面存在性和路由类型校验。校验失败时保留当前轮的原目标，并通过 `fail` 返回失败信息。
- 框架会限制连续重写次数以避免循环重写，超过限制时本次重写失败。微信小程序直接使用宿主的重写能力，遵循微信小程序的限制。

`preserveQuery` 默认为 `false`：

- 为 `false` 时，使用 `url` 中携带的参数。
- 为 `true` 时，完整保留当前路由事件的参数，并丢弃 `url` 中携带的参数。

例如，当前目标参数为 `a=1`，重写地址为 `/pages/new/new?b=2`。`preserveQuery` 为 `false` 时最终参数为 `b=2`；为 `true` 时最终参数为 `a=1`。

```uts
const beforeAppRouteCallback = (event : BeforeAppRouteEvent) => {
  if (
    event.openType == 'navigateTo' &&
    event.path == 'pages/old/old'
  ) {
    uni.rewriteRoute({
      url: '/pages/new/new?from=rewrite',
      preserveQuery: false,
      success: (result) => {
        console.log(result.errMsg)
      },
      fail: (error) => {
        console.error(error.errMsg)
      },
      complete: (result) => {
        console.log(result.errMsg)
      }
    })
  }
}

uni.onBeforeAppRoute(beforeAppRouteCallback)
```

`success` 表示本次重写请求已被接受；`fail` 表示本次重写被拒绝；无论成功或失败都会调用 `complete`。

### 连续重写@continuous-route-rewrite

重写后的目标会作为新的路由事件重新触发 `onBeforeAppRoute`。因此，“同一个路由事件只允许成功重写一次”不表示一次用户跳转只能重写一次。

```text
A -> onBeforeAppRoute(routeEventId=1) -> 重写到 B
B -> onBeforeAppRoute(routeEventId=2) -> 重写到 C
C -> onBeforeAppRoute(routeEventId=3) -> 执行路由
C -> onAppRoute(routeEventId=3)
```

业务代码应避免不同重写规则之间形成循环。

完整示例代码参考 [hello uni-app x 应用路由事件示例](https://gitcode.com/dcloud/hello-uni-app-x/blob/dev/pages/API/app-route/app-route.uvue)。

<!-- UTSAPIJSON.app-route.example -->

<!-- UTSAPIJSON.general_type.name -->

<!-- UTSAPIJSON.general_type.param -->
