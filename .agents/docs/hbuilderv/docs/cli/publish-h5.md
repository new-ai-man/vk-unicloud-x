# 发行 - Web / H5@cli-publish-h5

通过 CLI 将 uni-app x 项目发行到 Web / H5，支持编译以及上传到 uniCloud 前端网页托管。

> **适用平台**：`web`。平台对照见 [CLI 概述](README.md#project-platform)。

## publish h5@h5

```shell
cli publish h5 --project 项目绝对路径
```

| 参数 | 说明 |
| --- | --- |
| `--project` | 必填，项目绝对路径 |
| `--webDomain` | 网站域名（发行类型为 H5 时可配置） |
| `--webTitle` | 网站标题（发行类型为 H5 时可配置，不指定默认为项目名称） |
| `--sourceMap` | 是否生成 SourceMap |
| `--ssr` | SSR 发行，值为 `true` 时使用，默认 `false` |
| `--webHosting` | 前端网页托管，值为 `true` 时使用，默认 `false` |
| `--provider` | uniCloud 服务商代号，如 `aliyun`、`alipay`、`tcb` |
| `--spaceId` | uniCloud 云空间 id |

```shell
# 仅编译到 H5，不上传前端网页托管
cli publish h5 --project 项目绝对路径

# 编译到 H5，并上传到前端网页托管
cli publish h5 --project 项目绝对路径 --webHosting true --provider aliyun --spaceId xxxxxxx

# 自定义网站域名和标题
cli publish h5 --project 项目绝对路径 --webDomain 域名地址 --webTitle 网站标题

# SSR 发行
cli publish h5 --project 项目绝对路径 --ssr true
```

> 使用 CLI 上传文件到前端网页托管时，如果云端已存在同名文件，会使用本地文件覆盖云端文件。

**扩展阅读：**

- [前端网页托管功能详情](https://uniapp.dcloud.io/uniCloud/hosting)
