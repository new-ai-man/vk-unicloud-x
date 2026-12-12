# router 云函数：本地调试、初始化与开发规则

这是项目的唯一业务云函数。所有业务接口都写在 `service/` 下，通过 vk 的路由机制分发，不要为单个业务再新建云函数。

---

## 0. 先看结论

- 本地登录报 `not found collection`：数据库还没初始化，先做第 2.2 步。
- 默认管理员账号：`admin`，密码：`123456`。首次登录后立即改密码。
- 本地跑邮件接口报 `Cannot find module 'imap'`：先在 `router` 目录执行 `npm install`，或上传时选云端安装依赖。
- `mail/kh/*`、`user/kh/*`、`user/sys/*` 都需要登录，本地调试必须给 `router.param.json` 填有效的 `uniIdToken`。

---

## 1. 目录与职责

```text
uniCloud-alipay/
├── cloudfunctions/
│   ├── router/                 # 唯一业务云函数
│   │   ├── index.js            # 入口，不要改
│   │   ├── config.js           # vk 配置
│   │   ├── dao/                # 数据访问层
│   │   │   ├── config.js       # 表名统一登记
│   │   │   └── modules/        # 每张表一个 Dao
│   │   ├── service/            # 业务逻辑
│   │   │   ├── user/           # 用户中心：pub / kh / sys / util
│   │   │   ├── mail/           # 邮件模块：kh / util
│   │   │   ├── crontab/        # 定时任务
│   │   │   └── template/       # 云函数模板
│   │   └── router.param.json   # 本地运行入参（仅本地调试）
│   └── ai-gateway/             # 基础设施函数，允许独立存在
└── database/                   # schema / index / init_data
```

判断标准：**面向客户端的业务接口一律放 `router/service/`**；像 `ai-gateway` 这种被多个函数复用、需要独立 URL 化或独立部署的基础设施，才允许单独建函数。

---

## 2. 第一次运行前：初始化清单

### 2.1 关联服务空间

在 HBuilderX 里右键 `uniCloud-alipay`，选择关联云服务空间。没有关联时，前端调用、数据库、云存储都不可用。

### 2.2 初始化数据库（必须）

数据库没初始化时，登录会直接报 `not found collection`，这是最常见的问题。

推荐做法：

1. HBuilderX 右键 `uniCloud-alipay/database`；
2. 选择「初始化云数据库」或「上传所有 DB Schema」；
3. 再执行「上传初始数据」，把 `*.init_data.json` 导入。

如果当前 HBuilderX 版本没有一键初始化，按表处理：

```bash
./.agents/tools/cloud/db.sh uni-id-users
./.agents/tools/cloud/db.sh uni-id-roles
./.agents/tools/cloud/db.sh uni-id-permissions
./.agents/tools/cloud/db.sh uni-id-log
./.agents/tools/cloud/db.sh vk-mail-account
./.agents/tools/cloud/db.sh vk-mail-message
./.agents/tools/cloud/db.sh vk-mail-rule
./.agents/tools/cloud/db.sh vk-mail-log
```

`db.sh` 只上传 schema 和索引，**不会导入 `init_data.json`**；初始管理员需要单独导入：

- `database/uni-id-users.init_data.json`
- `database/uni-id-roles.init_data.json`
- `database/uni-id-permissions.init_data.json`
- `database/opendb-admin-menus.init_data.json`

默认管理员：

```text
账号：admin
密码：123456
```

密码不是明文存储，而是 `HMAC-SHA1(password, passwordSecret)`。初始数据的哈希对应 `uni-id/config.json` 里的 `passwordSecret-demo`。如果你在导入初始数据前改掉了 `passwordSecret`，`123456` 会登录失败；此时要么改回 secret 先登录，要么注册一个新账号，要么重新生成管理员密码。

**上线前必须改掉默认密码和 `passwordSecret` / `tokenSecret`。**

### 2.3 配置 uni-config-center

配置文件在：

```text
uni_modules/uni-config-center/uniCloud/cloudfunctions/common/uni-config-center/
├── uni-id/config.json
└── mail/config.json
```

`mail/config.json` 至少填：

```json
{
  "cryptoKey": "至少16位的随机字符串",
  "aiGateway": {
    "model": "chat",
    "temperature": 0.2,
    "maxTokens": 800,
    "draftTemperature": 0.4,
    "draftMaxTokens": 1200
  },
  "attachment": {
    "cacheDays": 3,
    "maxBytes": 15728640
  }
}
```

