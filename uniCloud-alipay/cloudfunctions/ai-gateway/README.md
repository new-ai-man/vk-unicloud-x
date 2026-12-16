# ai-gateway 云函数

一个入口对接任意 OpenAI / Anthropic 兼容供应商，对外暴露稳定的模型别名与路由组；同时把 DeepSeek 的工具 API（网页搜索 / 网页抓取 / OCR / 语音合成 / 语音识别）收进同一套鉴权与错误信封。设计见 [docs/design/ai-gateway-v2-routing.md](../../../docs/design/ai-gateway-v2-routing.md)。

## URL 化地址

本环境：`https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn`（换环境只改前缀）

| 方法 | 完整 URL | 说明 | 鉴权 |
|---|---|---|---|
| GET | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/` | 服务说明 / 探活 | 无 |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/chat/completions` | 对话 | `x-api-key: $AI_GATEWAY_KEY` |
| GET | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/models` | 模型清单 | `x-api-key` |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/embeddings` | 向量嵌入 | `x-api-key` |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/rerank` | 重排序 | `x-api-key` |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/images/generations` | 文生图 | `x-api-key` |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/search` | 网页搜索 | `x-api-key` |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/fetch` | 网页抓取 | `x-api-key` |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/ocr` | OCR | `x-api-key` |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/tts` | 语音合成 | `x-api-key` |
| POST | `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/asr` | 语音识别 | `x-api-key` |

机器契约：`docs/api/openapi.json`；环境与导入说明：`docs/api/README.md`。

## 三层概念

| 层 | 是什么 | 例子 | 改了影响谁 |
|---|---|---|---|
| provider | 一条线路：协议 + baseUrl + 密钥变量 + headers + 超时 | `deepseek` | 挂在这条线路上的所有模型 |
| 上游模型 | 供应商侧真实 id | `deepseek-chat` | 引用它的别名 |
| 别名（对外模型） | 客户端可见名字 = provider + 上游 id + 参数 | `chat` | 外部调用方，必须稳定 |
| 路由组 | 多个别名的集合，对外伪装成一个模型 | `group/coding` | 只影响组本身 |

规则：

- 别名是稳定契约。换线路只改配置，客户端不用动。
- 组里放**别名**，不放上游 id；`provider/model` 直连只留给临时调试。
- 一个上游模型可挂多个别名（参数不同）；一个别名只指向一个上游模型。要一名多上游只能用组。
- 嵌套组会被拍平，只应用外层的 `routing`。

## 配置

配置存在云数据库单文档 `ai_gateway_config/default`，代码内置默认值 `lib/route.config.js`（数据库不可用、本地运行、单测时使用）。

```jsonc
{
  "default": "chat",
  "budgetMs": 100000,
  "providers": {
    "deepseek": {
      "label": "DeepSeek",
      "protocol": "openai",              // openai | anthropic
      "baseUrl": "https://api.deepseek.com/v1",
      "apiKeyEnv": "DEEPSEEK_API_KEY",   // 只存变量名，密钥不进库
      "headers": {},
      "chatPath": "/chat/completions",
      "modelsPath": "/models",
      "capabilities": ["chat", "models", "tools"],  // tools = /tools/search|fetch|ocr|tts|asr
      "toolPaths": {},                   // 可选：覆盖单个工具端点，默认 /tools/<name>
      "timeoutMs": 45000
    }
  },
  "models": {
    "chat": {
      "provider": "deepseek",
      "model": "deepseek-chat",
      "params": { "temperature": 0.7, "max_tokens": 4096 },
      "locked": ["temperature"],         // 这些字段客户端不可覆盖
      "timeoutMs": 45000
    }
  },
  "groups": {
    "coding": {
      "members": ["chat", "qwen"],       // 别名，或嵌套 group/fast
      "routing": "order",                // order | rotate | weight
      "weights": { "chat": 3 },
      "retry": { "statuses": [429, 500, 502, 503, 504], "onTimeout": true, "maxAttempts": 2, "minAttemptMs": 15000 }
    }
  }
}
```

