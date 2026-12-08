---
sidebarDepth: 0
---

# 配置前端非法 token 拦截器

在`app.config.js`的 `interceptor`属性新增

```js
interceptor: {
  login: (obj) => {
    let { vk, params, res } = obj;
    setTimeout(() => {
      uni.navigateTo({
        url: '/pages/login/index/index',
        events: {
          // 监听登录成功后的事件
          loginSuccess: (data) => {
            // 重新执行一次云函数调用
            if (params) Vue.prototype.vk.callFunction(params);
          },
        },
      });
    }, 300);
    console.log('跳自己的登录页面');
    // 上方代码可自己修改，写成你自己的逻辑处理。
  },
}
```

## uni-app x 蒸汽模式@uni-app-x

在 `app.config.js` 的 `interceptor` 中配置。回调已经提供 `vk`，直接使用即可：

```js
interceptor: {
  login: ({ vk, params, res }) => {
    // 路由要求登录时，交回框架跳转；下面只处理请求失败后的重试。
    if (res.needLogin) return true;
    vk.deleteToken();
    vk.navigateTo({
      url: '/pages/login/index/index',
      events: {
        loginSuccess: () => {
          if (vk.pubfn.isNotNull(params)) vk.callFunction(params);
        },
      },
    });
  },
},
```

这里使用 router-x 自带登录页，它在登录成功并返回上一页时会发送 `loginSuccess`。若使用自己的登录页，也需发送同名事件，才会触发重试。
