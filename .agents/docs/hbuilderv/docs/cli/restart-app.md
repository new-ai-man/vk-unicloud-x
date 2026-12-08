# 重启应用@cli-restart-app

通过 CLI 重启设备上正在运行的 App。该命令常与 [蒸汽模式 DevTools](devtools.md) 配合，用于在调试会话断开后重新拉起应用。

> **适用平台**：`app-android` / `app-ios` / `app-harmony`。

## restart app@restart-app

```shell
cli restart app --project 项目绝对路径 --deviceId 设备序列号
```

| 参数 | 说明 |
| --- | --- |
| `--project` | 项目绝对路径 |
| `--deviceId` | 设备序列号，可通过 [设备列表](devices.md) 获取 |
| `--debug` | 以调试模式重启，取值 `true` 或 `false` |
| `--devtools_info` | 传给应用的 DevTools 运行时信息（JSON），通常由 DevTools 会话 `start` / `status` 返回 |

> `--devtools_info` 含认证 Token，仅用于本次调试，请勿写入日志、文档或持久化配置。
