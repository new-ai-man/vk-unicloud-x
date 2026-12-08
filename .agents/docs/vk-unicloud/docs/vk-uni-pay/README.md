---
sidebarDepth: 0
---

# 关于 vk-uni-pay

:::tip 下载地址与文档

- 下载： [https://ext.dcloud.net.cn/plugin?id=5642](https://ext.dcloud.net.cn/plugin?id=5642)

- 文档： [https://vkdoc.fsq.pub/vk-uni-pay/](https://vkdoc.fsq.pub/vk-uni-pay/)

:::

## 什么是 `vk-uni-pay`？

`vk-uni-pay` 是基于 `unicloud` 量身定制的支付插件，兼容任何 `unicloud` 框架。

**2021-07-06 vk-uni-pay 万能支付插件 正式上线**

## 与官方 `uni-pay` 的关系？

`vk-uni-pay` 依赖 `uni-pay` 的公共模块，同时在原 `uni-pay` 的公共模块基础上进行拓展，具有超高自由度。

## 同时支持 uni-app 和 uni-app x 蒸汽模式

uni-app x 蒸汽模式需 **vk-uni-pay ≥ 1.18.0、HBuilderX ≥ 5.33**，建议使用 1.18.1 及以上版本的示例项目。[查看 uni-app x 接入指南](./uni-app-x.md)

## 注意：目前支持情况

下表中的 uni-app x 指蒸汽模式，具体平台限制见[支持范围](./uni-app-x.md#platforms)。云端转账、多商户等接口共用，客户端确认收款能力需按平台配置。

| 支付方式                         | 支持的 uniapp 版本 | 说明                                                                     | 开通对应支付产品               |
| -------------------------------- | ------------------ | ------------------------------------------------------------------------ | ------------------------------ |
| H5 手机-支付宝支付               | uni-app、uni-app x | 在 H5 浏览器中唤起支付宝客户端支付                                       | 支付宝当面付                   |
| H5 手机-微信支付                 | uni-app、uni-app x | 在 H5 浏览器中唤起微信客户端支付                                         | 微信 H5 支付                   |
| PC 扫码支付-支付宝支付           | uni-app、uni-app x | 在 PC 浏览器中出现支付二维码，通过支付宝扫码支付                         | 支付宝当面付                   |
| PC 扫码支付-微信支付             | uni-app、uni-app x | 在 PC 浏览器中出现支付二维码，通过微信扫码支付                           | 微信 Native 支付               |
| 微信小程序支付                   | uni-app、uni-app x | 在微信小程序中支付                                                       | 微信小程序支付                 |
| 支付宝小程序支付                 | uni-app、uni-app x | 在支付宝小程序中支付                                                     | 支付宝 JSAPI 支付              |
| APP-支付宝转 H5 支付             | uni-app、uni-app x | 可以免申请 APP 接口，效果等于 APP 支付接口，但无法自动返回 APP           | 支付宝当面付                   |
| APP-支付宝支付                   | uni-app、uni-app x | 在 APP 中唤起支付宝客户端支付，支付成功后自动返回到 APP 页面             | 支付宝 APP 支付                |
| APP-微信支付                     | uni-app、uni-app x | 在 APP 中唤起微信客户端支付，支付成功后自动返回到 APP 页面               | 微信 APP 支付                  |
| 公众号 H5-微信支付               | uni-app、uni-app x | 在微信公众号的 H5 页面中唤起微信客户端支付                               | 微信 JSAPI 支付                |
| 转账到支付宝余额                 | uni-app、uni-app x | 一般用于给用户提现等业务场景（秒到）                                     | 转账到支付宝账户               |
| 转账到微信零钱                   | uni-app、uni-app x | 一般用于给用户提现等业务场景（秒到）                                     | 商家转账                       |
| 强制使用二维码支付               | uni-app、uni-app x | 强制使用二维码支付，让顾客扫码支付，一般用于物联网，如按摩椅上的扫码支付 | 支付宝当面付、微信 Native 支付 |
| 从数据库中读取商户配置（多商户） | uni-app、uni-app x | 一般用于多商户时使用（非服务商模式）                                     | -                              |
| 服务商模式（多商户）             | uni-app、uni-app x | 一般用于多商户时使用（服务商模式）                                       | -                              |
| 微信小程序虚拟支付               | uni-app、uni-app x | 短剧类目的微信小程序需要使用微信虚拟支付代替原先的微信支付才能上架       | 微信小程序虚拟支付             |
| 付款码支付                       | uni-app、uni-app x | 商家扫用户的付款码支付                                                   | 支付宝当面付、微信付款码支付   |
| 华为支付                         | uni-app、uni-app x | 发起华为支付                                                             | 华为支付                       |
| iOS 内购支付（appleiap）         | uni-app            | In-App Purchase，是指苹果 App Store 的应用内购买                         | 苹果应用内购                   |
| 抖音小程序支付                   | uni-app            | 在抖音小程序中支付                                                       | 抖音支付                       |

微信支付 API 支持 V2 版本和 V3 版本，详情请看[支付配置](https://vkdoc.fsq.pub/vk-uni-pay/config.html)
