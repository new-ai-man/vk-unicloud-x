# Custom icon font

When the built-in icons are not enough, add an iconfont font to `uvx-icon`. The component always reads `/static/custom-icon.ttf`, so no extra `@font-face` is needed.

## 1. Download the font

In an [iconfont.cn](https://www.iconfont.cn) project, choose "Download to local" and find `iconfont.ttf` in the archive.

Custom icons render by code point, so colored icons become monochrome. The color comes from the `color` prop of `uvx-icon`.

## 2. Put it in static

Rename the file to `custom-icon.ttf` and place it in `static` at the project root:

```text
project root/
└── static/
    └── custom-icon.ttf
```

The path and filename must match exactly. Rebuild after replacing the font; hot reload may not refresh packaged font resources.

## 3. Find the code point

Open `iconfont.css` from the archive and find the target icon `content`:

```css
.icon-edit::before {
   content: "\e641";
}
```

Drop the backslash and pass the four-digit hexadecimal code point `e641`.

## 4. Use the icon

Pass a custom prefix other than `uvx-icon` to `uPrefix`, and the code point to `name`:

```vue
<template>
   <uvx-icon
      u-prefix="business-icon"
      name="e641"
      color="#007a5a"
      :size="30"
   ></uvx-icon>
</template>
```

The prefix distinguishes custom font instances and can be named per business domain. The font path is still `/static/custom-icon.ttf`.

## Update the font

After adding icons in iconfont:

1. Download the full font archive again.
2. Replace `static/custom-icon.ttf` with the new `iconfont.ttf`.
3. Check whether existing code points changed.
4. Clean old build output and rebuild all target platforms.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Blank icon | Check the file path, filename, `u-prefix` and four-digit code point, then rebuild |
| Box or question mark | The font does not contain the code point, or the file is damaged; download the full TTF again |
| New icon not updated | The old build cache is still in use; replace the file, clean and rebuild |
| Wrong color | iconfont renders monochrome; set the color through `color` |
| Works on one platform, blank on another | Clean that platform's build cache and confirm `/static` assets are packaged |

## Related

- [Icon component](/components/icon)
- [uni-app x font-family](https://doc.dcloud.net.cn/uni-app-x/css/font-family.html)
- [iconfont.cn](https://www.iconfont.cn)