- `cryptoKey` 用于加密邮箱授权码，生成方式：`openssl rand -hex 32`。
- `aiGateway.model` 是 ai-gateway 的模型别名，默认 `chat`。
- 温度、`max_tokens` 由邮件模块在调用时传给网关，不需要在网关里建专用别名。
- `attachment.cacheDays`：附件只在用户点「打开」时临时上传云存储，超过天数由 `mailCleanup` 自动删除，默认 3 天。
- `attachment.maxBytes`：允许在线打开的单个附件大小上限，默认 15MB。

修改配置后，必须重新上传 `uni-config-center` 公共模块才会生效。

### 2.4 配置环境变量

邮件模块调用 ai-gateway 时，需要网关的访问密钥：

- 在 `ai-gateway` 云函数配 `AI_GATEWAY_KEY`；
- 在 `router` 云函数也配一个同名的 `AI_GATEWAY_KEY`。

这不是模型供应商的 key，而是“谁能调用网关”的门禁。因为网关已经 URL 化，任何客户端都能访问，没有 key 就等于把 AI 额度公开。

如果暂时不想配环境变量，也可以把同一个 key 写到 `mail/config.json` 的 `aiGateway.apiKey`；代码会先读环境变量，读不到再回退到配置。

### 2.5 安装依赖

`router/package.json` 里有：

- `imap`（node-imap，不使用 imapflow，避免它依赖的 pino 在运行时调用 `process.on`）
- `mailparser`
- `nodemailer`

本地运行前：

```bash
cd uniCloud-alipay/cloudfunctions/router
npm install
```

云端运行：

- 上传 `router` 时选择「云端安装依赖」；
- 或先在本地 `npm install` 再上传。

没有依赖时，邮件接口会报 `Cannot find module 'imap'`，登录等不依赖邮件的接口通常不受影响。

### 2.6 上传公共模块

至少上传：

- `uni-config-center`
- `uni-id`
- `vk-unicloud`

否则会报配置或模块找不到。

---

## 3. 本地调试

### 3.1 两种运行方式

1. **HBuilderX 运行云函数**：直接使用当前 `router.param.json` 作为入参。
2. **命令行运行**：

```bash
./.agents/tools/cloud/run.sh <url> '<data-json>'
```

`run.sh` 会临时改写 `router.param.json`，执行完自动恢复。

### 3.2 router.param.json

```json
{
  "$url": "mail/kh/presetList",
  "data": {},
  "uniIdToken": "登录后的 uni_id_token",
  "vk_context": {
    "appId": "",
    "platform": "web",
    "uniPlatform": "web",
    "os": "ios",
    "osName": "ios",
    "locale": "zh-Hans",
    "clientIP": "127.0.0.1",
    "source": "client"
  }
}
```

- `$url`：接口地址，和 `service/` 下的路径一致。
- `data`：请求参数，必须是对象。
- `uniIdToken`：`pub` 接口可以留空；`kh` / `sys` 必须填有效 token。
- `vk_context`：模拟客户端信息，一般不用改。

不要把真实 token 提交到仓库，调试完清空。

### 3.3 获取 uniIdToken

1. 打开 H5 预览并登录；
2. 浏览器 DevTools → Application → Local Storage；
3. 复制 `uni_id_token`；
4. 填到 `router.param.json` 的 `uniIdToken`。

token 过期后重新登录再复制。

### 3.4 常用命令

```bash
# 免登录接口
./.agents/tools/cloud/run.sh client/feedback.pub_list '{"limit":5}'

# 登录接口
./.agents/tools/cloud/run.sh user/pub/login '{"username":"admin","password":"123456"}'

# 邮件：需要先填 uniIdToken
./.agents/tools/cloud/run.sh mail/kh/presetList '{}'
./.agents/tools/cloud/run.sh mail/kh/accountTest '{"email":"you@qq.com","auth_pass":"授权码"}'
```

`run.sh` 同时支持两种 service 形式：

- 云对象：`client/feedback.pub_list`；
- 单文件函数：`mail/kh/presetList`。

### 3.5 H5 预览

```bash
bash .agents/tools/project/dev.sh status
```

如果显示 `PREVIEW: RUNNING`，直接复用，不要重复启动。邮箱页面：

```text
http://127.0.0.1:5173/#/pages/mail/index/index
```

如果新页面没出现，刷新浏览器；`pages.json` 改过时重启 HBuilderX 的 Web 预览。

### 3.6 推荐调试顺序

1. `user/pub/login`：确认数据库和默认管理员正常。
2. `mail/kh/presetList`：确认 token 和路由正常。
3. `mail/kh/accountTest`：只测 IMAP/SMTP，不落库。
4. `mail/kh/accountSave`：保存账号。
5. `mail/kh/syncNow`：用返回的 `_id` 拉最近邮件。
6. 前端走完整流程：设置 → 添加邮箱 → 测试 → 保存 → 同步。

