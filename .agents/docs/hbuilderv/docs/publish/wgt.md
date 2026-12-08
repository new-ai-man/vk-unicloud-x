# Wgt 包@publish-wgt

Wgt 包是 App 的应用资源包，常用于 App 热更新：把新版本的前端资源打包为 `.wgt` 文件，App 在线下载后即可更新，无需重新安装安装包。

## 制作 Wgt 包@make

1. 打开 **发行** 菜单，选择 **App-制作应用Wgt包**；
2. 等待编译完成，生成 `.wgt` 资源包。

![](https://web-ext-storage.dcloud.net.cn/doc/hv/zh/publish/wgt/wgt_ui.png)

## 使用场景@scenarios

* **App 热更新**：配合升级中心等方案，把 Wgt 包下发给 App；
* **资源备份**：保存某个版本的前端资源，便于回滚。

> Wgt 包只包含应用资源，不包含原生层；热更新时要求 App 原生层版本兼容。如果新版本修改了原生层配置（原生插件、三方 SDK、权限等），需要重新打包安装包。

## 解压 Wgt 包@decompress

需要查看 Wgt 包内容时，可以执行 **解压 WGT 包** 命令，把资源解压到指定目录。

## 常见问题@faq

* **热更新不生效**：检查 App 原生层版本是否兼容，以及 `manifest.json` 中的版本号配置。
* **Wgt 包安装报错**：确认下载的 Wgt 包完整、版本号高于当前版本。

更多问题见 [常见问题](../faq/README.md)。
