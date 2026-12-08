# HBuilder V alpha 版更新日志
======================================
## 5.38.2026112503-alpha
### uni-app x
* 修复 5.36版本引发的 编译器 Windows 下开发运行时，文件轮询导致部分项目空闲 CPU 占用过高 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=35068)
* Android平台 蒸汽模式 新增 API uni.installWgt 支持 armeabi-v7a [文档](https://doc.dcloud.net.cn/uni-app-x/api/install-wgt.html#installwgt)
* Android平台 蒸汽模式 修复 组件 input 软键盘弹出时应用切换到后台，重新回到前台可能导致页面显示不正常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34750)
* Android平台 蒸汽模式 修复 组件 input 从最近任务切换应用到后台，重新切换到前台可能导致软键盘遮挡已聚焦的输入框 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=35134)
* Android平台 蒸汽模式 修复 组件 input 设置较大的 cursor-spacing 后获取焦点弹出软键盘可能导致页面显示不正常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=35186)
* Android平台 蒸汽模式 修复 组件 textarea 设置 auto-height 后输入内容自动增高可能导致被软键盘遮挡 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34821)
* Android平台 蒸汽模式 修复 组件 textarea page-container 内textarea键盘遮挡 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34871)
* Android平台 蒸汽模式 修复 5.37版本引发的 组件 web-view 进页面会报 `null cannot be cast to non-null type kotlin.Boolean` 错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=35063)
* 鸿蒙平台 修复 UTSHarmony.convert2AbsFullPath 转换相对路径失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33500)
* 鸿蒙平台 修复 API uni.saveImageToPhotosAlbum 保存 uni.env.CACHE_PATH 路径失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34232)

## 5.37.2026112003-alpha
### HBuilderV
* Windows平台 修复 调用 CLI 命令偶现崩溃并生成 DMP 文件 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34899)
* 修复 鸿蒙App配置中配置证书对话框选择文件会误清除其它已填项 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34800)
### uni-app x
* 【重要】Web平台、App平台 蒸汽模式、支付宝小程序平台 组件 input、textarea 还原背景色为透明，取消5.36版本的默认暗黑适配背景色逻辑；统一placeholder颜色light下#808080、dark下#5f5f5f [文档](https://doc.dcloud.net.cn/uni-app-x/component/input.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=34802>
* Web平台 修复 5.36版本引发的 透明标题栏滚动时返回箭头变成实心三角 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34882)
* Android平台 蒸汽模式、iOS平台 蒸汽模式 修复 组件 ad 在 list-view 复用时可能出现广告显示错乱 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34446)
* Android平台 蒸汽模式 修复 组件 ad 部分素材高度渲染异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34797)
* iOS平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 组件 text 嵌套时 v-if 切换内层 text 引发异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34735)
* 鸿蒙平台 蒸汽模式 修复 API getSystemInfo uniRuntimeVersion、uniRuntimeVersionCode错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34915)
* 鸿蒙平台 蒸汽模式 修复 API uni.closeDialogPage 关闭自身时概率崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34729)