- `protocol=anthropic` 走 Messages 协议（`x-api-key` + `anthropic-version`），默认 `messagesPath` 为 `/messages`
- 预置：`opencode`（session 头 + 按模型族选 chat/messages）、`commandcode`（官方 403 降级 alpha）、`siliconflow`（embeddings / rerank / image）
- 工具 API 走 `capabilities: ["tools"]`（DeepSeek 默认已开）；老配置没写 capabilities 时，`deepseek` 也会自动放行。也可以用 `tools: true/false` 单独开关。`toolPaths` 支持 `{ "search": "/tools/search" }` 这种按工具覆盖
- 改配置不需要重新上传云函数；进程内缓存 60 秒，读库失败回退上次成功值或代码默认值

### 管理动作

全部走 `AI_GATEWAY_KEY` 鉴权，写入前整份校验，失败不落半份配置。

| action | 作用 |
|---|---|
| `config.get` / `config.export` | 读取当前配置（密钥脱敏） |
| `config.import` | 整份替换 |
| `config.validate` | 只校验不写，返回 `{ ok, errors }` |
| `provider.save` / `provider.remove` | 增改 / 删线路 |
| `model.save` / `model.remove` | 增改 / 删别名 |
| `group.save` / `group.remove` | 增改 / 删路由组 |

```bash
curl -X POST https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/ \
  -H 'x-api-key: <AI_GATEWAY_KEY>' -H 'content-type: application/json' \
  -d '{"action":"model.save","model":{"id":"qwen","provider":"siliconflow","model":"Qwen/Qwen3-235B-A22B"}}'
```

callFunction 用 `{ action, apiKey, provider | model | group | config | id }`。

## 调用

### 1. callFunction（uni-app 客户端 / 其他云函数）

```js
const { result } = await uniCloud.callFunction({
  name: "ai-gateway",
  data: {
    apiKey: "网关密钥", // 配置了 AI_GATEWAY_KEY 时必传
    action: "chat",
    model: "chat",     // 别名 / group/coding / provider/model
    messages: [{ role: "user", content: "你好" }],
  },
});
// result.data = { provider, model, content, reasoning, toolCalls, finishReason, usage, id, attempts }
```

其他动作：

```js
{ action: "models" }                       // 别名 + group/*
{ action: "models", source: "upstream" }   // 拉上游原始清单
{ action: "health" }
{ action: "embeddings", model: "embed", input: ["文本"] }
{ action: "rerank", model: "rerank", query: "问题", documents: ["文档1"], top_n: 3 }
{ action: "image", model: "image", prompt: "一只猫", image_size: "1024x1024" }
```

embeddings / rerank / image 只接受单个模型别名，传路由组返回 4006。

工具动作不经过模型别名，按 `provider` 直连（默认 `deepseek`）：

```js
{ action: "tool.search", query: "合同违约金怎么算", count: 5, need_content: true }
{ action: "tool.fetch", url: "https://example.com/article" }
{ action: "tool.ocr", file_base64: "<base64 或 data:...;base64,...>", file_name: "合同.pdf", purpose: "text_recognition" }
{ action: "tool.tts", text: "你好，我是 DeepSeek。", voice_id: "stella", format: "wav" }
{ action: "tool.asr", file_url: "https://cdn.example.com/a.wav" }  // 或 file_base64
```

`tool.tts` 在 callFunction 下返回 `{ mime, format, chars, bytes, audio_base64, provider, tool }`；`tool.search` / `tool.fetch` / `tool.ocr` / `tool.asr` 把 DeepSeek 原生字段直接拍平到 `data` 下，只额外加 `provider` / `tool`，例如 `data.results`、`data.pages`、`data.text`。

### 2. URL 化（第三方客户端 / 非 uni-app 系统）

URL 化 path 配 `/ai-gateway`，客户端 `base_url` 填 `https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1`：

