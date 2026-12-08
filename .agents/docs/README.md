# 项目内官方文档快照

这里保存生成新项目时需要离线检索的 DCloud / VK 官方 Markdown 文档，来源与提交号见各产品目录的 `meta.json`。

- `uni-app/`：Vue 版 uni-app
- `uni-app-x/`：uni-app x / uvue / UTS
- `unicloud/`：uniCloud 云函数、数据库、云服务
- `hbuilderv/`：HBuilderV
- `hbuilderx/`：HBuilderX（只保留 `zh-cn`）
- `vk-unicloud/`：vk-unicloud 客户端与 admin
- `uvx-ui/`：uvx-ui 组件库文档快照（第三方；**文档停在 1.0.0 前后，先读 `AUDIT.md`**）

只保留 Markdown，省略了图片、静态资源与 `.git`，因此可以随模板复制。检索脚本会优先使用本目录，不再依赖 `~/.cache/uni-docs` 或同级的 `vk-unicloud-docs`。

`uvx-ui/` 是唯一非 DCloud/VK 官方的产品线。它的文档仓库明显滞后于代码：安装依赖、组件数量、支付宝支持和 1.0.1+ 新组件都以 `uvx-ui/AUDIT.md` 与项目内 `uni_modules/uvx-ui` 源码为准。

## 判断是否最新

```bash
# 查看快照对应的 commit、日期、文件数
python3 .agents/skills/uni-docs/scripts/uni_docs.py status

# 对比远端当前 HEAD；有 STALE 时退出码 1
python3 .agents/skills/uni-docs/scripts/uni_docs.py verify --strict
```

快照是某一天的副本，不会自动更新。版本敏感的问题先跑 `verify`。

## 更新快照

在模板根目录执行：

```bash
UNI_DOCS_CACHE="$HOME/.cache/uni-docs" \
  python3 .agents/skills/uni-docs/scripts/uni_docs.py refresh all
```

`refresh` 会先同步用户缓存，再把 Markdown 和 `meta.json` 写回本目录；不会带入 `.git`、图片或静态资源。
