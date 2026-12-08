# HBuilder V release 版更新日志
======================================
## 5.38.2026113003
### HBuilder V
* 新增 HBuilder V 基于 vscode 内核二开的新一代IDE，更好的支持uni-app x蒸汽跨端开发 [文档](https://doc.dcloud.net.cn/hbuilderv/)
### uni-app x
* 修复 编译器 Windows 下开发运行时，部分场景中目录被占用导致重命名等操作失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34424)
* 修复 编译器 调整 CSS 样式隔离策略和externalClass externalClasses 声明的 prop 属性值返回字符串数组，导致部分情况下样式失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34137)
* 修复 编译器 Android平台 蒸汽模式、iOS平台 方法返回interface类型别名时无法调用返回值的实例方法 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33638)
* 修复 编译器 Android平台 蒸汽模式、iOS平台 插件回调类型使用类型别名时无法正常回调 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34132)
* Web平台、App平台 蒸汽模式 新增 组件 input 适配暗黑模式 [文档](https://doc.dcloud.net.cn/uni-app-x/component/input.html#tips) <https://issues.dcloud.net.cn/pages/issues/detail?id=34191>
* Web平台、App平台 蒸汽模式 修复 5.31版本引发的 API uni.chooseLocation poi列表不显示的问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34954)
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
* Android平台 蒸汽模式 新增 API uni.installWgt 支持 armeabi-v7a [文档](https://doc.dcloud.net.cn/uni-app-x/api/install-wgt.html#installwgt)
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
* Android平台 蒸汽模式、iOS平台 蒸汽模式 修复 组件 ad 在 list-view 复用时可能出现广告显示错乱 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34446)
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
* Android平台 蒸汽模式 修复 组件 input 软键盘弹出时应用切换到后台，重新回到前台可能导致页面显示不正常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34750)
* Android平台 蒸汽模式 修复 组件 input 从最近任务切换应用到后台，重新切换到前台可能导致软键盘遮挡已聚焦的输入框 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=35134)
* Android平台 蒸汽模式 修复 组件 input 设置较大的 cursor-spacing 后获取焦点弹出软键盘可能导致页面显示不正常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=35186)
* Android平台 蒸汽模式 修复 组件 textarea 设置 auto-height 后输入内容自动增高可能导致被软键盘遮挡 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34821)
* Android平台 蒸汽模式 修复 组件 textarea page-container 内textarea键盘遮挡 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34871)
* Android平台 蒸汽模式 修复 组件 textarea 同时设置 auto-height 与 max-height 时内容高度大于 max-height 无法滚动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33963)
* Android平台 蒸汽模式 修复 组件 textarea 设置auto-height时，在 scroll-view 组件中无法滚动 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34417)
* Android平台 蒸汽模式 修复 组件 image 显示超长图片模糊失真 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33365)
* Android平台 蒸汽模式 修复 组件 canvas 多个页面同时存在2个或以上 canvas 组件会出现异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33320)
* Android平台 蒸汽模式 修复 组件 canvas 反复进入退出页面引起崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33941)
* Android平台 蒸汽模式 修复 组件 web-view 网页中 `<input type="file">` 文件选择不生效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34533)
* Android平台 蒸汽模式 修复 组件 ad 部分素材高度渲染异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34797)
* Android平台 蒸汽模式 修复 API 启动 应用退出再次快速启动可能出现白屏 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34391)
* Android平台 蒸汽模式 修复 API uni.chooseImage 媒体选择数量控制失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34032)
* Android平台 蒸汽模式 修复 CSS visibility 同层级存在拍平元素时其他子元素设置 visibility 可能失效 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33902)
* Android平台 蒸汽模式 修复 手势导航线隐藏后 TabBar 底部仍存在多余占位 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34350)
* Android平台 蒸汽模式 修复 运行调试 开启调试可能引起应用崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33991)
* iOS平台 修复 组件 video poster 使用网络图时偶发视频开始播放后仍然显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34040)
* iOS平台 蒸汽模式、鸿蒙平台 蒸汽模式 修复 组件 text 嵌套时 v-if 切换内层 text 引发异常 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34735)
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
* 鸿蒙平台 修复 UTSHarmony.convert2AbsFullPath 转换相对路径失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33500)
* 鸿蒙平台 修复 API uni.saveImageToPhotosAlbum 保存 uni.env.CACHE_PATH 路径失败 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34232)
* 鸿蒙平台 蒸汽模式 新增 组件 input 重构优化组件性能 [文档](https://doc.dcloud.net.cn/uni-app-x/component/input.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33636>
* 鸿蒙平台 蒸汽模式 新增 CSS visibility 拍平元素支持设置 visibility 属性 [文档](https://doc.dcloud.net.cn/uni-app-x/css/visibility.html) <https://issues.dcloud.net.cn/pages/issues/detail?id=33951>
* 鸿蒙平台 蒸汽模式 新增 DOM API UniElement 基类支持 getHarmonyFrameNode、getHarmonyBuilderNode、getHarmonyComponentContent 方法 [文档](https://doc.dcloud.net.cn/uni-app-x/api/dom/unielement.html#unielement) <https://issues.dcloud.net.cn/pages/issues/detail?id=33848>
* 鸿蒙平台 蒸汽模式 修复 组件 text 应用的窗口宽度变化导致文字显示不全 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34420)
* 鸿蒙平台 蒸汽模式 修复 组件 text 拍平时通过 v-if 切换可能导致无法正常显示 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34607)
* 鸿蒙平台 蒸汽模式 修复 组件 input 使用密码箱自动填入的账号密码无法获取 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=33586)
* 鸿蒙平台 蒸汽模式 修复 API uni.createCanvasContextAsync script 节点或 onLoad 生命周期下不支持调用的问题 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34603)
* 鸿蒙平台 蒸汽模式 修复 API getSystemInfo uniRuntimeVersion、uniRuntimeVersionCode错误 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34915)
* 鸿蒙平台 蒸汽模式 修复 API uni.closeDialogPage 关闭自身时概率崩溃 [详情](https://issues.dcloud.net.cn/pages/issues/detail?id=34729)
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
### App插件(含5+App和uni-app的App端)
* iOS平台 修复 云端打包 Extensions 扩展签名后的 Entitlements 与 ios-extension.json 配置信息不一致的问题 [详情](https://ask.dcloud.net.cn/question/222333)
