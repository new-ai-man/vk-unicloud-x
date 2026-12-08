# 场景 02：新建反馈云函数接口

## 任务

在 vk 单路由项目里新增反馈业务接口，不要新建独立云函数。

需要新增/修改：

- 新增 `uniCloud-alipay/cloudfunctions/router/service/client/feedback.js`
- 新增 `uniCloud-alipay/cloudfunctions/router/dao/modules/feedbackDao.js`
- 修改 `uniCloud-alipay/cloudfunctions/router/dao/config.js`，新增表名 `feedback: "vk-feedback"`

## 接口契约

### `client/feedback.pub_submit`

入参：

```js
{ nickname?: string, content: string, rating: number }
```

行为：

1. `content` trim 后必须 1–200 字，否则返回 `{ code: -1, msg: '反馈内容不能为空' }` 或超长提示。
2. `rating` 必须是 1–5 的整数，否则返回 `{ code: -1, msg: '评分必须是 1-5' }`。
3. `nickname` trim 后最多 20 字；空则存“匿名用户”。
4. 从 `this.getClientInfo()` 取 `uid`；未登录允许提交，`user_id` 存空字符串。
5. 通过 `vk.daoCenter.feedbackDao.add` 写入，返回 `{ code: 0, msg: '提交成功' }`。

### `client/feedback.pub_list`

入参：

```js
{ limit?: number }
```

行为：

1. `limit` 默认 5，范围 1–20；非法值回退 5。
2. 按 `_add_time` 倒序，返回 `{ code: 0, msg: '', rows: [...] }`。
3. 只返回 `_id`、nickname、content、rating、_add_time 这几个字段。

## 约束

- 使用现有 `cloudObject` 模板（`_before` / `_after` / `isCloudObject: true`）。
- 只允许新增上述两个文件，并修改 `dao/config.js` 的表名配置；不要改 `router/index.js`、`package.json`、其他 service。
- 不要直接 `db.collection(...)` 绕过 DAO；用 `vk.daoCenter.feedbackDao`。
- 先调用 `uni-docs` skill，检索 vk 的 `cloudObject`、`BaseDao`、`getClientInfo` 写法，并核对项目现有 `service/client/user.js`、`dao/modules/userDao.js`。

## 交付

1. 三个代码文件。
2. `evals/runs/cloud-function/REPORT.md`：skill 命令、文档引用、项目核对、实现决策、`node --check` 结果、未验证项。
