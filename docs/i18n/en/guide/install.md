# Install

This chapter explains how to add uvx-ui to an existing uni-app x project from the DCloud plugin market. After installing the entry plugin and configuring easycom, components can be used directly in templates.

## Before you start

Confirm that:

- the project is a uni-app x project using Vue 3;
- HBuilderX has the sass/scss compiler plugin installed;
- the tool version meets the minimum required by the component documents you use.

## 1. Install from the plugin market

Open the [plugin market](https://ext.dcloud.net.cn/plugin?name=uvx-ui), choose "Import plugin with HBuilderX", and select the target uni-app x project.

uvx-ui depends on `uvx-tools`. If HBuilderX asks to install dependencies, accept them. Do not download or copy a single component directory manually.

## 2. Configure easycom

Enable automatic scanning in `pages.json` and add the `uvx-*` mapping:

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

This matches the uvx-ui example project. If `pages.json` already exists, merge only the `easycom` node; do not overwrite `pages`, `globalStyle` or subpackage settings.

After that, `uvx-button` resolves automatically and does not need an import in each page.

## 3. Import theme and shared styles

Import the theme variables in the project root `uni.scss`:

```scss
@import "@/uni_modules/uvx-ui/theme.scss";
```

Import the shared component styles in `App.uvue`. Utility classes such as line clamping, hairlines and theme CSS variables depend on this entry:

```vue
<style lang="scss">
@import "@/uni_modules/uvx-ui/index.scss";
</style>
```

## 4. Override component text (optional)

Built-in locale packs already cover component runtime text. Do not create a `locales/` directory in the project root. To override entries, call `appendLocale` after installing uvx-ui in `main.uts`:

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

Entries are `[source, translation]` string pairs. Business entries override entries with the same name in the built-in packs.

## 5. Install the entry plugin

Install uvx-ui in `main.uts`:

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

Installation initializes the theme, restores the saved font size, registers the built-in locale packs and mounts the `$uvx` utility object on the app.

## 6. Verify

Use a component in any registered `.uvue` page:

```vue
<template>
   <uvx-page>
      <uvx-button type="primary" text="uvx-ui is installed"></uvx-button>
   </uvx-page>
</template>
```

If the component renders, easycom, the entry plugin and styles are all working.

## Troubleshooting

| Symptom | Checks |
| --- | --- |
| `uvx-*` component not found | Confirm uvx-ui was imported from the plugin market, check `easycom.custom` in `pages.json`, then rebuild |
| Component text does not switch | Pass `zh-cn`, `zh-tw` or `en` to `setLocale`, not `zh-Hans` / `zh-Hant` |
| SCSS compilation fails | Install or update the sass/scss compiler plugin in HBuilderX |
| Utility classes or theme variables do not work | Confirm `App.uvue` imports `uvx-ui/index.scss` |
| Native utility module not found | Import uvx-ui again from the plugin market and install `uvx-tools` when prompted |

Next: [Quick start](/guide/quickstart).
