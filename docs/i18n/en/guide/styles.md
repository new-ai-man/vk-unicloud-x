# Built-in styles

uvx-ui provides theme variables and a few utility classes in `index.scss`. Make sure `App.uvue` imports it globally:

```vue
<style lang="scss">
@import "@/uni_modules/uvx-ui/index.scss";
</style>
```

## Line clamping

`uvx-line-1` clamps to one line, and `uvx-line-2` to `uvx-line-5` limit the number of visible lines:

```vue
<text class="uvx-line-1">Long single-line content shows an ellipsis</text>
<text class="uvx-line-2">Long multi-line content shows at most two lines and then an ellipsis.</text>
```

Support by rendering mode:

| Class | Web / Mini Program | App non-Vapor | App Vapor |
| --- | :---: | :---: | :---: |
| `uvx-line-1` | Yes | Yes | Yes |
| `uvx-line-2` to `uvx-line-5` | Yes | Uses native `lines` | Not provided by shared styles |

On App Vapor, prefer the line prop of the specific component and verify on a real device.

## 0.5px borders

| Class | Effect |
| --- | --- |
| `uvx-border` | All four sides |
| `uvx-border-top` | Top border |
| `uvx-border-right` | Right border |
| `uvx-border-bottom` | Bottom border |
| `uvx-border-left` | Left border |
| `uvx-border-top-bottom` | Top and bottom borders |

```vue
<view class="uvx-border-bottom">
   <uvx-text type="content" text="Content with a bottom divider"></uvx-text>
</view>
```

The border width is `0.5px`, the color comes from `--uvx-border`, and it follows light and dark themes. The physical width depends on pixel density and platform rendering.

## Reset button

`uvx-reset-button` removes the default padding, background and border of a native `button`, useful when you need button open capabilities but want a custom look:

```vue
<button class="uvx-reset-button">
   <uvx-text type="primary" text="Custom button content"></uvx-text>
</button>
```

It only resets styles and does not add sizing, layout or pressed state.

## Pressed feedback

`uvx-hover-class` sets pressed opacity to `0.7`. Use it with the built-in `hover-class` prop:

```vue
<view hover-class="uvx-hover-class">
   <uvx-text type="content" text="Press and hold to see feedback"></uvx-text>
</view>
```

## Theme classes

`.uvx-light` and `.uvx-dark` declare light and dark `--uvx-*` variables. `uvx-page` applies them automatically; add them manually only when using a custom page root.

See [Theme & styles](/guide/theme) and [Color](/components/color) for the theme model and variables.
