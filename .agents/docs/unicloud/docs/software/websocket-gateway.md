# WebSocket 网关部署与配置

uni云开发软件版通过独立的 WebSocket 网关维护客户端长连接。网关负责连接认证、心跳、消息转发和连接管理，软件版负责执行云函数、云对象中的业务逻辑。本文介绍如何在 Linux 服务器部署网关，并与软件版配合使用。

网关独立运行，是为了将长连接通道与业务服务的生命周期分开管理。WebSocket 网关作为通信通道，通常需要长期稳定运行，重启频率较低；软件版承载业务逻辑，在发布更新、调整配置等场景下重启更频繁。将两者分开后，软件版重启无需同时重启网关，已有客户端长连接可以继续保持，减少业务更新引起的连接中断和集中重连。软件版重启期间，业务事件处理和消息收发仍可能受影响，连接保持不代表业务服务持续可用。

WebSocket 业务 API 和事件说明见 [WebSocket](../websocket.md)，软件版基础部署见 [部署安装](./deploy.md)。

## 工作方式

一次连接的流程如下：

1. 客户端调用软件版中的业务云函数或云对象，服务端使用 `uniCloud.webSocketServer().signedURL()` 签发连接地址。
2. 客户端使用该地址连接网关的 `/ws`，网关验证 JWT 后建立连接。
3. 网关将连接、消息、断开和错误事件通过 HTTP POST 回调到软件版的 `/websocket`。
4. 软件版根据签名信息中的目标云函数或云对象名称，执行对应的 WebSocket 事件方法。
5. 业务代码通过 `uniCloud.webSocketServer().send()` 等方法调用网关 HTTP API，由网关向客户端发送消息或关闭连接。

网关与软件版可以部署在同一台服务器，也可以分开部署。客户端必须能访问网关的 WS/WSS 地址；软件版与网关之间需要双向 HTTP 连通。

本文以同机部署为例：

| 用途 | 示例地址 | 使用方 |
| --- | --- | --- |
| 网关客户端入口 | `wss://ws.example.com/ws` | 客户端 |
| 网关 HTTP API | `http://127.0.0.1:8080` | 软件版 |
| 软件版事件入口 | `http://127.0.0.1:7001/websocket` | 网关 |

`7001` 是示例中的软件版服务端口，多服务空间部署时应填写目标服务空间实际监听的端口。`/websocket` 是软件版内置事件入口，无需创建同名 URL 化云函数，也不要加 `/http` 前缀。

## 服务器部署@deploy

### 准备网关程序

