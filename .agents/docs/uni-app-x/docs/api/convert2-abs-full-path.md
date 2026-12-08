<!-- UTSAPIJSON.convert2AbsFullPath.name -->

<!-- UTSAPIJSON.convert2AbsFullPath.description -->

<!-- UTSAPIJSON.convert2AbsFullPath.compatibility -->

<!-- UTSAPIJSON.convert2AbsFullPath.param -->

<!-- UTSAPIJSON.convert2AbsFullPath.fileFormats -->

<!-- UTSAPIJSON.convert2AbsFullPath.returnValue -->

<!-- UTSAPIJSON.convert2AbsFullPath.example -->

以下为转换结果示例，实际路径因平台、系统版本不同而有所差异

```js
uni.convert2AbsFullPath('/static/logo.png')
```

返回值为绝对[路径](https://doc.dcloud.net.cn/uni-app-x/api/file-system-spec.html#package)，各平台结果如下：

| 平台 | 返回值 |
| --- | --- |
| Android | `/data/data/<package-name>/apps/<appid>/www/static/logo.png` |
| iOS | `/var/mobile/Containers/.../Documents/uni-app-x/apps/<appid>/www/static/logo.png` |
| Harmony | `/data/storage/el1/bundle/.../resfile/uni-app-x/apps/<appid>/www/static/logo.png` |

<!-- UTSAPIJSON.convert2AbsFullPath.tutorial -->

<!-- UTSAPIJSON.general_type.name -->

<!-- UTSAPIJSON.general_type.param -->