```bash
curl -X POST https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/chat/completions \
  -H 'x-api-key: <AI_GATEWAY_KEY>' \
  -H 'content-type: application/json' \
  -d '{"model":"chat","messages":[{"role":"user","content":"hi"}]}'

curl https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/models -H 'x-api-key: <AI_GATEWAY_KEY>'
```

支持：`POST /chat/completions`、`GET /models`、`POST /embeddings`、`POST /rerank`、`POST /images/generations`，以及 `/v1/tools/*`（搜索 / 抓取 / OCR / TTS / ASR）。

第三方客户端（Cherry Studio / Chatbox / Codex 等）直接指过来：

```bash
OPENAI_BASE_URL=https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1
OPENAI_API_KEY=<AI_GATEWAY_KEY>
# model 填别名或 group/xxx
```

成功时 `/v1/*` 返回上游原始 JSON；失败时返回 OpenAI 形状 `{ "error": { "message", "type", "code" } }`。

`GET /ai-gateway/` 返回服务说明，是唯一免鉴权端点。

### 3. 不做流式

客户端传 `stream: true` 会被忽略，返回完整 JSON，响应头带 `x-ai-gateway-stream: unsupported`。这样失败切换才能干净重试（SSE 一旦出了 token 就无法回放）。

## 工具 API（DeepSeek）

五个动作与 DeepSeek 原生端点一一对应，共用网关的 `AI_GATEWAY_KEY` 与错误码：

| action | 上游端点 | 用途 | 计费 |
|---|---|---|---|
| `tool.search` | `POST /v1/tools/search` | 网页搜索，返回结构化结果 | 5 元 / 1000 次成功请求 |
| `tool.fetch` | `POST /v1/tools/fetch` | 抓单个网页，返回 Markdown | 5 元 / 1000 次成功请求 |
| `tool.ocr` | `POST /v1/tools/ocr` | PDF / Word / PPT / 图片逐页识别 | 1.5 元 / 1000 页 |
| `tool.tts` | `POST /v1/tools/tts` | 文本转语音，wav 或 pcm | 1.5 元 / 10000 字符（汉字算 2） |
| `tool.asr` | `POST /v1/tools/asr` | 音频转文字，WAV / Ogg Opus | 0.39 元 / 小时 |

### URL 化

```bash
curl -X POST https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/search \
  -H 'x-api-key: <AI_GATEWAY_KEY>' -H 'content-type: application/json' \
  -d '{"query":"DeepSeek V4 发布","count":5,"need_content":true}'

curl -X POST https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/fetch \
  -H 'x-api-key: <AI_GATEWAY_KEY>' -H 'content-type: application/json' \
  -d '{"url":"https://example.com/article"}'

# 音频默认直接返回 audio/wav；加 as:"json" 才返回 { audio_base64, bytes, chars }
curl -X POST https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/tts \
  -H 'x-api-key: <AI_GATEWAY_KEY>' -H 'content-type: application/json' \
  -d '{"text":"你好，我是 DeepSeek。","voice_id":"stella","format":"wav"}' \
  --output speech.wav
```

请求与响应字段与 DeepSeek 文档一致（`response_format`、搜索语法 `site:` / `lang:` / `after:` 等原样透传）。OCR / ASR 在 URL 化下**不接收 multipart**，统一用 JSON 传文件：

```bash
curl -X POST https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/ocr \
  -H 'x-api-key: <AI_GATEWAY_KEY>' -H 'content-type: application/json' \
  -d "{\"file_base64\":\"$(base64 -i 合同.pdf)\",\"file_name\":\"合同.pdf\",\"purpose\":\"text_recognition\"}"

curl -X POST https://env-00jy6ouze5lz.dev-hz.cloudbasefunction.cn/ai-gateway/v1/tools/asr \
  -H 'x-api-key: <AI_GATEWAY_KEY>' -H 'content-type: application/json' \
  -d "{\"file_base64\":\"$(base64 -i speech.wav)\",\"file_name\":\"speech.wav\"}"
```

