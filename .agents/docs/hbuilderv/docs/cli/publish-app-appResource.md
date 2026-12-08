# 发行 - App 生成本地打包资源@cli-publish-appResource

通过 CLI 生成 App 本地打包所需的资源，用于在 Android/iOS 原生工程中集成。

> **适用平台**：`app-android` / `app-ios` / `app-harmony`。平台对照见 [CLI 概述](README.md#project-platform)。

## publish appResource@appResource

```shell
cli publish <platform> --type appResource --project 项目绝对路径
```

| 参数 | 说明 |
| --- | --- |
| `--platform` | 必填，目标平台，取值 `app-android`、`app-ios`、`app-harmony` |
| `--type` | 必填，取值 `appResource`，表示生成本地打包 App 资源 |
| `--project` | 必填，项目绝对路径 |

```shell
# 生成 Android 本地打包 App 资源
cli publish app-android --type appResource --project 项目绝对路径

# 生成 iOS 本地打包 App 资源
cli publish app-ios --type appResource --project 项目绝对路径

# 生成鸿蒙本地打包 App 资源
cli publish app-harmony --type appResource --project 项目绝对路径
```

> 资源默认生成在项目下的 `unpackage/dist` 目录，具体路径以命令输出为准。
