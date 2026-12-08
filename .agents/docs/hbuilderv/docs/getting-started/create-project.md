# 新建项目@create-project

HBuilder V 目前仅支持创建蒸汽模式（Vapor）的 uni-app x 项目，创建后即可直接运行到浏览器、App、小程序等平台。

## 打开新建向导@open-wizard

* **菜单**：**文件** > **新建 uni-app x 项目**；
* **命令面板**：按 `Ctrl+Shift+P`（macOS 为 `⇧⌘P`）打开命令面板，执行 **新建 uni-app x 项目**；
* **资源管理器**：未打开任何文件夹时，资源管理器的欢迎内容中会显示 **新建 uni-app x 项目** 入口。

  ![](https://web-ext-storage.dcloud.net.cn/doc/hv/zh/getting-started/create-project/new_project_main.gif)

## 创建完成后@after-create

![](https://web-ext-storage.dcloud.net.cn/doc/hv/zh/getting-started/create-project/info_box.png)#{.zooming width="360px"}

* 创建完成后会弹窗提示是否打开项目，可以选择是否在新窗口中打开。
* 项目在工作区中打开后，可以按 [运行](../run/README.md) 中的说明直接运行；
* 在资源管理器中右键文件夹，可以 **新建 uni-app x 页面**；右键 `components` 目录可以 **新建 uni-app x 组件**；
* 包名、证书、图标等应用信息在 `manifest.json` 中维护，详见 [发行](../publish/README.md)。