文件输入二选一：`file_base64`（可带 `data:<mime>;base64,` 前缀）或文件链接 `file_url`（别名 `url`，网关先下载再转发），不能同时给。`file_name` 只用于给上游一个文件名。`file_url` 由网关自己发起请求，默认拒绝 `localhost`、`127.x`、`10.x`、`172.16–31.x`、`192.168.x`、`169.254.x` 等内网地址（防 SSRF）；内网文件请先转 base64。

### 限制（网关侧，先于上游拦截）

| 项 | 值 | 原因 |
|---|---|---|
| TTS 文本 | 默认 3000 计费字符，`max_chars` 最大 10000 | 中文 wav 约 48KB/s，再长容易撞 URL 化 32MB 上限 |
| OCR 文件 | 20 MiB | 上游 100MiB，但 20MiB 文件 base64 后已约 26.7MiB，接近 32MB 请求体上限 |
| ASR 文件 | 8 MiB | 上游硬限制，时长 120 秒 |
| TTS 请求体 | 64 KiB | 上游硬限制 |

需要更长音频时按段合成再拼接，别调 `max_chars` 到 10000 赌平台限制。

## 时间预算

支付宝云非定时触发（callFunction / URL 化）硬上限 **180 秒**，超时函数被终止，客户端拿不到我们的错误信封。因此网关自设预算：

- 默认 `budgetMs = 100000`，上限 110000，保留 5000ms 给序列化与网络抖动
- 每次尝试超时 = `min(模型 timeout, provider timeout, 剩余时间 - 5000)`
- 工具动作不复用模型超时：search / fetch 用 provider timeout（默认 45 秒），ASR 至少 60 秒，OCR / TTS 至少 90 秒，仍受总预算约束
- 剩余不足 `minAttemptMs`（默认 15000）不再换成员，返回 `5041`
- 默认单次 45 秒 × 最多 2 次 = 90 秒；慢模型请配 90 秒 × 1 次

长输出一定会撞墙（4k token 按 20 tok/s 就是 200 秒），请用 `params.max_tokens` 控制。

另：支付宝云 URL 化**请求与响应 body 各不超过 32MB**，超了在平台层失败，网关拦不住。

## 环境变量

| 变量 | 必填 | 说明 |
|---|---|---|
| `AI_GATEWAY_KEY` | 是 | 网关访问密钥；未配置时 URL 化一律 401 |
| `AI_GATEWAY_BUDGET_MS` | 否 | 覆盖配置里的 `budgetMs`，上限 110000 |
| `AI_GATEWAY_CONFIG_TTL_MS` | 否 | 配置缓存时长（毫秒），默认 60000；设 `0` 每次请求都读库，适合本地调试 |
| `AI_GATEWAY_TIMEOUT_MS` | 否 | provider 未配 `timeoutMs` 时的兜底，默认 45000，上限 110000 |
| `AI_GATEWAY_DEFAULT_MODEL` | 否 | 覆盖配置里的 `default` |
| `OPENCODE_API_KEY` / `_BASE_URL` / `_MESSAGES_MODELS` / `_SESSION` | 视使用 | opencode Go |
| `COMMANDCODE_API_KEY` / `_BASE_URL`；`COMMAND_CODE_ROUTE` / `_CLI_VERSION` / `_ZDR` | 视使用 | Command Code |
| `DEEPSEEK_API_KEY` / `_BASE_URL` | 视使用 | DeepSeek（chat 与 `/tools/*` 共用同一把 key） |
| `SILICONFLOW_API_KEY` / `_BASE_URL` | 视使用 | 硅基流动 |

云端在 uniCloud 控制台配置；本地 `local-run.js` 读工程根 `.env`。