## 5.36.2026111207-alpha
### HBuilder V
* 新增 HBuilderV 支持 无头CLI [文档](https://doc.dcloud.net.cn/hbuilderv/cli/)[详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34478)
* 新增 升级内置node版本为24.22.1 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34248)
* 新增 支持配置包含 icu 功能的 v8 JS引擎 [文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#%E5%90%AF%E7%94%A8%E5%8C%85%E5%90%ABicu%E5%8A%9F%E8%83%BD%E7%9A%84js%E) <https://issues.dcloud.net.cn/pages/issues/detail?id=34664>
* 修复 Web SSR 发行：支持托管域名选择与 uni-ssr 依赖安装 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34665)
* 新增 鸿蒙App配置添加“华为支付”的可视化配置选项 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34268)
* 修复 鸿蒙App配置中的版本号设置不能适应新的鸿蒙版本号格式 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34656)
* 修复 选择运行到自定义基座，却运行到标准基座 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33762)
* 修复 已配置 Android SDK 情况下提示不准 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34202)
* 修复 提示不是uni-app 项目，暂不支持 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34241)
* 修复 发行时未勾选广告也会自动配置uni-ad [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33896)
* 修复 打包预校验执行失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34207)
* Windows平台 修复 运行到 App 时，没有记住上次确认的设备和基座选择 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34243)
### uni-app x
* 修复 编译器 Windows 下开发运行时，部分场景中目录被占用导致重命名等操作失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34424)
* 修复 编译器 调整 CSS 样式隔离策略和externalClass externalClasses 声明的 prop 属性值返回字符串数组，导致部分情况下样式失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34137)
* 修复 编译器 Android平台 蒸汽模式、iOS平台 方法返回interface类型别名时无法调用返回值的实例方法 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33638)
* 修复 编译器 Android平台 蒸汽模式、iOS平台 插件回调类型使用类型别名时无法正常回调 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34132)
* Web平台、App平台 蒸汽模式 新增 组件 input 适配暗黑模式 [文档](https://doc.dcloud.net.cn/uni-app-x/component/input.html#tips) <https://issues.dcloud.net.cn/pages/issues/detail?id=34191>
* Web平台、小程序平台 新增 CSS font-face 内置 uni-icon 字体 [文档](https://doc.dcloud.net.cn/uni-app-x/css/common/at-rules.html#uniicon)
* Web平台、小程序平台 修复 组件 movable-view position样式被错误的设置为了relative [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34247)
* Web平台 新增 组件 scroll-view 支持 scrollend 事件 [文档](https://doc.dcloud.net.cn/uni-app-x/component/scroll-view.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=34020>
* Web平台 修复 API dialogPage 打开dialogPage页面后，非预期修改了所属页面的--window-top [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34230)
* App平台 修复 API uni.showModal 调用失败时触发两次 fail 和 complete 回调 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34527)
* Android平台、iOS平台 更新 uni-AD 腾讯优量汇SDK Android为 4.710.1580 版，iOS为 4.16.11 版；快手广告 SDK Android为 5.9.10.1 版，iOS为 5.3.20.1 版；Sigmob广告联盟SDK Android为 4.25.86 版，iOS为 5.2.0 版；百度百青藤广告SDK iOS为 10.061 版；章鱼广告SDK Android为 2.6.10.10 版，iOS为 2.6.10.7 版；泛连广告SDK Android 为 29012 版；华夏乐游SDK Android为 4.9.5.8 版，iOS为 2.22.0 版；佳投广告SDK Android为 1.9.8 版；美数广告SDK Android为 2.5.16.7 版， iOS为 2.7.25.0 版；支持双11预算 [文档](https://doc.dcloud.net.cn/uni-app-x/api/create-rewarded-video-ad.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33737>
* Android平台 修复 app.uvue 使用微信开放标签 `<wx-open-launch-app>` 无法冷启动打开应用 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=31607)
* Android平台 修复 组件 page-container 面板偶尔不弹出 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=31687)
* Android平台 修复 API uni.getSystemSetting 高版本设备蓝牙开关状态不正确 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34451)
* Android平台 修复 API 分享 uni.share 报 4000511 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34097)
* 【重要】App平台 蒸汽模式 调整 字节码编译规则版本由 1 升级为 2，HBuilderX 5.36 生成的 wgt 无法安装到旧版基座 [文档](https://doc.dcloud.net.cn/uni-app-x/app-vapor.html#compiler-rule-version)
* App平台 蒸汽模式 新增 vue 支持在 CSS 中使用 v-bind() [文档](https://doc.dcloud.net.cn/uni-app-x/vue/#css-v-bind) <https://issues.dcloud.net.cn/pages/issues/detail?id=30801>
* App平台 蒸汽模式 新增 组件 input 支持 caret-color 自定义光标颜色 [文档](https://doc.dcloud.net.cn/uni-app-x/component/input.html#tips) <https://issues.dcloud.net.cn/pages/issues/detail?id=34326>
* App平台 蒸汽模式 新增 组件 picker-view 支持 indicatorClass 属性 [文档](https://doc.dcloud.net.cn/uni-app-x/component/picker-view.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=34026>
* App平台 蒸汽模式 新增 API ScrollViewContext 增强滚动容器实例 [文档](https://doc.dcloud.net.cn/uni-app-x/api/scrollviewcontext.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33784>
* App平台 蒸汽模式 新增 组件 input v-model 支持 lazy 修饰符 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33697)
* App平台 蒸汽模式 修复 vue 组件定义的 props 属性名与引入的其他自定义组件名称冲突时白屏或闪退 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34052)
* App平台 蒸汽模式 修复 vue v-else-if 分支过多可能发生闪退 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33949)
* App平台 蒸汽模式 修复 组件 全局事件 部分组件上prevent事件修饰符不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34109)
* App平台 蒸汽模式 修复 组件 list-view 部分情况下list-view销毁时崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33807)
* App平台 蒸汽模式 修复 5.26版本引发的 组件 list-view 使用 initial-scroll-bottom 时如果item尺寸偏小向头部滚动过程中会发生跳动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34062)
* App平台 蒸汽模式 修复 组件 nested-scroll-body JS侧element构造异常、tagName错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33836)
* App平台 蒸汽模式 修复 5.02版本引发的 组件 input placeholder-class font-size 优先级低于组件样式问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34404)
* App平台 蒸汽模式 修复 组件 label 和表单组件非嵌套结构不能联动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34101)
* App平台 蒸汽模式 修复 组件 picker-view 动态高度后选项偏移 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34595)
* App平台 蒸汽模式 修复 API uni.openDialogPage 设置 animationType 时打开后快速关闭，再次调用 uni.openDialogPage 报 `page path locked` 错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33473)
* App平台 蒸汽模式 修复 CSS page 选择器中无单位 0 的 CSS 属性值编译失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34654)
* App平台 蒸汽模式 修复 CSS flex vertical 布局中 flex:1 的子元素在动态切换 class 后未正确撑开，导致 line 显示不全 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32649)
* App平台 蒸汽模式 修复 CSS animation animation-name 包含大写字母时动画失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34037)
* App平台 蒸汽模式 修复 动态字节码资源加载或解析异常导致 App 原生崩溃闪退 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33644)
* Android平台 蒸汽模式、iOS平台 蒸汽模式 新增 API 支持 蓝牙-通用、蓝牙-低功耗中心设备 [文档](https://doc.dcloud.net.cn/uni-app-x/api/bluetooth-le-central.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=31849>
* Android平台 蒸汽模式、iOS平台 蒸汽模式 新增 运行调试 真机运行时检测提示应用资源编译规则版本号与手机端SDK版本不匹配可能导致应用异常 [文档](https://developers.weixin.qq.com/miniprogram/dev/framework/) <https://issues.dcloud.net.cn/pages/issues/detail?id=33504>
* Android平台 蒸汽模式 新增 组件 list-view 支持 android-refresher-color 属性设置下拉刷新雪花前景颜色 [文档](https://doc.dcloud.net.cn/uni-app-x/component/list-view.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33738>
* Android平台 蒸汽模式 新增 组件 waterflow 支持 android-refresher-color 属性设置下拉刷新雪花前景颜色 [文档](https://doc.dcloud.net.cn/uni-app-x/component/waterflow.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33739>
* Android平台 蒸汽模式 新增 支持配置包含 icu 功能的 v8 JS引擎 [文档](https://doc.dcloud.net.cn/uni-app-x/collocation/manifest-android.html#js%E5%BC%95%E6%93%8E) <https://issues.dcloud.net.cn/pages/issues/detail?id=33466>
* Android平台 蒸汽模式 修复 组件 scroll-view 在 position 为 fixed 的容器中开启 refresher-enabled 后无法滚动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33867)
* Android平台 蒸汽模式 修复 组件 page-container 两个嵌套的Key相同时渲染异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33194)
* Android平台 蒸汽模式 修复 组件 list-view 部分组件在list-view内使用引发告警 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33698)
* Android平台 蒸汽模式 修复 组件 flow-item 部分情况下图片显示不全 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33464)
* Android平台 蒸汽模式 修复 组件 text font-size 单位为 rpx 时应用窗口宽度变化导致文本可能显示不全 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33422)
* Android平台 蒸汽模式 修复 组件 text 在 scroll-view 组件中拍平时文本显示不全 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34289)
* Android平台 蒸汽模式 修复 组件 input v-for 情况下获取焦点弹出软键盘无法上推页面 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33684)
* Android平台 蒸汽模式 修复 组件 input 获取焦点弹出软键盘时上推页面无动画效果 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34229)
* Android平台 蒸汽模式 修复 组件 input 快速重建时部分 input 不显示及原生实例访问异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34425)
* Android平台 蒸汽模式 修复 组件 textarea 同时设置 auto-height 与 max-height 时内容高度大于 max-height 无法滚动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33963)
* Android平台 蒸汽模式 修复 组件 textarea 设置auto-height时，在 scroll-view 组件中无法滚动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34417)
* Android平台 蒸汽模式 修复 组件 image 显示超长图片模糊失真 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33365)
* Android平台 蒸汽模式 修复 组件 canvas 多个页面同时存在2个或以上 canvas 组件会出现异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33320)
* Android平台 蒸汽模式 修复 组件 canvas 反复进入退出页面引起崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33941)
* Android平台 蒸汽模式 修复 组件 web-view 网页中 `<input type="file">` 文件选择不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34533)
* Android平台 蒸汽模式 修复 API 启动 应用退出再次快速启动可能出现白屏 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34391)
* Android平台 蒸汽模式 修复 API uni.chooseImage 媒体选择数量控制失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34032)
* Android平台 蒸汽模式 修复 CSS visibility 同层级存在拍平元素时其他子元素设置 visibility 可能失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33902)
* Android平台 蒸汽模式 修复 手势导航线隐藏后 TabBar 底部仍存在多余占位 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34350)
* Android平台 蒸汽模式 修复 运行调试 开启调试可能引起应用崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33991)
* iOS平台 修复 组件 video poster 使用网络图时偶发视频开始播放后仍然显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34040)
* iOS平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 API uni.openDialogPage 导致横屏页面变成竖屏 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33777)
* iOS平台 蒸汽模式 修复 uvue 页面 script 中无法使用 btoa 、atob方法 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34421)
* iOS平台 蒸汽模式 修复 组件 view 元素在底部安全区范围内无法触发 touch 事件 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34134)
* iOS平台 蒸汽模式 修复 组件 scroll-view 设置 refresher-max-drag-distance 属性无效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33595)
* iOS平台 蒸汽模式 修复 组件 text 文本显示可能偏上 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33866)
* iOS平台 蒸汽模式 修复 组件 text 动态修改 max-lines 时文本可能会出现跳动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33937)
* iOS平台 蒸汽模式 修复 组件 text flatten 后 getBoundingClientRect 获取不到值 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33946)
* iOS平台 蒸汽模式 修复 5.26版本引发的 组件 input iOS 26以下的版本 input 动态更新内容可能导致居中对齐失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34431)
* iOS平台 蒸汽模式 修复 组件 textarea 长按选择菜单后无法拖动调整选择区域 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34400)
* iOS平台 蒸汽模式 修复 API toast 点击提示框导致页面安全区失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33856&ask_id=221910)
* iOS平台 蒸汽模式 修复 DOM API UniTextElement attributes 未返回 user-select 属性值 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33470)
* 鸿蒙平台 蒸汽模式 新增 组件 input 重构优化组件性能 [文档](https://doc.dcloud.net.cn/uni-app-x/component/input.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33636>
* 鸿蒙平台 蒸汽模式 新增 CSS visibility 拍平元素支持设置 visibility 属性 [文档](https://doc.dcloud.net.cn/uni-app-x/css/visibility.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33951>
* 鸿蒙平台 蒸汽模式 新增 DOM API UniElement 基类支持 getHarmonyFrameNode、getHarmonyBuilderNode、getHarmonyComponentContent 方法 [文档](https://doc.dcloud.net.cn/uni-app-x/api/dom/unielement.html#unielement) <https://issues.dcloud.net.cn/pages/issues/detail?id=33848>
* 鸿蒙平台 蒸汽模式 修复 组件 text 应用的窗口宽度变化导致文字显示不全 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34420)
* 鸿蒙平台 蒸汽模式 修复 组件 text 拍平时通过 v-if 切换可能导致无法正常显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34607)
* 鸿蒙平台 蒸汽模式 修复 组件 input 使用密码箱自动填入的账号密码无法获取 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33586)
* 鸿蒙平台 蒸汽模式 修复 API uni.createCanvasContextAsync script 节点或 onLoad 生命周期下不支持调用的问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34603)
* 鸿蒙平台 蒸汽模式 修复 CSS animation duration 时间很长的帧动画进度不平滑 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33954)
* 微信小程序平台 新增 API uni.exit 支持退出当前小程序 [文档](https://doc.dcloud.net.cn/uni-app-x/api/exit.html#exit) <https://issues.dcloud.net.cn/pages/issues/detail?id=33474>
* 微信小程序平台 新增 UniApp API 支持 restart 重启小程序 [文档](https://doc.dcloud.net.cn/uni-app-x/api/get-app.html#restart) <https://issues.dcloud.net.cn/pages/issues/detail?id=33390>
* 微信小程序平台 修复 vue nextTick触发时机过早导致模板引用等功能异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34416)
* 微信小程序平台 修复 CSS env环境变量 --uni-safe-area-inset-bottom计算错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34402)
* 支付宝小程序平台 新增 API uni.onHostThemeChange 适配支持 [文档](https://doc.dcloud.net.cn/uni-app-x/api/theme-change.html#onhostthemechange) <https://issues.dcloud.net.cn/pages/issues/detail?id=34262>
* 支付宝小程序平台 新增 DOM API UniElement element 支持 scrollTo API [文档](https://doc.dcloud.net.cn/uni-app-x/api/dom/unielement.html#scrollto) <https://issues.dcloud.net.cn/pages/issues/detail?id=33525>
* 支付宝小程序平台 修复 CSS class 钉钉小程序动态 class 不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34015)
* uni-ui x 新增 uni-backarrow-circle 圆形返回按钮 [详情](https://ext.dcloud.net.cn/plugin?name=uni-backarrow-circle)
* uni-ui x 新增 uni-data-checkbox 枚举类平铺型选择组件 [详情](https://ext.dcloud.net.cn/plugin?name=uni-data-checkbox-x)
* uni-ui x 新增 uni-data-picker 级联选择器 [详情](https://ext.dcloud.net.cn/plugin?name=uni-data-picker-x)
* uni-ui x 新增 uni-data-vertical-marquee 上下滚动文字组件 [详情](https://ext.dcloud.net.cn/plugin?name=uni-data-v-marquee)
* uni-ui x 新增 uni-forms 增强表单组件 [详情](https://ext.dcloud.net.cn/plugin?name=uni-forms-x)
* uni-ui x 新增 uni-easyinput 增强输入框 [详情](https://ext.dcloud.net.cn/plugin?name=uni-easyinput-x)
* uni-ui x 新增 uni-expandable-text 可折叠文本 [详情](https://ext.dcloud.net.cn/plugin?name=uni-expandable-text)
* uni-ui x 新增 uni-sidebar 侧边滚动导航 [详情](https://ext.dcloud.net.cn/plugin?name=uni-sidebar)
### uts插件
* 鸿蒙平台 修复 插件仅被worker引用时编译报错 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33901)
### uniCloud插件
* uni-app x Web平台 小程序平台 新增 datacom 支持组合式API [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34418)

## 5.33.2026102115-alpha
### HBuilder V
* 修复 语言服务 不支持条件编译置灰 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33994)
* 新增 支持运行时devtools工具 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33961)
* 修复 鸿蒙运行时日志错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33960)
* macOS平台、Windows平台 修复 手动下载新安装包，覆盖安装旧的程序后，报编译器版本不匹配 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33933)
### uni-app x
* Web平台 修复 5.31版本引发的 API uni.request 在uts文件内调用参数 enableChunked 不为 true 时没有返回 UTSJSONObject 类型数据 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33862)
* Android平台 蒸汽模式 修复 运行调试 云端打包运行可能报`cannot locate symbol _ZNSt6__ndk127__from_chars_floating_pointIfEENS`异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33821)
* 鸿蒙平台 修复 5.25版本引发的 API uni.setNavigationBarColor 在原生 SDK 中调用状态栏不变化 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33986)
* 小程序平台 修复 编译器 v-if else多根节点实际渲染为单根节点时未透传部分属性及样式 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33948)
* 小程序平台 修复 CSS page选择器设置padding时效果不符合预期 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33939)

