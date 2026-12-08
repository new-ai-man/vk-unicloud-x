# 获取设备列表@cli-devices

通过 CLI 获取可用的设备列表，常用于配合 `--deviceId` 指定运行、日志、截图的目标设备。

## 命令说明@usage

```shell
cli devices list --help
```

| 参数 | 说明 |
| --- | --- |
| `--help` | 显示命令帮助 |
| `--platform` | 设备类型，取值 `android`、`ios-iPhone`、`ios-simulator`、`app-harmony`，默认 `android` |
| `--json` | 以 JSON 输出结果，便于脚本解析 |

## 使用示例@example

```shell
# 获取 Android 设备列表（默认）
cli devices list

# 获取 iPhone 设备列表
cli devices list --platform ios-iPhone

# 获取 iOS 模拟器列表
cli devices list --platform ios-simulator

# 获取鸿蒙 App 设备列表
cli devices list --platform app-harmony
```
