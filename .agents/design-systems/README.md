# 设计系统包

这里的每个目录都是一个可移植的设计系统包。包结构对齐
[OpenDesign design-systems v1](https://github.com/nexu-io/open-design/tree/main/design-systems)，
但内容是为 uni-app x + uvx-ui 的移动端项目写的，不直接复制它的 151 套 Web 品牌包。

## 最小包

```text
<id>/
├── manifest.json   # v1 发现元数据
├── DESIGN.md       # 给 AI 读的设计契约，至少 7 个实质 H2
├── tokens.css      # 可移植语义 token，必须有 :root
├── USAGE.md        # AI 读取顺序与 Do/Avoid
├── runtime.json    # 本项目扩展：主题、适用/避用场景
└── themes.css      # 本项目扩展：多主题色覆盖
```

`manifest.json` 只放 v1 字段：

```json
{
  "schemaVersion": "od-design-system-project/v1",
  "id": "editorial-ink",
  "name": "墨白编辑部",
  "category": "Creative & Editorial",
  "description": "……",
  "source": {
    "type": "bundled",
    "origin": "VK UniCloud X 自有移动端设计系统；包结构对齐 nexu-io/open-design design-system v1"
  },
  "files": { "design": "DESIGN.md", "tokens": "tokens.css" },
  "usage": "USAGE.md"
}
```

不要把 `themes`、`bestFor`、`avoid` 塞回 `manifest.json`：OpenDesign v1 的
manifest 是严格 schema，额外键会被它的 guard 拒绝。本项目放在
`runtime.json`，由 `design.sh` 合并后生成 `common/design/current.js`。

## 为什么不是直接导入 OpenDesign 的包

- OpenDesign 的包以 Web/HTML + 组件 fixture 为主，token 契约是 `--bg`/`--fg`/`--accent` 等 Web 语义。
- 本项目还多一层「设计系统 × 主题」：同一系统下有多套色，且要映射到
  `--color-*` 和 uvx 的 `--uvx-*`。
- 所以这里采用它的 **包契约和写作规则**，不搬它的目录体量；`tokens.css`
  同时提供 OpenDesign 语义 token 和本项目继续使用的 `--color-*` 别名。
- 需要 Web 端成品设计系统时，优先从 OpenDesign 的 `design-systems/` 取包，
  不要在这里重复造 Web 品牌库。

## 校验

```bash
bash .agents/tools/project/design.sh check
bash .agents/tools/project/design.sh list
bash .agents/tools/project/design.sh use editorial-ink
```

`check` 校验 v1 manifest、`DESIGN.md` 的 H2 数量、`tokens.css` 的 `:root`
与完整 OpenDesign canonical token、`runtime.json` 的主题，以及 `themes.css`
里每个主题的 `.theme-<id>.mode-dark` 暗色覆盖。