## 5.32.2026101609-alpha
### HBuilder V
* 修复 uvue、uts文件无法显示代码折叠 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33419)
* 修复 uvue、uts文件没有默认的格式化功能 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33696)
* 修复 在字符串中提示不该出现的代码块 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33811)
* 修复 uvue带$的代码提示, 补全内容不对 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33812)
* macOS平台、Windows平台 新增 git支持自动生成commit message [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33423)
### uni-app x
* Web平台 小程序平台 App平台 蒸汽模式 新增 API uniCloud 支持组合式定义datacom [文档](https://doc.dcloud.net.cn/uni-app-x/api/unicloud/) <https://issues.dcloud.net.cn/pages/issues/detail?id=33522>
* Web平台 新增 API toast 允许设置是否与页面绑定 [文档](https://doc.dcloud.net.cn/uni-app-x/api/toast.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33641>
* Web平台 修复 5.31版本引发的 API setTabBar darkmode 模式时调用无效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33706)
* Android平台 新增 组件 ad-drama 短剧组件 [文档](https://doc.dcloud.net.cn/uni-app-x/api/create-drama-ad.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32816>
* Android平台 修复 组件 camera 部分情况可能引起内存泄漏 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=22660)
* App平台 蒸汽模式 新增 API uni.convert2AbsFullPath 将相对路径转换为平台的绝对路径地址 [文档](https://doc.dcloud.net.cn/uni-app-x/api/convert2-abs-full-path.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33471>
* App平台 蒸汽模式 修复 组件 waterflow 超高flow-item部分情况不显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33511)
* App平台 蒸汽模式 修复 组件 rich-text native mode时richtext组件选中文字时点击页面其他部分无法取消选中 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33573)
* App平台 蒸汽模式 修复 CSS animation 使用 calc() 设置的长度值无动画效果 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33455)
* App平台 蒸汽模式 修复 DOM API UniElement animate 方法在同一元素创建多个动画无法并行运行，创建新动画会中断正在执行的其他动画 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33577)
* Android平台 蒸汽模式、iOS平台 蒸汽模式 修复 API uni.installWgt 安装合法 wgt 报 103610 错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33639)
* Android平台 蒸汽模式、iOS平台 蒸汽模式 修复 API uni.installWgt 可能出现wgt资源与手机端SDK不兼容导致应用无法启动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33646)
* Android平台 蒸汽模式 修复 API uni.getFileSystemManager fstat、stat回调内的Stat实例无法调用isFile、isDirectory方法 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33568)
* iOS平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 组件 rich-text native模式 显示不完整 切割内容导致文字无故换行 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33655&ask_id=221751)
* iOS平台 蒸汽模式 修复 CSS animation 取消动画未恢复原有样式 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33391)
* iOS平台 蒸汽模式 修复 手势返回页面遮罩效果无效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33597)
* 修复 编译器 Harmony Vapor bytecode 发行中 es2abc 拒绝合法模板字符串插值表达式 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33278)
* 鸿蒙平台 修复 API uni.exit 回调不触发 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33510)
* 鸿蒙平台 修复 5.31版本引发的 API themeChange 首次启动时未显式设置导致 AbilityContext colorMode 不符合预期 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33663)
* 鸿蒙平台 修复 API uni.request 跨域重定向时不会携带目标url对应的cookie [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33604)
* 鸿蒙平台 蒸汽模式 修复 pages.json 开启 glassEffect 后 TabBar 切换逻辑与系统不一致 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33693)
* 鸿蒙平台 蒸汽模式 修复 组件 image 显示 SVG 图片在 mode=widthFix/heightFix 时放大显示模糊 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33688)
* 鸿蒙平台 蒸汽模式 修复 API uni.getBoundingClientRectAsync 错把祖先元素的transform当成元素自身导致结果错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33463)
* 鸿蒙平台 蒸汽模式 修复 5.31版本引发的 API uni.getSystemInfoSync 鸿蒙获取主题颜色错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33550)
* 鸿蒙平台 蒸汽模式 修复 DOM API UniElement 动画取消后重播，再次取消不还原样式，且重播过程没有生命周期 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33518)
* 鸿蒙平台 蒸汽模式 修复 DOM API UniElement fullscreenerror 事件没有触发 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33783)
* 鸿蒙平台 蒸汽模式 修复 运行调试 过早时机获取根节点元素时导致崩溃问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33418)
* uni-ui x 新增 uni-icons 适配蒸汽模式 [详情](https://doc.dcloud.net.cn/uni-app-x/component/uni-ui-x/uni-icons.html)
### uniCloud插件
* 修复 uni-app x 5.31版本引发的 uniIdRouter无法自动跳转登录页面 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33643)
* 修复 5.26版本引发的 升级 uniCloud 插件后一直提示修复，并且无法修复成功 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33066)
* 修复 本地调试不支持Headers、Request等Nodejs 18+的全局对象 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33593)
### App插件(含5+App和uni-app的App端)
* 更新 uni-AD 腾讯优量汇SDK Android为 4.710.1580 版，iOS为 4.16.11 版；快手广告 SDK Android为 5.9.10.1 版，iOS为 5.3.20.1 版；穿山甲&GroMore SDK Android为 7.8.1.4 版；Sigmob广告联盟SDK Android为 4.25.86 版，iOS为 5.2.0 版；百度百青藤广告SDK iOS为 10.061 版；章鱼广告SDK Android为 2.6.10.10 版，iOS为 2.6.10.7 版；泛连广告SDK Android 为 29012 版；华夏乐游SDK Android为 4.9.5.8 版，iOS为 2.22.0 版；佳投广告SDK Android为 1.9.8 版；美数广告SDK Android为 2.5.16.7 版， iOS为 2.7.25.0 版；支持双11预算