用 HBuilderX 运行云函数时，变量写在**本云函数目录的 `.env`**（`ai-gateway/.env`），HBuilderX 会自动读取；本地配完后还需右键 `ai-gateway` 云函数 → 配置云函数环境变量 → 填远程值，否则上传后云端读不到。`.env` 不提交仓库。官方文档：<https://doc.dcloud.net.cn/uniCloud/cf-env-variables.html>。

## 返回与错误

内部动作统一 `{ code, message, data }`，`code === 0` 为成功。

| 码 | 含义 |
|---|---|
| 4001 | 参数错误 |
| 4002 | 未知 provider |
| 4003 | 未知/未指定模型 |
| 4004 | 网关鉴权失败 |
| 4005 | 方法不允许 |
| 4006 | 该 provider 不支持该能力 |
| 4007 | 历史流式错误码（v2 不再返回） |
| 4008 | 上游参数错误 |
| 4009 | 配置校验失败 |
| 4020 | 上游鉴权失败 |
| 4021 | 上游限流 |
| 4022 | 上游套餐/权限不足 |
| 4023 | 上游模型不存在 |
| 4024 | 上游超时 |
| 5002 | 上游网络/非 JSON |
| 5003 | 网关配置缺失 |
| 5041 | 时间预算耗尽 |

## 本地运行

HBuilderX 里「运行云函数」时，云函数代码和 DB Schema 在本地跑，但**数据库仍是云端的**（官方：本地运行环境只包括云函数和 DB Schema，数据内容必须在云端）。所以你在库里改 `ai_gateway_config/default`，本地运行会直接读到；想改完立刻生效，把 `AI_GATEWAY_CONFIG_TTL_MS` 设为 `0`。

```bash
cd uniCloud-alipay/cloudfunctions/ai-gateway
mise exec -- npm test
```

纯 Node 的 `local-run.js` 没有 `uniCloud` 全局对象，连不到数据库，只能走 `lib/route.config.js` 的默认配置：

```bash
mise exec -- node local-run.js config
mise exec -- node local-run.js chat chat "你好"
```

`local-run.js` 会真实调用上游，先确认 `.env` 里对应 key 已填。

## 部署

1. HBuilderX 上传云函数（无第三方依赖，直接上传）
2. 控制台配置环境变量，URL 化 path 填 `/ai-gateway`
3. 在项目管理器右键 `uniCloud-alipay/database` → **初始化云数据库**（或右键单个 schema「上传 DB Schema」）。会创建集合 `ai_gateway_config`、写入初始配置并设置权限（前端不可读写，仅云函数可访问）
4. 用 `GET /ai-gateway/` 探活，`action: "health"` 看各线路 key，`action: "config.get"` 确认 `source: "db"`
5. 后续改配置用管理动作（`provider.save` / `model.save` / `group.save`），不需要重传云函数

> 集合结构见 `uniCloud-alipay/database/ai_gateway_config.schema.json`，初始数据见 `ai_gateway_config.init_data.json`。
> 本函数用官方「云函数通过传统方式操作数据库」的 API 读写（`doc().get()` / `doc().set()`，`set` 在文档不存在时会创建），不需要 JQL。DB Schema 只用它建集合、设权限、当文档；配置合法性由 `lib/route-schema.js` 在读写时校验。

## 已知限制

- 不做流式、不做 smart/pace 额度路由、不做按 key 限流计费
- 工具 API 只有 DeepSeek 一家有；其他 provider 要接同类工具，需要先实现 `{baseUrl}/tools/*` 等价端点
- TTS 不支持 WebSocket 流式合成；一次性合成受 180 秒函数上限和 32MB 响应体限制
- rotate / weight 用时间桶实现，多实例下是统计意义上的分配，不是严格计数轮转
- Command Code `/alpha/generate` 属 CLI 私有协议，上游变动会失效；可用 `COMMAND_CODE_ROUTE=provider` 固定官方路线
- opencode Go 是否需要 `x-opencode-session`、哪些模型走 messages：未用真实 key 验证