WebSocket 网关以 Linux 可执行文件形式交付。如尚未取得部署文件，可通过[软件版专属 IM 客户群](https://im.dcloud.net.cn/#/?business_type=unicloud-software)咨询获取方式。

下文以可执行文件名为 `gateway` 为例。如果交付文件名称不同，请将其重命名为 `gateway`，或相应调整启动命令与 systemd 配置中的文件名。

将 `gateway` 和下文的 `config.yaml` 放在服务器的 `/opt/websocket-gateway` 目录。网关从**当前工作目录**读取 `config.yaml`，因此启动时必须切换到该目录，或通过进程管理器指定工作目录。

### 配置网关@config

在 `/opt/websocket-gateway/config.yaml` 写入以下配置。示例为单节点内存模式，无需 Redis：

```yaml
gateway:
  storage: memory
  hostname: ws-node-1

server:
  port: 8080
  maxMessageSize: 1048576
  maxReasonLength: 500
  maxBatchSize: 100
  shutdownBatchSize: 100
  shutdownBatchIntervalMs: 200
  auth:
    mode: signature
    secret: "REPLACE_WITH_GATEWAY_API_SECRET"

websocket:
  secret: "REPLACE_WITH_CLIENT_JWT_SECRET"
  heartbeatInterval: 30s
  heartbeatTimeout: 90s
  maxMessageSize: 524288

eventProxy:
  enabled: true
  endpoint: http://127.0.0.1:7001/websocket
  auth:
    mode: signature
    secret: "REPLACE_WITH_EVENT_CALLBACK_SECRET"
  maxConcurrency: 1000
  acquireTimeout: 10s
  idleConnTimeout: 90s

log:
  level: info
  file: ""

debug:
  pprof: false
  metrics: true
```

将三个 `REPLACE_WITH_...` 替换为分别生成的随机密钥，例如每次运行 `openssl rand -hex 32` 生成一个。保留这些值，后文需要填写到软件版配置中。`eventProxy.auth` 是嵌套对象，不要写成 `eventProxy.authMode` 或 `eventProxy.secret`。

如需使用 Redis 存储，将上方配置的 `gateway` 部分替换为以下内容，并在配置文件顶层增加 `redis` 部分（与 `gateway`、`server` 同级）：

```yaml
gateway:
  storage: redis
  hostname: ws-node-1

redis:
  addr: 10.0.0.10:6379
  password: "REPLACE_WITH_REDIS_PASSWORD"
  db: 0
  prefix: "ws:production:"
  poolSize: 200
  minIdleConns: 20
```

将 `addr`、`password` 替换为实际 Redis 地址和密码；Redis 未设置密码时，`password` 填 `""`。网关服务器必须能够连接该 Redis 实例。`memory` 模式不需要配置 Redis；`redis` 模式可用于单节点，也支持后续扩展到多节点，详见[多节点与 Redis](#redis)。

主要参数如下：

| 参数 | 说明 |
| --- | --- |
| `gateway.storage` | `memory` 为单节点内存模式，`redis` 用于多节点共享连接路由 |
| `gateway.hostname` | 网关节点标识，同一集群中的各节点必须不同 |
| `redis.addr` | Redis 地址，格式为 `主机:端口`，仅 `redis` 模式使用 |
| `redis.password` | Redis 密码，无密码时填空字符串 |
| `redis.db` | Redis 数据库编号，默认 `0` |
| `redis.prefix` | Redis key 前缀，默认 `ws:`；同一网关集群须一致，不同环境应分别设置 |
| `redis.poolSize` | Redis 连接池大小，示例为 `200` |
| `redis.minIdleConns` | Redis 最小空闲连接数，示例为 `20` |
| `server.port` | HTTP API 与 WebSocket 共用的监听端口 |
| `server.auth` | 软件版调用网关 HTTP API 的认证配置 |
| `websocket.secret` | 验证客户端连接 JWT 的签名密钥 |
| `websocket.heartbeatInterval` | 网关发送协议层 Ping 的间隔 |
| `websocket.heartbeatTimeout` | 连接心跳超时时间 |
| `websocket.maxMessageSize` | 客户端消息上限，单位字节，示例为 512KB |
| `server.maxMessageSize` | HTTP API 请求体上限，单位字节，示例为 1MB |
| `eventProxy.enabled` | 配合软件版时须设置为 `true`，用于转发业务事件 |
| `eventProxy.endpoint` | 目标服务空间的 HTTP 事件回调地址 |
| `eventProxy.auth` | 网关向软件版发送事件时使用的认证配置 |
| `eventProxy.maxConcurrency` | 回调最大并发数 |
| `eventProxy.acquireTimeout` | 等待回调并发名额的最长时间，超时事件会被丢弃 |
| `log.file` | 为空时日志输出到标准输出 |
| `debug.pprof` | 性能分析开关，生产环境建议关闭 |

HTTP API 与事件回调均支持 `none`、`token`、`signature` 三种认证模式。本文使用 `signature`：通过 `X-Signature` 传递请求体的 HMAC-SHA256 签名。`token` 模式通过 `X-API-Key` 传递固定密钥。客户端连接始终使用 JWT，与这两组 HTTP 认证分开配置。

### 启动与托管

先在前台启动，检查配置和端口：

```bash
cd /opt/websocket-gateway
chmod +x gateway
./gateway
```

在另一个终端检查：

```bash
curl http://127.0.0.1:8080/health
```

正常返回 `{"status":"ok"}`。健康检查通过仅表示网关进程可响应，仍需完成下文的软件版配置和端到端联调。

确认正常后停止前台进程。使用 systemd 的服务器可创建 `/etc/systemd/system/websocket-gateway.service`：

```ini
[Unit]
Description=uniCloud WebSocket Gateway
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/websocket-gateway
ExecStart=/opt/websocket-gateway/gateway
Restart=on-failure
RestartSec=3
LimitNOFILE=65535
TimeoutStopSec=120

[Install]
WantedBy=multi-user.target
```

启用服务并查看日志：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now websocket-gateway
sudo systemctl status websocket-gateway
sudo journalctl -u websocket-gateway -f
```

修改 `config.yaml` 后通过 `sudo systemctl restart websocket-gateway` 重启生效。网关重启会断开已有连接，客户端需实现重新获取签名地址和重连逻辑。

### 配置 WSS 反向代理@wss

生产环境可使用 Nginx 做反向代理，将公网 `wss://ws.example.com/ws` 转发到本机网关。将域名解析到服务器，准备该域名的证书，再在 Nginx 的 `http` 上下文中加入：

```nginx
server {
    listen 443 ssl;
    server_name ws.example.com;

    ssl_certificate /etc/nginx/certs/ws.example.com.pem;
    ssl_certificate_key /etc/nginx/certs/ws.example.com.key;

    location = /ws {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 120s;
        proxy_send_timeout 120s;
        proxy_buffering off;
    }

    location / {
        return 404;
    }
}
```

替换域名和证书路径，运行 `sudo nginx -t` 检查后通过 `sudo systemctl reload nginx` 加载配置。代理超时应大于心跳间隔。

公网仅开放所需的 WSS 端口；通过防火墙或安全组限制网关 `8080` 端口和软件版事件入口的访问来源，网关 HTTP API 留给软件版内网调用。HTTPS 页面应使用 `wss://`，小程序还需按平台要求配置合法的 WebSocket 域名。

## 与软件版配合使用@software

### 配置服务空间

在目标服务空间现有 `config.json` 中合并以下 `websocket` 字段，保留原有数据库、存储等配置：

```json
{
  "websocket": {
    "enabled": true,
    "authMode": "signature",
    "authSecret": "REPLACE_WITH_EVENT_CALLBACK_SECRET",
    "client": {
      "endpoint": "wss://ws.example.com/ws",
      "secret": "REPLACE_WITH_CLIENT_JWT_SECRET"
    },
    "gateway": {
      "endpoint": "http://127.0.0.1:8080",
      "authMode": "signature",
      "authSecret": "REPLACE_WITH_GATEWAY_API_SECRET"
    }
  }
}
```

配置对应关系如下，名称相近的配置不可混用：

| 软件版 `config.json` | 网关 `config.yaml` | 要求 |
| --- | --- | --- |
| `websocket.client.secret` | `websocket.secret` | 密钥相同，软件版签发 JWT，网关验签 |
| `websocket.gateway.authMode` | `server.auth.mode` | 认证模式相同 |
| `websocket.gateway.authSecret` | `server.auth.secret` | 密钥相同，用于软件版调用网关 API |
| `websocket.authMode` | `eventProxy.auth.mode` | 认证模式相同 |
| `websocket.authSecret` | `eventProxy.auth.secret` | 密钥相同，用于网关回调软件版 |
| `websocket.client.endpoint` | 网关对外 `/ws` 地址 | 使用客户端可访问的 `ws://` 或 `wss://` 地址 |
| `websocket.gateway.endpoint` | 网关 HTTP 服务地址 | 使用软件版可访问的 `http://` 或 `https://` 地址，不带 `/ws`、`/api` 后缀 |

网关 `eventProxy.endpoint` 反向指向软件版的 `/websocket`，也需要单独配置。跨服务器或容器部署时，`127.0.0.1` 仅指当前主机或容器，应改成实际可达的内网 IP、服务名或域名。

修改后重启软件版：

```bash
cd ${uniCloud_HOME}
./unicloud stop
./unicloud start
```

### 部署联调云函数

创建 `ws-demo` 云函数，在 `index.js` 中添加：

```javascript
// 普通调用时签发连接地址。正式业务应在此验证登录身份和权限。
exports.main = async function () {
  const ws = uniCloud.webSocketServer()
  return { url: await ws.signedURL('ws-demo', {}, 300) }
}

exports.onWebsocketConnection = async function (event) {
  console.log('WebSocket connected:', event.connectionId)
}

exports.onWebsocketMessage = async function (event) {
  const ws = uniCloud.webSocketServer()
  await ws.send(event.connectionId, `收到消息：${event.payload}`)
}

exports.onWebsocketDisConnection = function (event) {
  console.log('WebSocket disconnected:', event.connectionId)
}

exports.onWebsocketError = function (event) {
  console.error('WebSocket error:', event.connectionId, event.errorMessage)
}
```

按[部署程序包](./deploy.md#deploy-code)将云函数部署到该服务空间。`signedURL()` 的第一个参数必须与实际部署的云函数名称一致；第三个参数为签名有效期，单位秒。客户端获取连接地址即可，无需也不应持有上述三组服务端密钥。

### 客户端连接并验证

在已配置软件版服务空间的 uni-app 客户端中执行：

```javascript
const { result } = await uniCloud.callFunction({ name: 'ws-demo' })
const socket = uni.connectSocket({ url: result.url })
let heartbeatTimer

socket.onOpen(() => {
  socket.send({ data: 'hello' })
  heartbeatTimer = setInterval(() => {
    socket.send({ data: JSON.stringify({ type: 'ping' }) })
  }, 30000)
})

socket.onMessage(({ data }) => {
  // 心跳响应 {"type":"pong"} 可按业务需要过滤。
  console.log('收到服务端消息：', data)
})

socket.onClose(() => clearInterval(heartbeatTimer))
socket.onError((error) => {
  clearInterval(heartbeatTimer)
  console.error('WebSocket error:', error)
})
```

客户端收到 `收到消息：hello`，且软件版输出连接日志，说明签发地址、建立连接、事件回调、调用网关 API 及消息下发均已连通。此示例不包含自动重连；正式业务应增加退避重连策略，连接地址过期时重新向业务服务申请。

云对象也可处理 WebSocket 事件，对应方法为 `_onWebsocketConnection`、`_onWebsocketMessage`、`_onWebsocketDisConnection` 和 `_onWebsocketError`。WebSocket 事件不会执行云对象的 `_before`、`_after`，需要的鉴权与业务检查应在签发地址及事件处理逻辑中完成。详见 [WebSocket](../websocket.md)。

## 多节点与 Redis@redis

单节点使用 `memory` 模式即可；多个网关实例需使用 `redis` 模式，通过 Redis 共享连接路由并转发跨节点消息。配置示例及参数说明见[配置网关](#config)。各节点连接同一 Redis、使用相同的 `db`、`prefix` 和三组认证密钥，但 `gateway.hostname` 必须唯一。不同环境使用不同的 Redis key 前缀。网关的 Redis 配置与软件版自身的 Redis 配置分别管理。

在网关前增加支持 WebSocket Upgrade 的负载均衡，将客户端入口和软件版的网关 API 地址指向对应的负载均衡入口。已建立的连接由接入节点维护，Redis 不会保存 TCP 连接；节点退出或重启后，客户端仍需重连。

## 常见问题@faq

| 现象 | 检查项 |
| --- | --- |
| 网关启动提示找不到 `config.yaml` | 检查当前工作目录或 systemd 的 `WorkingDirectory` |
| 客户端握手返回 401 | 检查签名地址是否过期，`websocket.client.secret` 与网关 `websocket.secret` 是否一致，以及服务器时间是否正确 |
| 反向代理返回 400、502 或无法升级连接 | 检查网关进程、代理上游地址、`/ws` 路径及 Upgrade 请求头 |
| 能连接但云函数没有收到事件 | 检查 `eventProxy.enabled`、事件入口可达性、目标服务空间端口、回调认证密钥和目标云函数是否已部署 |
| 软件版报告 WebSocket 未启用 | 检查实际服务空间的 `websocket.enabled`，修改配置后重启软件版 |
| 事件回调返回认证错误 | 检查网关 `eventProxy.auth` 与软件版 `websocket.authMode/authSecret` |
| 云函数收到消息，但调用 `send()` 失败 | 检查软件版到网关的 HTTP 连通性、`gateway.endpoint` 和网关 API 认证配置 |
| 连接周期性断开 | 检查心跳、代理及负载均衡的空闲超时设置 |
| Redis 模式启动失败或跨节点推送失败 | 检查 Redis 网络、密码、`db`、`prefix` 是否一致，节点标识是否重复 |

排查时同时查看网关日志与软件版日志；`/health` 正常不能替代完整的消息收发测试。