## 5.31.2026100911-alpha
### HBuilder V
* 修复 HBuilderV iOS 平台运行包含 uts 插件项目热更新无法签名 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33567)
* 修复 HBuilderV 制作 wgt 包功能生成的 wgt 不是 zstd 格式的 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33458)

## 5.31.2026093020-alpha
### HBuilder V
* 新增 HBuilder V 基于 vscode 内核二开的新一代IDE，更好的支持uni-app x蒸汽跨端开发 [文档](https://doc.dcloud.net.cn/hbuilderv/)
### uni-app x
* 【重要】Android平台 蒸汽模式、iOS平台 蒸汽模式 新增 应用资源wgt热更新 [文档](https://doc.dcloud.net.cn/uni-app-x/api/install-wgt.html#tips)
* 【重要】Web平台、App平台 蒸汽模式、小程序平台 新增 uvue script 支持 lang="ts" 和 lang="js" 并**默认为ts**。独立文件也分离处理。ts/js下不再支持uts专用对象 [文档](https://doc.dcloud.net.cn/uni-app-x/vue/#lang) <https://issues.dcloud.net.cn/pages/issues/detail?id=31884>
* 新增 支付宝小程序 [文档](https://doc.dcloud.net.cn/uni-app-x/mp/) <https://issues.dcloud.net.cn/pages/issues/detail?id=33346>
* Web平台、App平台 蒸汽模式、小程序平台 新增 uasm插件。类似 wasm。同时在 App平台支持 Node API [文档](http://doc.dcloud.net.cn/uni-app-x/plugin/uasm-plugin.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=17204>
* 修复 编译器 部分api类型信息缺失 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32544)
* Web平台 修复 组件 list-view 部分情况下滚动位置跳动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33041)
* Web平台 修复 API dialogPage 键盘 Esc 无法关闭内置 API 打开的 dialogPage [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33176)
* Web平台 修复 API uni.stopPullDownRefresh dialogPage 关闭后 uni.stopPullDownRefresh 无效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32798)
* Web平台 修复 CSS page选择器使用css变量设置背景色时背景色只能显示一屏高 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32995)
* App平台 新增 API toast 允许设置是否与页面绑定 [文档](https://doc.dcloud.net.cn/uni-app-x/api/toast.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32914>
* App平台 新增 API uni.getFileSystemManager 支持 unzipSync 同步解压zip文件 [文档](https://doc.dcloud.net.cn/uni-app-x/api/get-file-system-manager.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32516>
* App平台 新增 API uni.getFileSystemManager getFileInfo 支持计算 sha256 摘要 [文档](https://doc.dcloud.net.cn/uni-app-x/api/get-file-system-manager.html#getfileinfo) <https://issues.dcloud.net.cn/pages/issues/detail?id=32932>
* App平台 新增 UniPage API TabBar 页面支持 onTabItemTap 生命周期 [文档](https://doc.dcloud.net.cn/uni-app-x/page.html#ontabitemtap) <https://issues.dcloud.net.cn/pages/issues/detail?id=32343>
* App平台 修复 pages.json TabBar 未配置 selectedColor 时显示有误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33166)
* App平台 修复 API uni.navigateBack 自定义基座且未使用 uni.hideLoading 时调用 uni.navigateBack 报错 uni-showLoading not found [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=31939)
* Android平台、iOS平台 修复 API uni.onPushMessage 回调首次执行后被释放 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32385)
* Android平台 升级 组件 map 更新腾讯地图 sdk 为 6.18.0 版，适配支持 16KB 内存页面大小 [文档](https://doc.dcloud.net.cn/uni-app-x/component/map.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32831>
* Android平台 升级 API push 更新个推 SDK 为 3.3.15 版，适配支持 16KB 内存页面大小 [文档](https://doc.dcloud.net.cn/uni-app-x/api/uni-push.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33091>
* Android平台 修复 组件 video 部分折叠屏设备上首帧闪烁 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32583)
* Android平台 修复 API uni.getFileSystemManager unzip 解压部分zip文件可能失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33128)
* Android平台 修复 API uni.startFacialRecognitionVerify 更新阿里云金融级实人认证SDK为 2.3.52 版，适配支持 16KB 内存页面大小 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33055)
* Android平台 修复 DOM API UniElement 分屏模式下调用 requestFullscreen 显示异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32709)
* App平台 蒸汽模式 新增 pages.json 支持配置 backgroundTextStyle 属性 [文档](https://doc.dcloud.net.cn/uni-app-x/collocation/pagesjson.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32612>
* App平台 蒸汽模式 新增 组件 text 支持 CSS 样式 word-break [文档](https://doc.dcloud.net.cn/uni-app-x/css/word-break.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32705>
* App平台 蒸汽模式 新增 CSS animation 及 @keyframes 关键帧动画 [文档](https://doc.dcloud.net.cn/uni-app-x/css/animation.html#animation) <https://issues.dcloud.net.cn/pages/issues/detail?id=31169>
* App平台 蒸汽模式 新增 CSS calc 支持数学计算样式 [文档](https://doc.dcloud.net.cn/uni-app-x/css/common/function.html#calc) <https://issues.dcloud.net.cn/pages/issues/detail?id=32256>
* App平台 蒸汽模式 新增 DOM API UniElement 支持 attributes 返回当前元素上所有属性元素的集合 [文档](https://doc.dcloud.net.cn/uni-app-x/api/dom/unielement.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32488>
* 修复 App平台 编译器 动态组件配合 v-for 运行报错 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33138)
* App平台 蒸汽模式 修复 vue 组合使用v-for v-if时部分情况编译报错 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33263)
* App平台 蒸汽模式 修复 vue Teleport 包含 slot 时的字节码编译错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32570)
* App平台 蒸汽模式 修复 vue 组件插槽中空文本节点被丢弃的问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32633)
* App平台 蒸汽模式 修复 5.26版本引发的 组件 list-view 滚动锚定、初始滚动到底部功能触发滚动时概率出现闪烁 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33120)
* App平台 蒸汽模式 修复 组件 list-view 部分情况下list-item尺寸变化引发重排导致界面空白 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33123)
* App平台 蒸汽模式 修复 组件 rich-text native模式 nodes 使用节点列表数据类型时 text 中存在特殊字符会无法显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33106)
* App平台 蒸汽模式 修复 组件 rich-text native模式 list-view 内 rich-text 折叠展开后内容不显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33286)
* App平台 蒸汽模式 修复 CSS page标签选择器背景色生效时机 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32858)
* App平台 蒸汽模式 修复 CSS var自定义变量 组件中使用 useComputedStyle 后动态更新 class 中的 var 样式不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32577)
* Android平台 蒸汽模式、iOS平台 蒸汽模式 新增 API uni.installWgt 支持应用资源热更新 [文档](https://doc.dcloud.net.cn/uni-app-x/api/install-wgt.html#tips) <https://issues.dcloud.net.cn/pages/issues/detail?id=32098>
* Android平台 蒸汽模式、iOS平台 蒸汽模式 新增 UniApp API 支持 restart 重启应用 [文档](https://doc.dcloud.net.cn/uni-app-x/api/get-app.html#restart) <https://issues.dcloud.net.cn/pages/issues/detail?id=31806>
* Android平台 蒸汽模式、鸿蒙平台 修复 API uni.setTabBarStyle setTabBarStyle 未传文字颜色时重置 TabBar 文字颜色 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32448)
* Android平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 组件 input dialogPage 中输入框聚焦页面上推后，键盘收起页面位置未恢复 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33205)
* Android平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 API themeChange 切换主题与动态组件冲突导致闪退 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32559)
* Android平台 蒸汽模式 修复 manifest.json 安卓端蒸汽模式设置横屏跳转页面问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32329)
* Android平台 蒸汽模式 修复 组件 scroll-view 设置 refresher-enabled 为 true 开启下拉刷新后 v-if 切换节点出现旧视图残留叠加 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33208)
* Android平台 蒸汽模式 修复 组件 list-view 打开页面获取数据后偶现整个列表变空白 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32994)
* Android平台 蒸汽模式 修复 组件 rich-text native模式 大屏幕设备可能文字渲染毛刺 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32452)
* Android平台 蒸汽模式 修复 组件 rich-text native模式 显示不完整 切割内容导致文字无故换行 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33376&ask_id=221751)
* Android平台 蒸汽模式 修复 组件 native-view 特定情况下 init 事件可能不触发 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32523)
* Android平台 蒸汽模式 修复 组件 input onLoad 发起 request 请求后赋值偶现不显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32325)
* Android平台 蒸汽模式 修复 组件 image svg 格式图片设置 fade-show 为 true 无效果 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32929)
* Android平台 蒸汽模式 修复 组件 canvas v-if 切换后再访问原 CanvasContext 引发异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32767)
* Android平台 蒸汽模式 修复 API uni.showLoading 页面销毁的过程中loading偶现异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33086)
* Android平台 蒸汽模式 修复 API uni.hideLoading 配置动画类型后无法关闭加载框 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33188)
* Android平台 蒸汽模式 修复 API uni.getWindowInfo 分屏模式下获取到的安全区域信息不正确 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32665)
* Android平台 蒸汽模式 修复 API uni.onPushMessage requestPermission 参数默认值错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32668)
* Android平台 蒸汽模式 修复 CSS z-index 偶发不生效导致元素被遮挡 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32983)
* Android平台 蒸汽模式 修复 CSS box-shadow 渲染区域拦截点击事件导致低 z-index 元素无法响应点击 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32642)
* Android平台 蒸汽模式 修复 CSS var自定义变量 退出应用后重新进入 --status-bar-height 可能失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=31801)
* Android平台 蒸汽模式 修复 DOM API UniElement 使用 rpx 样式时页面尺寸变化可能引发闪退 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33288)
* Android平台 蒸汽模式 修复 运行调试 app后台状态下热更新崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32896)
* App平台 VDOM模式 修复 CSS var自定义变量 padding 使用 var 情况下简写不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32648)
* iOS平台 新增 API uni.getDeviceInfo deviceModel 适配支持 iPhone 18/Duo 等设备 [文档](https://doc.dcloud.net.cn/uni-app-x/api/get-device-info.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33210>
* iOS平台 修复 组件 web-view 无法隐藏网页加载进度条 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32933)
* iOS平台 修复 运行调试 升级 XCode27 后 `uts插件` 编译失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33161)
* iOS平台 修复 屏幕镜像显示异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32928)
* iOS平台 蒸汽模式、鸿蒙平台 蒸汽模式 新增 pages.json TabBar 支持启用沉浸光感效果 [文档](https://doc.dcloud.net.cn/uni-app-x/collocation/pagesjson.html#pages-tabbar) <https://issues.dcloud.net.cn/pages/issues/detail?id=32935>
* iOS平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 CSS border 动态设置某些border样式无效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32706)
* iOS平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 CSS transition 特别长的 transition-duration 会导致动画进度跳跃不平滑 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32594)
* iOS平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 CSS env环境变量 非透明状态TabBar显示状态时安全区底部CSS变量有误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33027)
* iOS平台 蒸汽模式 新增 pages.json 补齐 tabbar 支持 iconfont、fontSize、iconWidth、backgroundimage、borderColor 和 spacing 配置 [文档](https://doc.dcloud.net.cn/uni-app-x/collocation/pagesjson.html#pages-tabbar) <https://issues.dcloud.net.cn/pages/issues/detail?id=32425>
* iOS平台 蒸汽模式 修复 组件 glass-effect-view 触发点击事件时应用崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33222&ask_id=221636)
* iOS平台 蒸汽模式 修复 组件 text 属性 max-lines 值为 1 时文本可能显示异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32783)
* iOS平台 蒸汽模式 修复 组件 text 嵌套不同字号时，设置 line-height 导致部分文本被裁剪 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32923)
* iOS平台 蒸汽模式 修复 组件 text 设置渐变色背景时文本不显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33383)
* iOS平台 蒸汽模式 修复 API uni.closeDialogPage 当设置 animationType 时关闭动画可能会异常跳动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33285)
* iOS平台 蒸汽模式 修复 API uni.setNavigationBarColor 当 navigationStyle: custom 时设置 frontColor 无效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32410)
* iOS平台 蒸汽模式 修复 API uni.setAppTheme 切换主题后页面回弹区域背景色不刷新 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32580)
* iOS平台 蒸汽模式 修复 API uni.setAppTheme 设置和系统不一致的主题时在 iOS27 设备原生液体玻璃 tabbar 显示异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33287)
* iOS平台 蒸汽模式 修复 API uni.previewImage 预览图片偶发闪退 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32949)
* iOS平台 VDOM模式 修复 API uni.onPushMessage ios点击离线推送消息获取不到当前消息内容 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=31443)
* 鸿蒙平台 修复 API uni.setAppTheme 未同时设置鸿蒙 UIAbility 的 colorMode  [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33363)
* 鸿蒙平台 修复 manifest.json 配置 defaultAppTheme 不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32973)
* 鸿蒙平台 修复 API 媒体操作中的文件资源释放问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33001)
* 鸿蒙平台 修复 API uni.setTabBarStyle TabBar 设置 border 样式不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32461)
* 鸿蒙平台 修复 API uni.compressVideo 规范临时视频文件存放目录 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33039)
* 鸿蒙平台 修复 API uni.chooseFile 返回路径保存、预览失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32961)
* 鸿蒙平台 修复 API uni.createInnerAudioContext 播放本地资源时存在内存泄露 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33181)
* 鸿蒙平台 修复 API uni.getBackgroundAudioManager 播放本地资源未释放和重复播放问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33185)
* 鸿蒙平台 修复 API uni.getFileSystemManager 文件资源释放问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33000)
* 鸿蒙平台 修复 5.26版本引发的 API uni.onPushMessage 运行模式无法正常使用push、一键登录模块 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33070)
* 鸿蒙平台 修复 API uni.createWorker worker内调用项目下的uni_module插件编译报错 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33251)
* 鸿蒙平台 蒸汽模式 优化 组件 video 创建速度 [文档](https://doc.dcloud.net.cn/uni-app-x/component/video.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32919>
* 鸿蒙平台 蒸汽模式 优化 API uni.onPushMessage 申请系统通知权限逻辑，不主动申请系统权限 [文档](https://doc.dcloud.net.cn/uni-app-x/api/uni-push.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=32731>
* 鸿蒙平台 蒸汽模式 新增 DOM API UniNativeView 支持 bindHarmonyFrameNode、getHarmonyFrameNode [文档](https://doc.dcloud.net.cn/uni-app-x/api/dom/uninativeviewelement.htm) <https://issues.dcloud.net.cn/pages/issues/detail?id=32859>
* 鸿蒙平台 蒸汽模式 新增 发行 离线SDK增加UniApp实例控制接口 [文档](https://doc.dcloud.net.cn/uni-app-x/native/use/harmonyapi.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=31927>
* 修复 编译器 部分场景编译产物循环引用导致应用白屏 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32546)
* 修复 编译器 全局 document 注入导致部分 JS 库出现兼容问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32718)
* 鸿蒙平台 蒸汽模式 修复 组件 scroll-view 某些场景下 下拉刷新 refresher-background 设置无效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33046)
* 鸿蒙平台 蒸汽模式 修复 组件 rich-text 设置 translateY 后可能内容显示不完整 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32963)
* 鸿蒙平台 蒸汽模式 修复 5.25版本引发的 组件 input 聚焦后键盘弹出上推页面，失焦后页面位置未恢复 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33216)
* 鸿蒙平台 蒸汽模式 修复 组件 textarea 焦点状态某些场景异常问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32742)
* 鸿蒙平台 蒸汽模式 修复 组件 image 设置 src 为无效路径可能导致应用崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33220)
* 鸿蒙平台 蒸汽模式 修复 API uni.openDialogPage animationType 设置页面动画无效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32207)
* 鸿蒙平台 蒸汽模式 修复 API uni.createWorker worker内调用部分uni api报错 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33224)
* 鸿蒙平台 蒸汽模式 修复 CSS animation 取消动画之后偶现组件样式没有复位 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32753)
* 鸿蒙平台 蒸汽模式 修复 DOM API UniElement animate 在 cancel 时偶现组件样式没有复位 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32754)
* 微信小程序平台、支付宝小程序平台 修复 vue once修饰符不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33097)
* 微信小程序平台 修复 vue 微信小程序端组件根节点使用 v-bind="$attrs" 后 @click 事件无法触发 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32574)
* 微信小程序平台 修复 getAppBaseInfo 返回值 packageName 错误拼写为 packagename 的问题 [详情](https://ask.dcloud.net.cn/question/221691)
* hello uni-app x 重构为标准ts，提升编译速度 [详情](https://gitcode.com/dcloud/hello-uni-app-x/tree/alpha)
### uni-app
* iOS平台 适配 UIScene 生命周期 [详情](https://ask.dcloud.net.cn/question/220695)
* 微信小程序平台 修复 WXS 表达式中嵌套模板变量无法正确编译的问题 [详情](https://github.com/dcloudio/uni-app/pull/6078)
* 微信小程序平台 修复 vue2 项目独立分包的 pages 为空数组时被过滤的问题 [详情](https://github.com/dcloudio/uni-app/pull/6022)
* 支付宝小程序平台 新增 支持暗黑模式 [文档](https://uniapp.dcloud.net.cn/tutorial/darkmode.html#darkmode)
### uts插件
* Android平台 蒸汽模式 修复 5.25版本引发的 插件导出的方法接收非 double 类型数字时调用报错 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=32998)
* Android平台 蒸汽模式 修复 convert2AbsFullPath不支持SD卡路径文件 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33361)
* 鸿蒙平台 修复 export from ets/js的用法编译报错 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33182)
### App插件(含5+App和uni-app的App端)
* Android平台 更新 uni实人认证使用的阿里云金融级实人认证SDK为 2.3.52 版，适配支持 16KB 内存页面大小
* Android平台 更新 UniPush 使用的个推 SDK 为 3.3.15 版，适配支持 16KB 内存页面大小
* Android平台 更新 地图/定位模块 高德地图 SDK 为 11.2.100 版，高德定位 SDK 为 11.2.100 版
