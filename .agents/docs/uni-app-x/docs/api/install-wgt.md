<!-- UTSAPIJSON.installWgt.name -->

<!-- UTSAPIJSON.installWgt.description -->

wgt，是 uni-app x 蒸汽模式的前端资源包。包括uvue、脚本、静态资源。不包括原生插件。

通过在线下载和安装wgt，可以实现相同appid应用的资源替换。

wgt热更新后，运行性能不变。也就是动态化方案的渲染性能超过了原生。[详见评测](../app-vapor.md)

uni-app 的 wgt 是zip格式。uni-app x 的 wgt 是压缩率和解压速度更优秀的zstd格式。可以大幅降低热更新带来的cdn成本。

在HBuilder 5.31+ 中对 uni-app x 项目点发行，可看到生成wgt的菜单。由于条件编译的存在，uni-app x 不同平台的 wgt 包是不同的。

推荐使用 [uni升级中心](https://doc.dcloud.net.cn/uniCloud/upgrade-center.html) 进行 wgt 发布与更新，它拥有众多优势：
- 成熟、现成的云端一体升级系统，免去数十工作日的成本
- 丰富的更新策略：整包更新、热更新，强制更新、静默更新、灰度更新...
- 更安全：通过sha256验签，防止网络劫持造成的安全隐患
- 更高性能：客户端的下载、验签、安装全部在独立子线程，不影响前台应用
- cdn成本更低

<!-- UTSAPIJSON.installWgt.compatibility -->

<!-- UTSAPIJSON.installWgt.param -->

<!-- UTSAPIJSON.installWgt.fileFormats -->

<!-- UTSAPIJSON.installWgt.returnValue -->

<!-- UTSAPIJSON.installWgt.example -->

## 热更新与应用商店

应用商店可以接受热更新用于修复紧急bug、运营活动调整、部分功能升级。几乎所有大厂App也都有动态化方案。

但应用商店也有底限：
1. 热更新不能用于改变应用性质，不能用于动态添加违法违规内容，不能用于绕过Apple的iap分成等类似影响应用商店权益的行为。
2. 确保提交给应用商店审核的包是最新包，不能在审核期间热更新。

额外建议：当开发者发布了热更新后，也应该及时提交应用商店，避免应用刚下载就立即弹升级提示。可以使用[uni多商店上传](https://doc.dcloud.net.cn/uni-app-x/uni-publish/intro.html)，来批量提交应用商店。

## 使用流程

通过wgt包在线升级应用操作流程：
- 更新版本号： manifest中修改应用版本名称（versionName），要求大于线上已发布的版本名称
- 生成wgt升级包： 在 HBuilder 中点击菜单 “发行” -> “App-制作wgt包” 导出wgt包
- 检测版本更新： 客户端通过 [uni.getAppBaseInfo.appWgtVersion](./get-app-base-info.md) 获取应用资源版本号，与服务器最新版本对比
- 下载wgt包： 检测到新版本后，通过 [uni.downloadFile](./download-file.md) 从服务器下载wgt包
- 安装与重启： 调用 `uni.installWgt` 安装wgt包，在安装成功的回调中调用 [getApp().restart](./get-app.md#restart) 重启应用使更新生效

**推荐方案：** 建议直接使用 [升级中心](https://doc.dcloud.net.cn/uniCloud/upgrade-center.html) 进行 wgt 发布与更新，可大幅降低开发和测试成本。

## wgt资源与原生底座的匹配

wgt热更新，只能更新前端资源，不能热更新原生底座的原生模块，不能热更新manifest相关内容。需注意前端代码与原生底座的匹配性。

对于蒸汽模式字节码资源，`uni.installWgt` 会自动校验 wgt 与应用基座的 `compilerRuleVersion`，版本不一致时安装失败。HBuilderX 与编译规则版本的对应关系详见[编译规则版本](../app-vapor.md#compiler-rule-version)。

举例，初始的原生包中，未包含map地图模块。如果基于该原生包安装新wgt包，新wgt包中的代码引用了map组件，那么该这部分代码在运行时会报错。

打包时，HBuilder控制台会列出当前打包了哪些模块，默认是根据当前代码使用的模块来摇树决定的。如果要额外添加某些模块，需要在manifest中手动配置，配置后需重新打包才能生效。[详见](../collocation/manifest-modules.md#manual)

开发者可以提前预置一些暂时未使用的模块。也可以在遇到需要更新原生模块的时候，请求用户升级完整包（可以在热更新的时候，也可以在报缺少模块错误的时候）。

## tips

- **真机运行环境：** 调用 `uni.installWgt` 成功后会直接替换当前运行资源。为了避免出现资源不同步，必须在安装成功的回调中调用 `getApp().restart()` 重启应用或手动关闭重新打开应用。
- **正式包环境：** 调用 `uni.installWgt` 成功后不会直接替换当前应用资源，新资源仅在重启应用或主动调用 `getApp().restart()` 后生效，不会影响当前正在运行的版本。
- **测试建议：** wgt包升级测试务必在打包后的正式包环境中进行，不建议仅凭真机运行环境测试。
- **HBuilder 5.38+**:  Android 平台开始支持 armeabi-v7a

<!-- UTSAPIJSON.installWgt.tutorial -->

<!-- UTSAPIJSON.general_type.name -->

<!-- UTSAPIJSON.general_type.param -->
