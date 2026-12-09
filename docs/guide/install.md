# 安装

本章说明如何通过 DCloud 插件市场把 uvx-ui 接入现有 uni-app x 项目。完成入口安装和 easycom 配置后，组件可直接在模板中使用。

## 准备工作

接入前请确认：

- 项目是使用 Vue 3 的 uni-app x 项目；
- HBuilderX 已安装 sass/scss 编译插件；
- 开发工具版本满足所用组件文档标注的最低要求。

## 1. 从插件市场安装

访问 [插件市场](https://ext.dcloud.net.cn/plugin?name=uvx-ui)，点击“使用 HBuilderX 导入插件”，选择目标 uni-app x 项目完成安装。

uvx-ui 依赖 `uvx-tools`。导入时如有依赖安装提示，请按照 HBuilderX 的提示一并安装。不要单独下载或复制某个组件目录。

## 2. 配置 easycom

在项目根目录的 `pages.json` 中开启自动扫描，并添加 `uvx-*` 组件映射：

```json
{
   "easycom": {
      "autoscan": true,
      "custom": {
         "^uvx-(.*)": "@/uni_modules/uvx-ui/components/uvx-$1/uvx-$1.uvue"
      }
   },
   "pages": []
}
```

以上映射与 uvx-ui 示例工程一致。已有 `pages.json` 时，只合并 `easycom` 节点，不要覆盖原有 `pages`、`globalStyle` 和分包配置。

配置完成后，`uvx-button` 会自动解析到对应组件文件，无需在页面中单独导入。

## 3. 引入主题与公共样式

在项目根目录的 `uni.scss` 中引入主题变量：

```scss
@import "@/uni_modules/uvx-ui/theme.scss";
```

在 `App.uvue` 中引入组件库公共样式。多行省略、细边框和主题 CSS 变量等工具类依赖此入口：

```vue
<style lang="scss">
@import "@/uni_modules/uvx-ui/index.scss";
</style>
```

## 4. 覆盖组件文案（可选）

内置语言包已经覆盖组件运行时文案，不需要在项目根目录创建 `locales/`。需要自定义时，在 `main.uts` 安装后调用 `appendLocale`：

```uts
import { appendLocale } from "@/uni_modules/uvx-ui";

appendLocale("zh-cn", [
   ["确认", "立即提交"],
   ["取消", "返回"]
]);

appendLocale("en", [
   ["确认", "Submit"],
   ["取消", "Back"]
]);
```

词条是 `[原文, 译文]` 二维字符串数组，业务词条会覆盖内置语言包中的同名项。不要在项目根目录创建 `locales/`，入口不再读取它。

## 5. 安装入口插件

在 `main.uts` 中安装 uvx-ui：

```uts
import App from "./App.uvue";
import { createSSRApp } from "vue";
import uvxui from "@/uni_modules/uvx-ui";

export function createApp() {
   const app = createSSRApp(App);
   app.use(uvxui);
   return { app };
}
```

安装过程会初始化主题、读取已保存的字号、注册内置语言包，并把 `$uvx` 工具对象挂载到应用全局属性。

## 6. 验证安装

在任意已注册的 `.uvue` 页面中直接使用组件：

```vue
<template>
   <uvx-page>
      <uvx-button type="primary" text="uvx-ui 已安装"></uvx-button>
   </uvx-page>
</template>
```

组件能正常显示即表示 easycom、入口插件和样式均已生效。

## 常见问题

| 现象 | 检查项 |
| --- | --- |
| 找不到 `uvx-*` 组件 | 确认 uvx-ui 已从插件市场导入，检查 `pages.json` 中的 `easycom.custom` 映射，然后重新编译项目 |
| 组件文案没有切换 | 确认 `setLocale` 使用 `zh-cn`、`zh-tw` 或 `en`，不要传 `zh-Hans` / `zh-Hant` |
| SCSS 编译失败 | 在 HBuilderX 插件市场安装或更新 sass/scss 编译插件 |
| 工具类或主题变量不生效 | 确认 `App.uvue` 已引入 `uvx-ui/index.scss` |
| 找不到原生工具模块 | 重新从插件市场导入 uvx-ui，并按 HBuilderX 提示安装 `uvx-tools` |

下一步阅读[快速上手](/guide/quickstart)，创建一个完整页面。
