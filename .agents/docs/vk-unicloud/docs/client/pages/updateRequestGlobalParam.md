---
sidebarDepth: 0
---

# 设置全局请求参数

## 什么是全局请求参数？@introduce

每次请求云函数都会额外带上这些参数

如: 多店系统中，每次请求都要带上`shop_id`，就可以将 `shop_id` 设置为全局请求参数。设置后，就不需要在每个请求中手动传 `shop_id`了。

## 方式一：setCustomClientInfo 形式@set-custom-client-info

> vk-unicloud 版本 ≥ 2.19.4

**特点**

1. 全局参数与用户请求参数隔离，互不干扰，确保业务参数完整性
2. 云函数和云对象的获取方式有一定区别

### 前端设置方式@mode1-client

先在页面中通过 `vk.setCustomClientInfo` 设置自定义参数，代码如下：

```js
// 设置示例（shop_id 为自定义字段，可按需修改字段名和值）
vk.setCustomClientInfo({
  shop_id: '001', // 此处仅为示例值，请替换为实际业务值
});
```

⚠️ 重要提醒

- 重复调用时，**最后一次**设置的参数会覆盖之前的值
- 设置后所有 vk.callFunction 请求自动携带最新参数

### 云端获取方式@mode1-cloud

#### 云函数中获取@mode1-cloud-function

云函数从 originalParam 变量中获取，代码如下：

```js
// 通过 originalParam.context 获取自定义信息
const customClientInfo = originalParam.context.customInfo;
console.log('当前店铺ID:', customClientInfo.shop_id);
```

#### 云对象中获取@mode1-cloud-object

云对象使用 this.getCustomClientInfo() 获取，代码如下：

```js
// 使用 this.getCustomClientInfo() 获取参数
const customClientInfo = this.getCustomClientInfo();
console.log('当前店铺ID:', customClientInfo.shop_id);
```

#### 中间件中获取@mode1-cloud-middleware

在中间件（过滤器、拦截器）中使用跟云函数一样的方式获取，代码如下：

```js
// 通过 originalParam.context 获取自定义信息
const customClientInfo = originalParam.context.customInfo;
console.log('当前店铺ID:', customClientInfo.shop_id);
```

## 方式二：updateRequestGlobalParam 形式@update-request-global-param

**特点**

1. 基于正则表达式实现 URL 路由匹配，支持为不同接口路径动态配置差异化全局参数
2. 注入参数显式追加至 data，请求日志完整记录参数明细，确保传输过程可观测、可追溯
3. 云端获取参数的方式一致，均在 data 中获取

### 前端设置方式@mode2-client

先在页面中通过 `vk.callFunctionUtil.updateRequestGlobalParam` 设置自定义参数，代码如下：

```js
// 设置以 xxx/kh/ 开头的云函数 自动带上shop_id参数
vk.callFunctionUtil.updateRequestGlobalParam({
  'shop-manage': {
    regExp: '^xxx/kh/',
    data: {
      shop_id: shop_id,
    },
  },
});
```

执行完上面的代码后，之后执行 vk.callFunction 时，如果 url 满足上面的正则表达式，则这些请求会自动带上 shop_id 参数。

**上面的方法需要写在那里？**

写哪都可以，主要能执行就行

#### 参数说明@mode2-client-params

|   参数   |       类型       | 必填 |                                  说明                                   |
| :------: | :--------------: | :--: | :---------------------------------------------------------------------: |
| 配置标识 |      String      |  是  |  自定义命名空间，用于在单个请求中引用该配置（如示例中的"shop-manage"）  |
|  regExp  | String、String[] |  是  | 匹配云函数 URL 的正则表达式字符串，支持字符串数组（匹配任意一个即生效） |
|   data   |      Object      |  是  |                       需要自动添加的公共参数对象                        |

**特殊场景处理**

对于不符合正则规则的云函数，在调用时添加 globalParamName 参数即可应用公共参数：

**示例**

```js
vk.callFunction({
  url: 'xxx/xxxxxx',
  title: '请求中...',
  globalParamName: 'shop-manage', // 引用配置标识
  data: {},
  success: (data) => {},
});
```

#### 注意事项@mode2-client-tips

1. **执行时机**：确保 updateRequestGlobalParam 在云函数调用前执行
2. **参数合并**：请求中的 data 参数与全局参数浅合并，同名参数以请求参数优先，子对象和数组整体覆盖
3. **多配置支持**：可以同时配置多个不同的参数组，通过不同标识区分

### 请求参数合并规则@mode2-merge

`vk.callFunction` 和前端 `vk.request` 注入全局请求参数时，均使用 `Object.assign({}, defaultData, requestData)` 浅合并

例如

全局参数为

<!-- prettier-ignore -->
```json
{
  "a": 1,
  "b": {
    "c": "1"
  }
}
```

本次请求传入

<!-- prettier-ignore -->
```json
{
  "b": {
    "d": "2"
  }
}
```

最终参数为

<!-- prettier-ignore -->
```json
{
  "a": 1,
  "b": {
    "d": "2"
  }
}
```

### 手动深合并@mode2-deep-merge

需要保留子对象中的默认字段时，可在请求前调用 [vk.pubfn.deepMerge](../jsapi.md#deepmerge)。以下使用 `{ regExp, data }` 格式的默认参数组 `*`：

<!-- prettier-ignore -->
```js
vk.callFunctionUtil.updateRequestGlobalParam({
  '*': {
    regExp: '.*',
    data: {
      a: 1,
      b: {
        c: '1',
      },
    },
  },
});

// 不传组名时，获取默认参数组 *
const globalParam = vk.callFunctionUtil.getRequestGlobalParam();

vk.callFunction({
  url: 'xxx/kh/getList',
  data: vk.pubfn.deepMerge(globalParam.data, {
    b: {
      d: '2',
    },
  }),
});
```

此时请求参数为

<!-- prettier-ignore -->
```json
{
  "a": 1,
  "b": {
    "c": "1",
    "d": "2"
  }
}
```

示例使用默认组，无需设置 `globalParamName`；框架仍按原规则自动注入全局参数。

`deepMerge` 对普通对象递归合并，数组整体覆盖，保留显式 `null` 等覆盖值，不修改输入对象。手动调用只影响本次构建的数据，其他请求仍采用浅合并。

### vk.request 中使用@mode2-request

前端 `vk.request` 的全局参数独立配置，设置和获取分别使用 `vk.requestUtil.updateRequestGlobalParam`、`vk.requestUtil.getRequestGlobalParam`。浅合并规则相同，需要深合并时可按以下方式调用：

<!-- prettier-ignore -->
```js
vk.requestUtil.updateRequestGlobalParam({
  '*': {
    regExp: '.*',
    data: {
      a: 1,
      b: {
        c: '1',
      },
    },
  },
});

const globalParam = vk.requestUtil.getRequestGlobalParam();

vk.request({
  url: 'https://www.example.com/api/getList',
  data: vk.pubfn.deepMerge(globalParam.data, {
    b: {
      d: '2',
    },
  }),
});
```

`vk.request` 的 `data` 为字符串或 `ArrayBuffer` 时，不进行全局请求参数合并。

### 云端获取方式@mode2-cloud

方式二的全局请求参数是和正常请求的 data 参数合并的，因此云端获取方式是一致的，均在 data 变量内获取即可。
