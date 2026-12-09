# Configuration

uvx-ui exports reactive configuration, font size settings and internationalization APIs. Use them after `app.use(uvxui)`.

## Global config

```uts
import { config } from "@/uni_modules/uvx-ui";

config.fontSize = 1.1;
config.zIndex = 700;
```

| Option | Type | Default | Description |
| :---: | :---: | :---: | --- |
| `fontSize` | `number` | `1` | Scale used by components that support font scaling |
| `zIndex` | `number` | `600` | Base z-index for Overlay, Popup, Toast and other components using the global default |

When a component receives its own `z-index`, the component prop wins. A few components have their own layering rules, so changing `config.zIndex` does not rewrite every component.

## Font scaling

Prefer `setFontSize`. It persists the value and the entry restores it on the next launch:

```uts
import { setFontSize } from "@/uni_modules/uvx-ui";

setFontSize(1.2);
```

Setting `config.fontSize` directly only changes the current runtime and is not persisted.

Font scaling only affects components that call `toScale` internally and numeric font-size props. It does not scale page layout, images or custom business styles. Check each component document for support.

## Internationalization

The entry registers `zh-cn`, `zh-tw` and `en`, with `zh-cn` as the default when no cache exists. A previous user choice is stored locally.

### Switch language

```uts
import { locale, setLocale } from "@/uni_modules/uvx-ui";

const switchToEnglish = (): void => {
   setLocale("en");
   console.log(locale.value);
};
```

Switch only to registered locale identifiers:

| Language | Identifier |
| --- | --- |
| Simplified Chinese | `zh-cn` |
| Traditional Chinese | `zh-tw` |
| English | `en` |

### Override or append entries

Built-in locale packs already cover component runtime text. To override entries, call `appendLocale` after installing uvx-ui in `main.uts`:

```uts
import { appendLocale } from "@/uni_modules/uvx-ui";

appendLocale("zh-cn", [
   ["确认", "立即提交"],
   ["欢迎使用", "欢迎使用 uvx-ui"]
]);

appendLocale("en", [
   ["确认", "Submit"],
   ["欢迎使用", "Welcome to uvx-ui"]
]);
```

Entries are `[source, translation]` string pairs. Business entries win when names collide. The project root no longer reads a `locales/` directory.

### Read translations

`t` looks up an entry in the current locale and returns the input when nothing matches:

```uts
import { t } from "@/uni_modules/uvx-ui";

const buttonText: string = t("确认");
```

## Global utility object

The entry mounts `$uvx` on the app. Templates and scripts can use its formatting, validation, color and routing helpers. Do not override `$uvx` in business code.

Theme settings: [Theme & styles](/guide/theme).
