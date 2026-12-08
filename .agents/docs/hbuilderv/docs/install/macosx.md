# macOS 安装@macosx-install

## 系统要求@requirements

| 项目 | 要求 |
| --- | --- |
| 操作系统 | macOS 11（Big Sur）及以上 |
| 芯片 | 支持 Intel 与 Apple Silicon（M 系列） |
| 内存 | 建议 8 GB 及以上 |
| 磁盘空间 | 建议预留 2 GB 以上（不含项目与依赖） |

## 下载@download

请前往 [HBuilder V 官网](https://www.dcloud.io/hbuilderv.html) 下载 macOS 版安装包（`.dmg` 磁盘映像），并按机型选择 Intel 或 Apple Silicon 版本。

> 请仅通过官方渠道下载；具体的文件名与版本号以官网为准。

## 安装步骤@install

1. 双击下载好的 `.dmg` 文件，打开磁盘映像。
2. 将 **HBuilder V** 图标拖入 **应用程序**（Applications）文件夹。
3. 在 **启动台** 或 **应用程序** 中点击 HBuilder V 启动。
4. 首次打开时，如果系统提示无法验证开发者，请参考下方[常见问题](#faq)处理。

## 首次启动@first-launch

1. 首次启动会自动初始化，随后进入欢迎页。
2. 打开已有项目或新建 uni-app x 项目，即可开始开发。

## 更新与卸载@update-uninstall

* **更新**：下载新版本后覆盖 **应用程序** 中的旧版本即可；也支持在应用内检查更新。
* **卸载**：退出 HBuilder V，在 **应用程序** 中将其拖入废纸篓。

> 卸载不会删除用户配置目录（`~/Library/Application Support/HBuilderV` 和 `~/.hbuilderv`）中的设置、插件与缓存；如需彻底清理，可手动删除上述目录。

## 常见问题@faq

* **提示“无法打开，因为 Apple 无法检查其是否包含恶意软件”**：在 **系统设置** > **隐私与安全性** 中，找到被阻止的 HBuilder V，点击 **仍要打开**，然后重新启动应用。
* **提示应用已损坏**：确认安装包来源可靠后，重新下载安装包；仍无法打开时，可在 **隐私与安全性** 中允许打开。
* **Apple Silicon 机型运行异常**：确认下载的是 Apple Silicon 版本；必要时通过 Rosetta 运行 x64 版本。
* **无法访问项目目录**：在 **系统设置** > **隐私与安全性** 中为 HBuilder V 授予文件访问权限。
