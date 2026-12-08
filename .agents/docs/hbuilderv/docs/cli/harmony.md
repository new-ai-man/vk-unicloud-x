# 鸿蒙本地打包@cli-harmony

通过 CLI 对鸿蒙平台进行本地打包，以及生成本地打包 App 资源。

> **适用平台**：`app-harmony`。平台对照见 [CLI 概述](README.md#project-platform)。

## pack app-harmony - 本地打包@pack-app-harmony

```shell
cli pack app-harmony --help
```

| 参数 | 说明 |
| --- | --- |
| `--help` | 查看命令帮助 |
| `--project` | 必填，项目绝对路径 |
| `--appName` | 应用名称 |
| `--versionName` | 版本名 |
| `--versionCode` | 版本号 |
| `--renderTarget` | 渲染目标 |

```shell
cli pack app-harmony --project 项目绝对路径
```

## publish app-harmony - 生成本地打包资源@publish-app-harmony

```shell
cli publish app-harmony --type appResource --project 项目绝对路径
```

| 参数 | 说明 |
| --- | --- |
| `--type` | 必填，取值 `appResource`，表示生成 App 资源 |
| `--project` | 必填，项目绝对路径 |

```shell
# 生成本地打包 App 资源
cli publish app-harmony --type appResource --project 项目绝对路径
```
