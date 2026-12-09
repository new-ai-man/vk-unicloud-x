# Introduction

uvx-ui is a cross-platform UI library for uni-app x, written with UTS and UVue. On App it renders natively, and the same component code runs on Android, iOS, HarmonyOS, Web and WeChat Mini Program.

## Highlights

- **Native rendering**: App does not rely on a WebView and keeps the native rendering model of uni-app x.
- **UTS types**: props, events and public methods have explicit types, so problems surface at compile time.
- **Vapor first**: Vue Vapor is the primary runtime, with conditional compilation for non-Vapor projects.
- **Cross-platform components**: the source contains 101 components covering basic, form, data, feedback, layout and navigation scenarios.
- **Theme support**: built-in light and dark themes with runtime switching.
- **Internationalization**: built-in Simplified Chinese, Traditional Chinese and English packs, and business projects can override entries.
- **easycom**: once `pages.json` is configured, components can be used without importing them one by one.

Minimum HBuilderX versions and platform differences vary by component. Always check the compatibility table in the component document.

## Where to start

For a first integration, read in this order:

1. [Install](/guide/install): install from the DCloud plugin market and configure global styles and locales.
2. [Quick start](/guide/quickstart): create the first page with uvx-ui.
3. [Configuration](/guide/config): font size, popup base z-index and language.
4. [Theme & styles](/guide/theme): light and dark themes, brand colors and runtime switching.
5. [Notes](/guide/notes): cross-platform constraints in uni-app x.

To find a specific component, go to the [component overview](/components/intro).

## Relationship with uv-ui

uvx-ui continues the component system and design experience of uv-ui, but it is not a direct port of Vue components. Components were rebuilt for UTS types, UVue native rendering and uni-app x platform capabilities. This site is the source of truth.

The `uv` in the name comes from uv-ui, and `x` stands for uni-app x.

## License

uvx-ui is released under the MIT license and can be used in personal or commercial projects. You still need to follow the rules of the target platforms, third-party services and applicable laws.

## Credits

- [uni-app x](https://doc.dcloud.net.cn/uni-app-x/) and the DCloud team
- [Vue.js](https://cn.vuejs.org/)
- [uView](https://v1.uviewui.com/) and the [uv-ui](https://www.uvui.cn/) ecosystem