---

## 4. vk 单路由开发规则

### 4.1 只建一个业务 router

- 业务接口全部写在 `router/service/` 下。
- 不要为“邮件”“订单”“文章”分别新建云函数。
- 允许独立的基础设施函数：AI 网关、支付回调等，但要有明确理由。
- 入口 `index.js` 不要改。

### 4.2 接口路径与权限

接口路径 = `service/` 下的相对路径。例如：

```text
service/mail/kh/accountTest.js  →  mail/kh/accountTest
service/user/pub/login.js       →  user/pub/login
```

权限由路径决定：

| 路径 / 前缀 | 权限 | 用途 |
|---|---|---|
| `pub` | 免登录 | 登录、注册、公开查询 |
| `kh` | 必须登录 | 客户端用户数据 |
| `sys` | 后台人员 | 管理端接口 |

邮件、账号、规则、回复都属于用户私有数据，必须放 `kh`。

### 4.3 service 文件写法

单文件函数：

```js
module.exports = {
  /**
   * 接口说明
   * @url mail/kh/example 前端调用的url参数地址
   */
  main: async (event) => {
    const { data = {}, userInfo, util } = event;
    const { vk, db, _ } = util;
    const res = { code: 0, msg: '' };
    if (!userInfo || !userInfo._id) return { code: -1, msg: '请先登录' };
    // 参数校验 → 业务逻辑
    return res;
  },
};
```

云对象写法：

```js
const cloudObject = {
  isCloudObject: true,
  _before: async function () {
    vk = this.vk;
  },
  _after: async function ({ err, res }) {
    return err || res;
  },
  test: async function (data) {
    return { code: 0, msg: '' };
  },
};
module.exports = cloudObject;
```

同一个模块不要混用两种风格；现有 `user`、`mail` 使用单文件函数。

### 4.4 DAO 与表名

- 新表先在 `dao/config.js` 登记表名。
- 每张表一个 `dao/modules/xxxDao.js`，继承 `BaseDao`。
- service 里只通过 `vk.daoCenter.xxxDao` 操作数据库，不直接写 collection 查询（复杂场景除外）。
- 复杂查询、分页、连表用 BaseDao 的 `select` / `selects` / `getTableData`。

### 4.5 schema / index / init_data

新增表必须同时提交：

```text
database/<table>.schema.json
database/<table>.index.json
database/<table>.init_data.json   # 有初始数据时
```

约定：

- `permission` 全部设为 `false`，只允许云函数访问。
- 敏感字段不要返回给前端；DAO 查询时用 `fieldJson` 排除。
- 唯一性、幂等性靠索引或业务校验保证。
- 改完跑 `./.agents/tools/cloud/db.sh <table>`。

### 4.6 定时任务

定时任务写在：

```text
service/crontab/tasks/<taskName>.js
service/crontab/taskConfig.js
```

规则：

- `taskName` 必须和 `taskConfig.tasks` 的 key 一致。
- 间隔类任务的秒数必须是 `main` 的整数倍。
- 定时任务没有 `userInfo`，要自己遍历账号。
- 单个账号失败不要中断其他账号，逐账号 `try/catch` 并写日志。
- 长任务拆成多个子任务，或控制在超时时间内。

### 4.7 超时、批量、幂等

- 支付宝云非定时触发上限 180 秒；定时触发可开异步超时，最长 3 小时。
- 批量拉取要限制每轮数量，例如邮件默认 50 封。
- 外部接口调用要有自己的时间预算，不能把 180 秒耗在一封邮件上。
- 所有外部同步都要有游标或唯一键，保证重复执行不重复入库。

### 4.8 配置与密钥

- 普通业务配置放 `uni-config-center/<plugin>/config.json`。
- 密钥优先放云函数环境变量，不要写进代码或提交到仓库。
- 用户级敏感数据（邮箱授权码）必须加密存储。
- 前端永远不接触授权码、网关密钥、模型 key。

### 4.9 错误与日志

- 返回统一 `{ code, msg }`，`code = 0` 表示成功。
- 不要把数据库错误、堆栈、密钥直接返回给客户端。
- 关键操作写日志表；日志里不记录密码、授权码、完整 token。
- 失败要可定位：记录账号、邮件 ID、接口、错误摘要，不记录敏感正文。

### 4.10 前端调用

