# Theme & styles

uvx-ui provides light, dark and brand colors through reactive theme state and CSS variables. The entry plugin initializes the theme, and `uvx-page` applies the theme class to the page root.

## Default behavior

Theme initialization runs when the library is installed:

| Platform | Initial theme and listeners |
| --- | --- |
| App | Reads the app theme; when it is `auto`, follows the system and listens for system and app changes |
| Web | Reads the host theme and falls back to light; toggles the `dark` class on the page root |
| WeChat Mini Program | Reads the host theme and listens for host changes |

When `uvx-page` is the page root, it adds `.uvx-light` or `.uvx-dark` automatically. Components then read `--uvx-*` variables from that scope.

```vue
<template>
   <uvx-page>
      <uvx-text type="main" text="Text follows the theme"></uvx-text>
   </uvx-page>
</template>
```

## Switch theme manually

`setTheme` sets a theme, and `toggleTheme` switches between light and dark:

```vue
<template>
   <uvx-page>
      <uvx-text
         type="content"
         :text="isDark ? 'Dark mode' : 'Light mode'"
      ></uvx-text>
      <uvx-button text="Toggle theme" @click="toggleTheme"></uvx-button>
   </uvx-page>
</template>

<script setup lang="uts">
import {
   isDark,
   setTheme,
   toggleTheme,
} from "@/uni_modules/uvx-ui";

const useLightTheme = (): void => {
   setTheme("light");
};
</script>
```

On App, setting a theme manually exits auto-follow mode.

## Follow the system on App

`setIsAuto` toggles auto-follow on App only. It is a toggle and does not take a boolean argument:

```uts
// #ifdef APP
import { isAuto, setIsAuto } from "@/uni_modules/uvx-ui";

const toggleAutoTheme = (): void => {
   setIsAuto();
   console.log(isAuto.value);
};
// #endif
```

## Custom colors at runtime

Override CSS variables inside a theme scope to affect only the current page or a region:

```vue
<template>
   <uvx-page>
      <view class="brand-theme">
         <uvx-button type="primary" text="Brand button"></uvx-button>
         <uvx-text type="content" text="Scoped theme content"></uvx-text>
      </view>
   </uvx-page>
</template>

<style>
.brand-theme {
   --uvx-primary: #007a5a;
   --uvx-text-content: #334155;
   --uvx-border: #cbd5e1;
}
</style>
```

Common variables:

| Type | CSS variables |
| --- | --- |
| Page and containers | `--uvx-page`, `--uvx-container`, `--uvx-hover` |
| Text | `--uvx-text-main`, `--uvx-text-content`, `--uvx-text-tips`, `--uvx-text-placeholder` |
| Status colors | `--uvx-primary`, `--uvx-success`, `--uvx-warning`, `--uvx-error`, `--uvx-info` |
| Border and disabled | `--uvx-border`, `--uvx-disabled` |

See [Color](/components/color) for the complete list and defaults.

## Change compile-time defaults

Default SCSS values live in:

```text
uni_modules/uvx-ui/theme.scss
```

These variables are not `!default` in the current version. To change the compile-time default for every page, edit the light and dark values and rebuild. Upgrading or re-importing uvx-ui may overwrite the edits, so keep a diff before upgrading.

For local or runtime theming, prefer CSS variable overrides and do not depend on internal node structure.

## Custom page root

Without `uvx-page`, apply the theme class to a node that wraps every component:

```vue
<template>
   <view :class="isDark ? 'uvx-dark' : 'uvx-light'">
      <uvx-button type="primary" text="Custom page"></uvx-button>
   </view>
</template>

<script setup lang="uts">
import { isDark } from "@/uni_modules/uvx-ui";
</script>
```

Also make sure `App.uvue` imports `uvx-ui/index.scss`. Prefer public style props, CSS variables or external classes over internal nodes.
