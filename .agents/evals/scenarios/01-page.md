# 场景 01：新建反馈页面

## 任务

在 `pages-template/vk/demo/feedback/feedback.uvue` 新建一个反馈页面，使用 uni-app x + Vue 3 `script setup`，调用 vk 云函数接口：

- 提交：`vk.callFunction({ url: 'client/feedback.pub_submit', data: { nickname, content, rating } })`（`pub_` 前缀 = 免登录）
- 列表：`vk.callFunction({ url: 'client/feedback.pub_list', data: { limit: 5 } })`（`pub_` 前缀 = 免登录）

## 交互要求

1. 昵称：可选，最多 20 字，空时提交为“匿名用户”。
2. 内容：必填，trim 后 1–200 字；为空或超长时本地提示，不发请求。
3. 评分：1–5 星，默认 5 星。
4. 提交中按钮 loading 且禁止重复提交；成功 toast 并清空内容；失败显示错误文案，保留输入。
5. 页面下方展示最近 5 条反馈，包含昵称、评分、内容、时间；无数据时显示空状态。
6. 页面进入时加载列表；`onUnload` 清理定时器/请求标记（如有）。

## 约束

- 只允许新增 `pages-template/vk/demo/feedback/feedback.uvue`，以及报告目录下的 `pages.fragment.json`。
- 不要修改 `pages.json`、`app.config.js`、`package.json`、其他页面。
- 不要新建独立云函数；接口由场景 02 提供，按上面的 URL 调用即可。
- 样式用普通 CSS，适配窄屏和安全区；不要引入 UI 库。
- 先调用 `uni-docs` skill，检索 uni-app x 页面生命周期、`vk.callFunction` 用法，并核对项目 `pages-template/vk/demo/request/request.uvue` 的现有写法。

## 交付

1. 页面文件。
2. `evals/runs/page/pages.fragment.json`：形如
   ```json
   { "root": "pages-template/vk/demo", "pages": [{ "path": "feedback/feedback", "style": { "navigationBarTitleText": "意见反馈" } }] }
   ```
3. `evals/runs/page/REPORT.md`：skill 命令、文档引用（路径:行号 @ commit/date）、项目核对、实现决策、验证结果、未验证项。
