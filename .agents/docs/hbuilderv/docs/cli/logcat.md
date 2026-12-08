# 运行日志@cli-logcat

通过 CLI 查看 uni-app x 项目的运行日志。

## 通用参数@common

| 参数 | 说明 |
| --- | --- |
| `--help` | 查看命令帮助 |
| `--project` | 项目绝对路径 |
| `--mode` | 日志模式，取值 `full`、`lastBuild`、`prevBuild`，默认 `prevBuild` |

## 运行日志 - 手机或模拟器@app

> **适用平台**：`app-android` / `app-ios` / `app-harmony`。

```shell
# Android
cli logcat app-android --project 项目绝对路径
cli logcat app-android --project 项目绝对路径 --deviceId 设备序列号 --mode full

# iOS（真机 / 模拟器）
cli logcat app-ios --project 项目绝对路径
cli logcat app-ios --project 项目绝对路径 --iosTarget simulator

# 鸿蒙
cli logcat app-harmony --project 项目绝对路径
```

| 参数 | 说明 |
| --- | --- |
| `--deviceId` | 指定设备序列号，默认使用第一台设备，可通过 [设备列表](devices.md) 获取 |
| `--iosTarget` | 仅 `app-ios`，取值 `device`（默认）或 `simulator` |

## 运行日志 - 网站@web

> **适用平台**：`web`。

```shell
cli logcat web --project 项目绝对路径
cli logcat web --project 项目绝对路径 --browser Chrome --mode full
```

| 参数 | 说明 |
| --- | --- |
| `--browser` | 浏览器类型，固定为 `Chrome` |

## 运行日志 - 微信小程序@mp-weixin

> **适用平台**：uni-app x 目前仅支持微信小程序（`mp-weixin`）。

```shell
cli logcat mp-weixin --project 项目绝对路径
```

## 运行日志 - uniCloud@unicloud

```shell
cli logcat unicloud --project 项目绝对路径
```
