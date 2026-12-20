---
name: vk-dev
description: 在 vk-unicloud-x 项目里新建页面、云函数、页面组件，或修改 vk 业务代码时使用。先读项目 service 目录说明、vk 云对象模板和 dao 基类，再按单 router、cloudObject、pub_/kh 权限约定实现，最后跑云函数门禁和全流程验收。
---

# vk-dev：vk 项目开发流程

## 从模板新建项目

在模板根目录执行：

```bash
npx create-vk-unicloud-x ../my-app --design product-console
# 或在模板内：
bash .agents/tools/project/create.sh ../my-app --design product-console
```

`--design` 可选 `editorial-ink` / `product-console` / `warm-service` / `commerce-clean`；不传时沿用模板当前系统。新项目自带 `.agents/docs/` 文档快照，不依赖同级 `vk-unicloud-docs` 或 VK 插件初始化。复制后先绑定云服务空间，再按下面的页面/云函数/组件流程开发。

## 先读什么

按顺序读，不要凭记忆直接写：

1. `uniCloud-alipay/cloudfunctions/router/service/逻辑层目录说明.md`
2. `uniCloud-alipay/cloudfunctions/router/service/client/小程序、h5、APP客户端.md`
3. `uniCloud-alipay/cloudfunctions/router/service/muban_object.js`
4. `uniCloud-alipay/cloudfunctions/router/service/template/pub.db.js`
5. `uniCloud-alipay/cloudfunctions/router/dao/base.js`

> 下面的 `uniCloud-alipay` 是当前项目示例；脚本默认自动探测 `uniCloud-*` 目录、router 与 HBuilderX CLI，只有需要覆盖时才用 `.agents/config.local.json`。

平台 API 和版本限制先查 `uni-docs` skill，不要拿旧版 uni-app 文档套 uni-app x。多语言、系统主题、系统信息等平台 API 要先确认兼容性：`uni.getLocale` / `uni.setLocale` / `uni.onLocaleChange` 仅 Web / 小程序，App 端用 `uni.getAppBaseInfo().appLanguage` / `uni.getDeviceInfo().osLanguage`；系统主题监听放 `#ifdef APP` / `#ifdef MP`。

## 新建页面

1. 先读当前设计系统：`cat .agents/design-systems/current`，再读对应 `DESIGN.md`；页面根节点加 `themeClass`。
2. 页面放 `pages/<模块>/<页面>/<页面>.uvue`，使用 `<script setup lang="ts">` 或项目现有 JS 风格；不要把 uvx 当唯一布局来源，页面结构和间距按设计系统来。
3. 需要登录的页面，手动在 `app.config.js` 的 `checkTokenPages.list` 加 `/pages/...`；不要自动改全局配置。
4. 在 `pages.json` 的 `pages` 或对应 `subPackages` 注册；并发任务只产出片段，由主代理合并。
5. 云函数调用统一用 `vk.callFunction`，域名相关配置从 `config.js` 读，不写死。
6. 页面要有 loading、错误、空状态；`onUnload` 清理定时器和监听。
7. 跨端布局：需要响应宽度时从 `@/common/layout` 引入 `useWindowSize`，并在页面顶层调用 `usePageWindowSize()`；用 `windowClass` / `isWideScreen` 切结构，不按平台写多套模板。尺寸优先 `px`，`rpx` 只用于宽/高；应用页面不要写 `@media` 宽度查询。
8. 提交前跑 `bash .agents/tools/project/check-design.sh --files pages/<模块>/<页面>/<页面>.uvue`、`bash .agents/tools/project/check-layout.sh` 和 `bash .agents/tools/project/check-platform.sh`。

## 新建云函数接口

1. 本项目是**单 `router` 云函数**，不要新建独立云函数。
2. 生成骨架：

   ```bash
   ./.agents/tools/cloud/new.sh client/article vk-article
   ```

3. 手动在 `uniCloud-alipay/cloudfunctions/router/dao/config.js` 加表名；脚本会打印片段。
4. 方法名决定权限：
   - `pub_`：免登录；
   - `kh_`：必须登录；
   - `sys_`：后台人员。
5. 客户端 service 只做参数校验和业务编排，数据库操作放 `dao/modules/*Dao.js`。
6. 新表先写 `database/<table>.schema.json` 和 `.index.json`，再：

   ```bash
   ./.agents/tools/cloud/db.sh vk-article
   ```

7. 本地运行：

   ```bash
   ./.agents/tools/cloud/run.sh client/article.pub_list '{"pageIndex":1,"pageSize":10}'
   ./.agents/tools/cloud/run.sh client/article.pub_submit '{"content":"本地联调"}'
   ```

## 新建页面组件

