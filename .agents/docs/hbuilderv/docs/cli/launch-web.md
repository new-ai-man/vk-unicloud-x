# 运行 - 网站@cli-launch-web

通过 CLI 将 uni-app x 项目运行到 Web 或手机 H5。

> **适用平台**：`web`。平台对照见 [CLI 概述](README.md#project-platform)。

## launch web@launch-web

```shell
cli launch web --help
```

| 参数 | 说明 |
| --- | --- |
| `--help` | 查看命令帮助 |
| `--project` | 必填，项目绝对路径 |
| `--browser` | 浏览器类型，固定为 `Chrome` |
| `--compile` | 编译模式运行（只编译代码），取值 `true` 或 `false` |
| `--continue-on-error` | 编译出错后继续运行，取值 `true` 或 `false` |
| `--pagePath` / `--pageQuery` | 指定运行页面及查询参数 |

```shell
# 运行到 Web
cli launch web --project 项目绝对路径

# 指定浏览器
cli launch web --project 项目绝对路径 --browser Chrome

# 只编译，不启动浏览器
cli launch web --project 项目绝对路径 --compile true
```

> 若日志提示「未检测到 Chrome 浏览器」，表示编译已成功但未配置浏览器路径，可在 HBuilder V 的 **设置 → 运行配置** 中配置浏览器路径，或手动打开日志中的地址。

## 常见问题@faq

* **页面空白**：查看编译错误与浏览器控制台报错。

更多问题见 [常见问题](../faq/README.md)。
