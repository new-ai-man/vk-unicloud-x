#### 云函数公用模块

云函数和云对象支持公共模块。多个云函数或云对象的共享部分，可以抽离为公共模块，然后被多个云函数或云对象引用。HBuilderX 5.25 及以上版本支持使用 TypeScript 开发公共模块。

以下面的目录结构为例，介绍一下如何使用。

```
cloudfunctions
  ├─common // 云函数公用模块目录
  |  └─hello-common // 云函数公用模块
  |     ├─package.json
  |     └─index.js/index.ts // 公用模块源码，根据创建时选择的语言生成其中一个入口文件
  └─use-common // 使用公用模块的云函数
     ├─package.json // 在 use-common 目录执行 npm init -y 生成
     └─index.js/index.ts // 云函数源码入口，根据创建时选择的语言生成其中一个入口文件
```

JavaScript 公共模块可以不使用默认的`index.js`，修改`package.json`内的`main`字段可以指定其他入口文件。TypeScript 公共模块通过根目录的`index.ts`识别，请勿重命名该文件。

**创建并引入公用模块**

1. 在`cloudfunctions`目录下创建`common`目录
2. 在`common`目录右键创建公用模块目录（本例中为`hello-common`，见下方示例图），选择 JavaScript 或 TypeScript。JavaScript 公共模块会生成`index.js`，TypeScript 公共模块会生成`index.ts`，并在`package.json`的`main`字段中记录入口文件。**不要修改此`package.json`的`name`字段**
3. 在`hello-common`右键上传公用模块
4. 在云函数或云对象上右键选择`管理公共模块依赖`，添加依赖的公共模块

![管理公共模块依赖](https://qiniu-web-assets.dcloud.net.cn/unidoc/zh/manage-common.png)

公共模块依赖其他公共模块同理

![创建公用模块](https://img.cdn.aliyun.dcloud.net.cn/uni-app/uniCloud/create-common-module.jpg)

**注意事项**

- 如果要更新所有依赖某公用模块的云函数，可以在`common`目录下的公用模块目录（本例中为`hello-common`）右键选择`更新依赖本模块的云函数`
- 公用模块命名不可与nodejs内置模块重名
- 从插件市场导入或者其他地方复制项目可能会导致`npm install`创建的软链接失效，如果遇到这种情况请删除`node_modules`和`package-lock.json`重新`npm install`

![更新公用模块](https://img.cdn.aliyun.dcloud.net.cn/uni-app/uniCloud/update-common-module.jpg)

**使用公用模块**

仍以上面的目录为例，在公用模块内`exports`，在云函数内`require`即可。示例代码如下：

```js
// common/hello-common/index.js
function getVersion() {
  return '0.0.1'
}
module.exports = {
  getVersion,
  secret: 'your secret'
}
```

```js
// use-common/index.js
'use strict';
const {
  secret,
  getVersion
} = require('hello-common')
exports.main = async (event, context) => {
  let version = getVersion()
  return {
    secret,
    version
  }
}
```

如果仅需要导出一个function还可以使用以下写法

```js
// common/hello-common/index.js
module.exports = function(e){
  return e
}
```

```js
// use-common/index.js
'use strict';
const echo = require('hello-common')
exports.main = async (event, context) => {
  let eventEcho = echo(event)
  return {
    eventEcho
  }
}
```

### 使用 TypeScript@typescript

> 需 HBuilderX 5.25 及以上版本。

TypeScript 公共模块支持使用`export`导出，TypeScript 云函数或云对象可以使用`import`引入。例如：

```ts
// common/hello-common/index.ts
export function getVersion() {
  return '0.0.1'
}

export const secret = 'your secret'
```

```ts
// use-common/index.ts
import { getVersion, secret } from 'hello-common'

export async function main() {
  return {
    secret,
    version: getVersion()
  }
}
```

TypeScript 公共模块上传时，HBuilderX 会先进行类型检查，再将 TypeScript 编译为 JavaScript。存在类型错误或编译错误时会取消上传。编译配置及类型声明的说明参见[使用 TypeScript 开发](cf-functions.md#typescript)。