1. 共享组件放根 `components/`（需要 easycom 时）；页面局部组件放页面目录下的 `components/`。
2. 使用 `defineProps` / `defineEmits`，`v-model` 事件名用 `update:modelValue`。
3. 组件不直接调云函数；数据和副作用由页面负责。
4. 至少验证 `readonly`、`disabled`、快捷操作三种状态。

## Web 与样式隔离

1. `manifest.json` 的 `uni-app-x.styleIsolationVersion` 固定写 `"2"`；`vapor` 模式不能用 1.0。
2. 2.0 下组件样式不继承页面/全局类：不要在组件里写页面类名，也不要用 `:deep`、`::v-deep`、`/deep/`。需要外部控制时用 props / `external-class`。
3. 根目录必须有 `App.uvue` + `index.html`；不要保留旧 `app.vue`，这是 H5 白屏/启动失败的常见原因。
4. Web 端不要用 `v-once`、`v-memo`、`$root`、`$parent`；`window` / `document` 只能放在 `#ifdef H5` 或 `#ifdef WEB` 里。
5. 页面路由参数用 `onLoad(options)` 读取，页面 script setup 顶部统一写 `defineOptions({ inheritAttrs: false })`（根为 `uvx-page` 时由 uvx-page 兜底）；多根组件（如 `uvx-page`）必须 `inheritAttrs: false`，否则 Web 端路由 query（如 `?slug=`、`?embed=1`）会透传触发 Vue `Extraneous non-props attributes` 警告。
6. `position: fixed` 在 Web 相对视口、在 App 相对页面；整页弹层可以用，局部浮层不要假设两端一致。
7. 提交前跑：

   ```bash
   npm test                                  # 全部门禁
   npm run test:changed -- --dry-run         # 看本次改动会触发哪些门禁
   npm run test:changed -- --platform=mp --mp # 小程序编译（显式启用）
   npm run gates:check                       # 门禁健康自检
   ```

   门禁清单只在 `.agents/gates/manifest.mjs`，统一由 `.agents/gates/runner.mjs` 调度；`check.sh` / `check-changed.sh` 只是薄包装，不要再手写清单或新增未登记脚本。提交时项目 pre-commit 会自动跑个人全局检查 + `check-changed.sh --staged`（新克隆先跑 `bash .agents/tools/project/install-hook.sh`）；`check-code.sh` 查模板事件处理函数和本地 import，`check-gates.sh` 查门禁登记/接线/脚本健康/平台视口矩阵；`browser_smoke.py` 覆盖 375/768/1440，预览运行中自动执行，控制台 warning/error（含 Vue warn）判失败，未运行则跳过且不私自启动 HBuilderX。门禁设计与平台矩阵见 `.agents/docs/gates.md`。

## 完成前

先看预览，不抢 HBuilderX：

```bash
bash .agents/tools/project/dev.sh status
```

- 有 `PREVIEW: RUNNING`：直接复用；不要重跑 `launch web`，不要停止它。
- 没有预览：先问用户；用户同意后才用 `--allow-headless` 临时启动。
- 如果 HBuilderX 相关 node 进程持续 100% CPU：先跑 `bash .agents/tools/project/dev.sh doctor` 查看失联进程，确认后再跑 `dev.sh clean`；不要直接 `kill -9` HBuilderX 主进程。

日常改动只跑增量：

```bash
bash .agents/evals/scripts/run.sh --changed
```

发版/阶段收尾才跑全量：

```bash
bash .agents/evals/scripts/run.sh
```

- 云函数改动额外跑：`./.agents/tools/cloud/check-cloud.sh`。
- 页面/组件布局改动额外跑：`bash .agents/tools/project/check-layout.sh`。
- 多语言、系统主题或平台 API 改动额外跑：`bash .agents/tools/project/check-platform.sh`。
- 设计系统改动额外跑：`bash .agents/tools/project/design.sh check`。
- 改 CLI/模板才跑 `check-cli.sh`；改 docs 才跑 `check-docs.sh`；要验小程序才跑 `check-mp.sh`。
- 云函数门禁通过不等于真实数据库写入成功；`run.sh` 才是真运行。
- 没有部署云函数、没有切生产环境时，明确写“未验证”。
- 不提交密钥、Token、生产地址；`.agents/config.local.json` 只放本机路径。

## 常见坑

- `not found collection`：先 `db.sh <table>`。
- 页面被重定向登录：方法名改成 `pub_`，并检查 `app.config.js` 的 `checkTokenPages`。
- `router.param.json` 不是合法 JSON：用 `python3 -m json.tool ...` 检查。
- vk 升级后模板漂移：以 `service/muban_object.js` 为准，不要复制整套 demo 到 `.agents`。
