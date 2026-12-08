# 配置项操作@cli-config

通过 CLI 读取或设置配置项，适合在持续集成等自动化场景中预先写入运行、发行所需配置。

> **注意**：`cli config` 的读写只作用于 CLI 自身，**不会改变 IDE 的设置**。
> 执行命令前，请先执行 `cli open`。

## 获取配置项@get

```shell
cli config get --key <配置项Key>
```

| 参数 | 说明 |
| --- | --- |
| `--key` | 配置项的 Key |

示例：

```shell
cli config get --key uts-development-android.gradleHome
```

## 设置配置项@set

```shell
cli config set --key <配置项Key> --value <配置项值> [--type <值类型>]
```

| 参数 | 说明 |
| --- | --- |
| `--key` | 配置项的 Key |
| `--value` | 需要设置的配置项值 |
| `--type` | 配置项的值类型，可选 `number`、`boolean`、`string`，不填默认为 `string` |

示例：

```shell
# 设置字符串配置项
cli config set --key uts-development-android.gradleHome --value <gradle 可执行文件路径>

# 设置数字配置项
cli config set --key editor.fontSize --value 16 --type number

# 设置布尔配置项
cli config set --key editor.wordWrap --value true --type boolean
```
