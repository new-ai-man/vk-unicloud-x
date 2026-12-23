# 开发细节

从根目录 README 拆出的实现细节，按需查阅。

## 多语言

- `locale/`：唯一的业务词条目录，uni-app x 官方推荐；页面通过 `useI18n()` 读取。
- `i18n.ts`：创建 vue-i18n；切换语言时同步 vue-i18n 和 uvx-ui `setLocale`，并持久化。
- 不要额外调用 `uni.setLocale`：uvx-ui 会监听 `onLocaleChange` 并把组件语言改成 `zh-Hans`，与它的 `zh-cn` 语言包 key 不匹配。
- 首次启动检测：先读本地 `app-locale`；App 端用 `uni.getAppBaseInfo().appLanguage` / `uni.getDeviceInfo().osLanguage`，Web / 小程序才用 `uni.getLocale()`（Android / iOS / HarmonyOS 不支持该 API）。
- uvx-ui 的组件文案走它自己的内置语言包；需要覆盖时在 `main.uts` 安装后调用 `appendLocale`，项目根目录不再需要 `locales/`。

## 站点结构与宽屏

- H5/Web 顶部只保留品牌、语言（简 / 繁 / EN）和明暗（系统 / 浅色 / 深色）切换；文档与组件入口放在首页。
- 文档页是 uni-app x 原生页面：宽屏左侧目录、正文和右侧 TOC，窄屏单列 + 抽屉目录。
- 断点统一在 `common/layout/index.js`：compact `<600`、medium `≥600`、wide `≥900`、content `≥1000`、content-wide `≥1200`。
- 页面根节点绑定 `themeClass + windowClass`，应用页面不写 `@media` 宽度查询；`usePageWindowSize()` 负责 App 端 `onResize` 同步。
- 文档内容来自 `docs/*.md`，由 `.agents/tools/docs/build-docs.mjs` 生成 `common/docs/catalog.js` 与 `pages-template/docs/data/*.js`。
- 站点 UI、首页、9 篇指南和组件标题/描述支持简 / 繁 / EN；英文组件正文暂未翻译时回退中文，并在页首提示。
- `components/web-header` 是唯一顶部导航入口；`pages.json` 的 `globalStyle.navigationStyle` 为 `custom`，微信小程序下自动读取状态栏高度并给右侧胶囊留出安全区。

## Web 跨域

H5 页面调用 `uniCloud` 云函数时，浏览器会按来源域名做跨域校验：

- 用 HBuilderX 内置浏览器运行时，官方已处理跨域，可直接调试。
- 用外部 Chrome 调试时，需要到 uniCloud Web 控制台把当前来源加入云函数跨域白名单，例如本地 `http://localhost:57321`，生产环境再加实际域名。
- 只改前端代码不能绕过浏览器跨域；`browser_smoke.py` 主要验证渲染和交互，不替代白名单配置后的真实云调用验收。

