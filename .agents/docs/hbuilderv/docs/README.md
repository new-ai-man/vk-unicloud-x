# HBuilder V 简介@introduction

`HBuilder V` 是内核基于 VS Code，专为 uni-app x（蒸汽模式）跨端开发而生的新一代 IDE。简称 `HV`。

## 产品特点@features

* **开箱即用的 AI 开发支持**：集成 [uni-agent](https://uniapp.dcloud.net.cn/ai/)，支持代码生成、问题解答、项目分析与多步骤任务。
* **高效的 uni-app x 跨端开发支持**：uni-app x 项目的运行与发行、语言服务、新建项目、`manifest.json` 可视化编辑等能力开箱即用。
* **完美兼容 VS Code 插件生态**：插件市场基于 Open VSX，可安装语言、主题、工具类插件，详见 [插件安装](getting-started/pluginsinstall.md)。

## FAQ
- 为什么不是vscode插件

vscode的插件API并不足以满足需求。
比如同时运行多个平台，在底部开一排控制台，这功能插件API就做不了，只能改源码。
还有各处弹出的界面，比如运行、打包，以及uni-agent，大量的功能需求，用vscode插件无法实现。只能整体二开。

- HBuilder X 还维护吗？

会并版维护。