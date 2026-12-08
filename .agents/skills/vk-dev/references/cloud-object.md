# vk cloudObject 最小约定

参考（不要复制整份 demo）：

- `uniCloud-alipay/cloudfunctions/router/service/muban_object.js`
- `uniCloud-alipay/cloudfunctions/router/service/template/pub.db.js`
- `uniCloud-alipay/cloudfunctions/router/dao/base.js`

必须保留：

```js
const cloudObject = {
  isCloudObject: true,
  _before: async function () {
    vk = this.vk;
  },
  _after: async function (options) {
    let { err, res } = options;
    if (err) {
      if (err instanceof Error) return;
      return err;
    }
    return res;
  },
  pub_list: async function (data) {
    return { code: 0, msg: '', rows: [] };
  },
};

module.exports = cloudObject;
```

- `pub_` 免登录；`kh_` 需登录；`sys_` 后台。
- 数据库操作放 `dao/modules/*Dao.js`，继承 `BaseDao`，`this.tableName = Tables.<key>`。
- 方法名和注释里的 `@url` 要与前端调用一致。