官方说明：[uni-app x 跨域](https://doc.dcloud.net.cn/uni-app-x/tutorial/CORS.html)。

## 演示与真实项目

`pages-template/components`、`pages-template/blocks`、`pages-template/showcase` 和 `pages-template/docs` 是站点与演示资产，默认 **app 模式不注册**，不会进入构建；`pages-template/templates/auth`、`account`、`system` 作为真实业务页面保留。想体验完整站点时切到 demo 模式：

```bash
npm run pages:status   # 看当前模式
npm run pages:demo     # 注册演示页 + 组件示例
npm run pages:app      # 回到干净项目（代码仍在磁盘，只是不注册）
```

演示区拆成三个独立入口：`pages-template/components/index` 浏览组件示例，`pages-template/blocks/index` 查看页面模块，`pages-template/templates/index` 查看登录、注销、邮箱管理、付费查看内容等页面。每张卡片进入对应类型的详情页：组件展示文档与实时预览，模块展示组成组件和示例代码，页面展示包含能力、说明文档（清单里的 `sections`）和示例代码；宽屏为三栏详情，窄屏直接打开演示页。卡片预览图在 `static/showcase/`，HBuilderX Web 预览运行时执行 `npm run showcase:previews` 可重新生成。`pages-template/docs` 保留指南与组件文档。

演示清单 `config/showcase.manifest.json` 是模块、页面与路由注册的单一源；修改后执行：

```bash
npm run showcase:build   # 生成 common/demo/catalog.js 与 config/pages.demo.json
npm run pages:demo       # 重新生成 pages.json
npm test                 # 内含 showcase:check，防止清单与生成物漂移
```

新建项目默认就是干净项目；需要演示时加 `--demo`：

```bash
npx create-vk-unicloud-x my-app --demo
```

## 内置业务页面

### 邮箱管理

入口 `pages/mail/index/index`，配合 `pages/mail/detail/detail` 和 `pages/mail/settings/settings`：登录后接入 QQ、163、腾讯企业邮、阿里企业邮或任意 IMAP/SMTP 邮箱，支持多账号切换、主题搜索、已读/未读/AI 分类筛选、`date + _id` 游标分页与历史邮件静默预取。详情页默认标已读，支持星标、归档、AI 摘要与分类、按需翻译（原文 / 译文 / 对照）和 AI 起草回复，确认后才发送。AI 开关按用户保存在 `vk-mail-setting`，默认开启分析、摘要、翻译、起草回复，自动整理默认关闭；授权码加密保存在云端，不返回前端。

云端接口都在 `router` 云函数的 `mail/kh/*` 与 `service/mail/` 下，开始前需要：

- 上传 `uni-config-center/mail/config.json`（配置 `cryptoKey`）和 `router` 云函数；
- 上传最新的 `vk-mail-account`、`vk-mail-message`、`vk-mail-setting` 等 schema 与索引；
- 在 `router` 配好 `AI_GATEWAY_KEY`（翻译、摘要、分析、起草回复都走 `ai-gateway`）；
- 定时任务：`mailSync` 每 5 分钟、`mailAnalyze` 每 2 分钟、`mailCleanup` 每天 04:00。

接口表、列表加载策略、AI 开关、翻译缓存、定时任务和本地联调命令见 [router 云函数说明](../../uniCloud-alipay/cloudfunctions/router/README.md#5-邮件模块速查)。

### 付费查看内容

入口 `pages/ssr-probe/ssr-probe`，展示组件是 `components/paid-content-reader/paid-content-reader.uvue`。静态托管的前端只保留页面外壳，不包含付费正文；登录后由 `router` 云函数按内容配置的免费试读比例和当前用户权益，返回试读、全文或锁定状态，再注入禁用脚本的 `sandbox` iframe `srcdoc` 展示。未解锁时只返回试读部分，并显示试读比例和方案；演示页没有接入支付，点击方案只弹出说明，不创建订单。

- 内容、免费比例和方案配置在 `service/ssr/util/content.js`：`freeRatio`（0–100）、`includedInPlans`、`paywall.offers`（`kind=single` 单篇 / `kind=plan` 会员）。
- 接入真实支付时替换 `loadReaderEntitlement`，在服务端查询已支付、未退款且未过期的订单和会员记录；不要信任前端传来的权益标记。
- 演示页的测试账号一键登录走 `ssr/pub/demoLogin`，只用于本地和演示环境；正式项目应删除该接口或限制为测试环境访问。
- 正文通过 CSP `default-src 'none'`、`sandbox`、`srcdoc` 隔离，无公开访问地址；能防止未登录或未解锁用户直接拿到全文，但不能阻止已解锁用户复制、截图或打印。

接口、权益判定、安全边界和测试流程见 [router 云函数说明](../../uniCloud-alipay/cloudfunctions/router/README.md#6-付费查看内容ssr)。
