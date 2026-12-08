# 账号登录@cli-account

通过 CLI 查看登录状态、登录与退出 DCloud 账号。云打包、发行到小程序、uniCloud 操作等命令需要 CLI 处于登录状态。

> **注意**：账号同步是**单向**的。
> * **IDE → CLI**：在 HBuilder V 中登录 / 登出会同步到 CLI——IDE 会把账号写入 CLI 的登录凭据，CLI 下次启动即为已登录；CLI 正在运行时也会同步更新登录状态；
> * **CLI → IDE**：`cli user login` / `cli user logout` 只作用于 CLI 自身，不会改变 IDE 中的账号。

## 查看当前账号@info

```shell
cli user info
```

返回 CLI 当前登录的账号信息，不影响 IDE。

## 登录账号@login

```shell
cli user login --username <账号> [--password <密码>]
```

登录成功后返回 `0:user login:OK`。

| 参数 | 说明 |
| --- | --- |
| `--username` | 登录账号 |
| `--password` | 登录密码；部分环境下会改为在界面中完成授权登录，可省略 |

> HBuilder V 使用 DCloud 账号体系；CLI 的登录凭据保存在 CLI 自己的凭据目录中，既可由 CLI 登录写入，也会随 IDE 登录 / 登出同步更新。

## 退出登录@logout

```shell
cli user logout
```

退出成功后返回 `0:user logout:OK`。
