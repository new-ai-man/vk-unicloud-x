# 运行 - 微信小程序@cli-launch-mp-weixin

通过 CLI 将 uni-app x 项目运行到微信小程序。

> **适用平台**：uni-app x 目前仅支持微信小程序（`mp-weixin`）。平台对照见 [CLI 概述](README.md#project-platform)。

## launch mp-weixin@launch-mp-weixin

```shell
cli launch mp-weixin --help
```

| 参数 | 说明 |
| --- | --- |
| `--help` | 查看命令帮助 |
| `--project` | 必填，项目绝对路径 |
| `--compile` | 编译模式运行（只编译代码），取值 `true` 或 `false` |
| `--runtime-log` | 回显运行时日志，取值 `true` 或 `false` |
| `--continue-on-error` | 编译出错后继续运行，取值 `true` 或 `false` |
| `--pagePath` / `--pageQuery` | 指定运行页面及查询参数 |

```shell
# 运行到微信小程序
cli launch mp-weixin --project 项目绝对路径

# 编译模式
cli launch mp-weixin --project 项目绝对路径 --compile true

# 回显运行时日志
cli launch mp-weixin --project 项目绝对路径 --runtime-log true
```

> 需要先安装并配置微信开发者工具路径，详见 [设置](../getting-started/setting.md)。
