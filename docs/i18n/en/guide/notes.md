# Notes

uvx-ui runs in the native rendering system of uni-app x. When a problem appears on only one platform, check these constraints before investigating the component.

## Tools and versions

- Use a recent stable HBuilderX and install the sass/scss compiler plugin.
- Minimum platform versions vary by component; use the compatibility table in each document.
- The library targets Vapor first. Non-Vapor projects are supported through conditional compilation, but a few style features differ.
- Rebuild after changing fonts, native plugins, conditional code or `manifest.json`; do not rely on hot reload alone.

## Page scrolling

In App non-Vapor mode the page itself does not scroll. Put scrollable content in `scroll-view`, `list-view` or `waterflow`.

Use `uvx-page` as the page root. On App it renders a `scroll-view`, on Web and Mini Program a normal `view`, and it provides the theme scope.

Nested scroll containers can conflict. When the page already uses `uvx-page`, add another scroll component only where an independent scroll area is truly needed.

## Layout and styles

- App layout is Flex-first, with a vertical main axis by default. Set `flex-direction: row` explicitly for horizontal layout.
- Prefer class selectors. Pseudo-elements, complex selectors and some Web-only CSS are unavailable on App.
- Put text in `text` or text-like components and set font size and color on the text node.
- Native App rendering does not guarantee style inheritance from a parent; do not rely on browser inheritance.
- Prefer `--uvx-*` variables for theme colors instead of hard-coded light-only values.
- A Web preview does not replace real-device testing on App and Mini Program.

## UTS types

- Initialize variables before use. Use `null` for empty values, not `undefined`.
- Conditions must be boolean. Do not rely on JavaScript truthy/falsy conversion.
- Define a top-level `type` for object data instead of relying on structural inference.
- Declare functions, variables and types before use; do not rely on hoisting.
- Wrap platform-only APIs in conditional compilation.

```uts
// #ifdef APP-ANDROID
const platformName: string = "Android";
console.log(platformName);
// #endif
```

## Components

- easycom components can be used directly without imports.
- For non-easycom custom components, call public methods through `$callMethod` as required by uni-app x.
- Platform capabilities, permissions and callback payloads follow the platform documentation.
- When a component exposes props, CSS variables or external classes, use them instead of internal node structure.

## Global names and dependencies

- uvx-ui uses the global property `$uvx`; do not override it.
- Do not remove `uvx-tools`, which is installed with uvx-ui.
- Built-in locale packs are registered by the entry; use `appendLocale` for component text overrides. Do not rely on a project-root `locales/` directory.

## Debug order

1. Read the first compile error in the console; fix connected errors after it.
2. Check the component document for supported platforms and minimum HBuilderX versions.
3. Verify dependencies, global styles, locale settings and page registration.
4. Clean the build cache and rebuild the target platform.
5. Reduce the page to the problem component to rule out business styles and nested containers.

More constraints: [uni-app x documentation](https://doc.dcloud.net.cn/uni-app-x/).