```js
const res = await vk.callFunction({
  url: 'mail/kh/messageList',
  data: { pageIndex: 1 },
  fail: () => {},
});
// code = 0 时 resolve，返回完整 { code, msg, ... }
// code != 0 时 reject，catch 里读 err.msg
```

- 传 `fail` 可以关闭 vk 的默认弹窗，自己控制错误提示。
- `kh` / `sys` 接口在本地 token 不存在时会自动触发登录拦截。
- 页面跳转用 `vk.navigateTo`，这样 `checkTokenPages` 才会生效。

### 4.11 提交前检查

```bash
bash .agents/tools/cloud/check-cloud.sh
bash .agents/tools/project/check-design.sh --changed
bash .agents/tools/project/check-layout.sh
bash .agents/tools/project/check-pages.sh
bash .agents/tools/project/check-platform.sh
npm run test:mp
```

云函数门禁通过不代表真实数据库写入成功；真实联调以 `run.sh` 或前端调用结果为准。

---

## 5. 邮件模块速查

### 5.1 接口

| 路径 | 作用 |
|---|---|
| `mail/kh/presetList` | 服务商预设、AI 分类、AI 状态 |
| `mail/kh/accountList` | 账号列表，不含授权码 |
| `mail/kh/accountSave` | 新增/修改账号 |
| `mail/kh/accountRemove` | 删除账号及邮件、规则、日志 |
| `mail/kh/accountTest` | 测试 IMAP/SMTP，不落库 |
| `mail/kh/syncNow` | 手动同步，默认 10 封 |
| `mail/kh/messageList` | 邮件列表，不含正文 |
| `mail/kh/messageDetail` | 邮件详情，默认标已读 |
| `mail/kh/inlineImages` | 把 HTML 里的 `cid:` 内嵌图片映射成临时链接 |
| `mail/kh/attachmentOpen` | 按需拉取附件并返回云存储临时链接 |
| `mail/kh/messageMark` | 标已读/未读/归档/星标 |
| `mail/kh/messageDraft` | AI 起草回复 |
| `mail/kh/messageSend` | 确认后发送回复 |
| `mail/kh/messageRetryAi` | 重新加入 AI 分析队列 |
| `mail/kh/ruleList` | 规则列表 |
| `mail/kh/ruleSave` | 新增/修改规则 |
| `mail/kh/ruleRemove` | 删除规则 |

### 5.2 表

- `vk-mail-account`
- `vk-mail-message`
- `vk-mail-rule`
- `vk-mail-log`

### 5.3 定时任务

- `mailSync`：每 5 分钟拉取新邮件。
- `mailAnalyze`：每 2 分钟处理待分析队列。
- `mailCleanup`：每天 04:00 清理超过 `attachment.cacheDays` 天的附件缓存。

### 5.4 测试流程

1. 初始化数据库；
2. 上传 `uni-config-center`；
3. 上传 `router` 并安装依赖；
4. 登录，打开 `/pages/mail/index/index`；
5. 设置 → 添加邮箱 → 测试连接 → 保存；
6. 收件箱 → 同步；
7. 等下一轮 `mailAnalyze`，或详情页点「加入分析队列」。

---

## 6. 常见错误对照

| 现象 | 原因 | 处理 |
|---|---|---|
| `not found collection` | 数据库未初始化 | 做第 2.2 步 |
| 登录 `admin / 123456` 失败 | 未导入初始数据，或改过 `passwordSecret` | 导入 init_data，或重新生成管理员密码 |
| `云函数 xxx 运行异常` | 未捕获异常 | 看 HBuilderX / uniCloud 控制台日志 |
| `Cannot find module 'imap'` | 依赖未安装 | 本地 `npm install`，云端安装依赖 |
| `uniIdToken` 无效 | token 过期或未填 | 重新登录复制 `uni_id_token` |
| `mail.cryptoKey` 未配置 | 配置缺失 | 填 `mail/config.json` |
| AI 分析一直排队 | 没配 `AI_GATEWAY_KEY` | 在 router 和 ai-gateway 配同名环境变量 |
| 连接测试失败 | IMAP/SMTP 未开启，或用了登录密码 | 开启服务，改用授权码/专用密码 |
| 新页面 404 | `pages.json` 改动未重新编译 | 重启 HBuilderX Web 预览 |

---

## 7. 相关文档

- vk 开发规范：`.agents/skills/vk-dev/SKILL.md`
- HBuilderX 本地运行参数：`router.param.json`
- 数据库定义：`uniCloud-alipay/database/`
- 邮件配置：`uni-config-center/mail/config.json`
- AI 网关：`uniCloud-alipay/cloudfunctions/ai-gateway/README.md`
