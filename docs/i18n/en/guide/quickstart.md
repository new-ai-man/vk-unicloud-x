# Quick start

After [installation](/guide/install), use one page to verify components, events, themes and the App scroll container.

## 1. Create a page

Create `pages-template/showcase/demo.uvue`:

```vue
<template>
   <uvx-page>
      <view class="page-content">
         <uvx-text type="main" text="My first uvx-ui page" :size="20"></uvx-text>
         <uvx-text
            type="content"
            text="The component was registered by easycom"
         ></uvx-text>
         <uvx-button
            type="primary"
            text="Tap to verify"
            @click="handleClick"
         ></uvx-button>
      </view>
   </uvx-page>
</template>

<script setup lang="uts">
const handleClick = (): void => {
   uni.showToast({
      title: "It works",
      icon: "none",
   });
};
</script>

<style>
.page-content {
   display: flex;
   flex-direction: column;
   gap: 16px;
   padding: 20px;
}
</style>
```

The `easycom.custom` mapping is already configured in `pages.json`, so the page does not need `import` or a `components` registration.

## 2. Register the page

Keep easycom in the project root `pages.json` and add the page path:

```json
{
   "easycom": {
      "autoscan": true,
      "custom": {
         "^uvx-(.*)": "@/uni_modules/uvx-ui/components/uvx-$1/uvx-$1.uvue"
      }
   },
   "pages": [
      {
         "path": "pages-template/showcase/demo",
         "style": {
            "navigationBarTitleText": "Quick start"
         }
      }
   ]
}
```

If the file already exists, merge `easycom` and add the new page; do not overwrite existing pages or global settings.

## 3. Run and verify

After running on the target platform, confirm:

- the page shows the title, description and button;
- tapping the button shows the "It works" toast;
- switching the system theme updates page and component colors where supported.

## Why uvx-page

`uvx-page` is the page root container provided by the library:

- on App it uses an internal `scroll-view`, so pages scroll in non-Vapor mode;
- on Web and Mini Program it uses a normal `view` and the page handles scrolling;
- the root automatically applies `.uvx-light` or `.uvx-dark` so children read the correct theme variables;
- it provides a page-level Toast instance;
- in the current version it also provides a theme toggle on App.

If you do not use `uvx-page`, provide your own scroll container and `.uvx-light` / `.uvx-dark` theme scope.

## Next

- Font size, z-index and language: [Configuration](/guide/config)
- Light and dark themes and brand colors: [Theme & styles](/guide/theme)
- Line clamping, hairlines and other utilities: [Built-in styles](/guide/styles)
- Component props and events: [Component overview](/components/intro)
