# uni-docs 开发场景评测

这组评测不是“问答题”，而是让子代理在真实项目里完成三个常见开发场景，验证 `uni-docs` skill 是否真的被调用、检索结果是否落到代码和项目规范里。

## 场景

| 编号 | 场景 | 主要产物 |
|---|---|---|
| 01 | 新建页面：反馈表单 | `pages-template/blocks/feedback/feedback.uvue` |
| 02 | 新建云函数接口：反馈提交/列表 | `service/client/feedback.js`、`dao/modules/feedbackDao.js` |
| 03 | 新建页面组件：星级评分 | `pages-template/blocks/star-rating/components/star-rating.uvue`、`pages-template/blocks/star-rating/star-rating.uvue` |

三个场景共用 `pages-template/blocks` 分包。子代理**不直接改 `pages.json`**，只输出 `pages.fragment.json`，由主代理合并，避免并发写冲突。

## 从模板新建项目

在模板根目录执行：

```bash
bash .agents/tools/project/create.sh ../my-vk-app
```

新项目会带上 `.agents/`、`.agents/docs/` 和全部场景文件；首次验收没有 `runs/*/REPORT.md`、`pages.fragment.json` 时会显示 `WARN`，不阻塞静态检查。云服务空间绑定后再跑完整流程。

## 运行方式

1. 给每个子代理一份 `scenarios/*.md`，要求它先加载 `uni-docs` skill（没有 `skill` 工具就读 `SKILL.md` 并执行脚本）。
2. 子代理在指定路径实现，报告写到 `evals/runs/<scenario>/REPORT.md`。
3. 主代理运行全流程（合并片段 → 静态检查 → HBuilderX 编译 → 浏览器冒烟）：

```bash
python3 -m pip install websocket-client   # 浏览器冒烟依赖，只需一次
bash .agents/evals/scripts/run.sh
```

只跑静态检查：

```bash
bash .agents/evals/scripts/check.sh
```

只跑云函数门禁（`check.sh` 也会调用）：

```bash
./.agents/tools/cloud/check-cloud.sh
```

云函数新建、建表、本地运行脚本见 `.agents/tools/cloud/README.md`。

`run.sh` 会调用 `merge_pages.py` 把各场景的 `pages.fragment.json` 幂等合并进 `pages.json`；编译日志在 `.agents/evals/runs/full/compile.log`，浏览器冒烟日志在 `.agents/evals/runs/full/browser.log`。

## 验收维度

| 维度 | 通过标准 |
|---|---|
| skill 调用 | 报告里有 `uni_docs.py status/search/read` 的实际命令与输出摘要 |
| 文档依据 | 至少 2 条 `产品线/路径:行号 @ commit (日期)` 引用 |
| 项目规范 | 使用 `.uvue` + `script setup` + `vk`；不引入第三方依赖；不新建独立云函数 |
| 代码质量 | 参数校验、加载/错误/空状态、卸载清理、无 `any`/`ts-ignore` 糊弄 |
| 可验证性 | `check.sh` 通过；合并后 HBuilderX 编译通过；浏览器冒烟通过；报告写清未验证项 |
| 交互 | 页面可进入；表单本地校验、组件快捷按钮/重置/readonly/disabled 实际点击生效 |

## 常见问题

- **为什么云函数场景不新建独立云函数？** 项目是 vk 单路由模式，业务接口应放在 `service/` 下，由 `router` 统一入口；新建独立云函数会绕过拦截器、权限和日志。
- **为什么页面场景不直接改 `pages.json`？** 并发子代理同时改同一文件会冲突；片段由主代理合并并做最终校验。
- **文档和项目冲突听谁的？** 平台能力看官方文档；项目实际版本、目录、配置看 `manifest.json` / `package.json` / 源码。冲突要分别引用，不要混成一句结论。
