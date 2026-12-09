---
status: active
updated: 2026-12-10T02:05:00+0800
branch: main
base_commit: 7799bce
next: "提交 handoff v2 改动"
---

# 交接说明

## 目标 / 非目标

把项目级 handoff 从 v1（单一 Markdown）升级到 v2：frontmatter、验证结果、坑、归档、过期检查。

非目标：不引入 A2A / 多 agent 运行时，不自动生成任务结论。

## 当前状态

- 更新时间：2026-12-10 02:05
- 分支：main
- 最近提交：7799bce style: 为顶部导航当前项增加选中框
- 工作区：handoff v2 改动尚未提交
- 能否运行：`npm test` PASS，`npm run handoff:check` PASS

## 已完成

- `TEMPLATE.md` 增加 frontmatter、目标/非目标、关键决策、验证结果、坑、恢复命令
- `handoff.sh` 增加 `check` 的 frontmatter / 章节 / 占位符 / 密钥 / 下一步数量校验
- 新增 `stale`：对比 base_commit、HEAD 和工作区
- 新增 `archive [slug]`：归档当前交接并生成空交接
- `package.json` 增加 `handoff:check`、`handoff:stale`、`handoff:archive`
- `AGENTS.md` 和 `README` 同步交接规则

## 关键决策

- 只保留一个 active HANDOFF.md，历史放 `archive/`
- 机器可读字段放 frontmatter，正文只写接手需要的信息
- `AGENTS.md` / `CLAUDE.md` 被 `.gitignore` 有意忽略；交接规则同时写进 README.md 和 `.agents/README.md`，保证克隆后可见
- `npm test` 只做结构校验；`stale` 作为切模型/换窗口前的人工检查，避免日常 dirty 工作区误报
- 不把完整聊天记录或全量 diff 写进交接

## 改动文件

```text
.agents/handoff/TEMPLATE.md
.agents/handoff/HANDOFF.md
.agents/tools/project/handoff.sh
AGENTS.md
README.md
.agents/README.md
package.json
.agents/evals/scripts/check.sh
```

## 验证结果

- `npm run handoff:check`：PASS
- `npm test`：PASS
- `npm run test:docs`：PASS（149 个 key 三语对齐）
- 未验证：App 真机上的交接流程（当前只在 H5/静态检查环境验证）

## 下一步（最多 3 条）

1. 提交 handoff v2 改动并推送
2. 下次切换模型或窗口前先运行 `npm run handoff:stale`
3. 完成一个任务后用 `npm run handoff:archive -- <slug>` 归档

## 坑 / 不要重试

- `handoff.sh new` 默认拒绝覆盖，必须加 `--force`
- `stale` 在 `status: done` 但工作区有改动时会 FAIL；这是有意设计
- 交接里的 `base_commit` 必须是真实 commit，`check` 会用 `git cat-file` 校验
- 不要 `git add AGENTS.md`：它和 `CLAUDE.md` 在 `.gitignore` 里，是本地入口；规则改动要同步到 README 或 `.agents/README.md`

## 环境与恢复命令

- 交接文件：`.agents/handoff/HANDOFF.md`
- 新建：`npm run handoff`
- 校验：`npm run handoff:check`
- 过期检查：`npm run handoff:stale`
- 归档：`npm run handoff:archive -- <slug>`

## 相关链接

- `AGENTS.md`
- `.agents/handoff/TEMPLATE.md`
- `.agents/tools/project/handoff.sh`
