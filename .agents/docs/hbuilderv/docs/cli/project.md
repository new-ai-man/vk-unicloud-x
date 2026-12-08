# 项目操作@cli-project

通过 CLI 导入（打开）、关闭项目，以及列举已导入的项目。

> **注意**：`cli project` 管理的是 **CLI 自身的项目列表**，与 IDE 中打开的项目无关。通过 CLI 导入项目不会在 IDE 中打开，也不会影响 IDE 已经打开的项目。

## 列举项目列表@list

```shell
cli project list
```

列出 CLI 中已导入的项目。

## 导入项目@open

```shell
cli project open --path 项目路径
```

| 参数 | 说明 |
| --- | --- |
| `--path` | 项目路径，支持绝对路径 |

## 关闭项目@close

```shell
cli project close --path 项目路径
```

| 参数 | 说明 |
| --- | --- |
| `--path` | 项目路径，支持绝对路径 |

> 运行、发行等命令中的 `--project` 需传入项目绝对路径。
