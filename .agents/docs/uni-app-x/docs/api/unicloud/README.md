## 概述

uniCloud是基于serverless的云开发服务，它大幅降低开发者的开发成本和运维成本。业务介绍[详见](https://doc.dcloud.net.cn/uniCloud/)

截止到目前，uni-app x下的uniCloud还不支持：

- uts插件编译为swift、arkts时插件内不可调用uniCloud

**兼容说明**

- `HBuilderX 3.9+` 支持阿里云，`3.91+`支持腾讯云，`3.98+`支持支付宝小程序云
- `HBuilderX 3.91+` 支持clientDB
- `HBuilderX 3.99+` 支持pages.json中的uniIdRouter
- `HBuilderX 4.71+` 支持安全网络

<!-- UTSUNICLOUDAPIJSON.uniCloud_props.description -->

<!-- UTSUNICLOUDAPIJSON.uniCloud_props.compatibility -->

<!-- UTSUNICLOUDAPIJSON.uniCloud_props.param -->

<!-- UTSUNICLOUDAPIJSON.uniCloud_props.returnValue -->

<!-- UTSUNICLOUDAPIJSON.uniCloud_props.tutorial -->

### datacom 组件示例

Vue 蒸汽模式不支持 `mixin`，datacom 组件改用组合式写法，选项式用法详见 [datacom 组件规范](https://uniapp.dcloud.net.cn/component/datacom.html)。

```html
<template>
  <view>
    <view v-if="datacom.loading">Loading...</view>
    <view v-else-if="datacom.errorMessage">
      请求错误：{{datacom.errorMessage}}
    </view>
    <view v-else>
      <!-- 需要自行处理数据及相关UI展现 -->
      {{datacom.resData}}
    </view>
  </view>
</template>

<script setup lang="ts">
  const props = defineProps({
    ...uniCloud.datacomProps, // HBuilderX 5.32
    multiple: {
      type: Boolean,
      default: false
    }
  })

  // HBuilderX 5.32
  const datacom = uniCloud.useDatacom(props)

  // 调用 useDatacom 中的方法加载数据
  datacom.easyGet()

  defineExpose({
    loadData: datacom.easyGet,
    refresh: datacom.refresh,
    clear: datacom.reset
  })
</script>
```
