#!/usr/bin/env bash
# 项目级交接：生成、校验、检查过期并归档 HANDOFF.md。
# 用法：
#   bash .agents/tools/project/handoff.sh new [--force]
#   bash .agents/tools/project/handoff.sh check
#   bash .agents/tools/project/handoff.sh stale
#   bash .agents/tools/project/handoff.sh archive [slug]
#   bash .agents/tools/project/handoff.sh show
#   bash .agents/tools/project/handoff.sh path
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
DIR="$ROOT/.agents/handoff"
FILE="$DIR/HANDOFF.md"
TEMPLATE="$DIR/TEMPLATE.md"
ARCHIVE="$DIR/archive"

usage() {
  sed -n '3,10p' "$0"
}

cmd="${1:-show}"
shift || true

force=0
slug=""
for arg in "$@"; do
  case "$arg" in
    --force) force=1 ;;
    -h|--help) usage; exit 0 ;;
    *)
      if [ -z "$slug" ]; then
        slug="$arg"
      else
        echo "未知参数：$arg" >&2
        usage >&2
        exit 2
      fi
      ;;
  esac
done

git_value() {
  git -C "$ROOT" "$@" 2>/dev/null || true
}

git_snapshot() {
  branch="$(git_value branch --show-current)"
  [ -n "$branch" ] || branch="未知"
  commit="$(git_value log -1 --oneline)"
  [ -n "$commit" ] || commit="无"
  commit_hash="$(git_value rev-parse --short HEAD)"
  [ -n "$commit_hash" ] || commit_hash="无"
  status_text="$(git_value status --short | head -40)"
  [ -n "$status_text" ] || status_text="clean"
  worktree_count="$(git_value status --short | wc -l | tr -d ' ')"
  if [ "$worktree_count" = "0" ]; then
    worktree="clean"
  else
    worktree="$worktree_count 个改动"
  fi
  now="$(date '+%Y-%m-%d %H:%M')"
  now_iso="$(date '+%Y-%m-%dT%H:%M:%S%z')"
}

write_empty() {
  local archived="$1"
  git_snapshot
  cat > "$FILE" <<EOF
---
status: done
updated: $now_iso
branch: $branch
base_commit: $commit_hash
next: "无"
---

# 交接说明

## 目标 / 非目标

无。上一任务已归档到 \`$archived\`。

## 当前状态

- 更新时间：$now
- 分支：$branch
- 最近提交：$commit
- 工作区：$worktree
- 能否运行：待确认

## 已完成

- 上一任务已归档

## 关键决策

- 无

## 改动文件

\`\`\`text
$status_text
\`\`\`

## 验证结果

- \`npm run handoff:check\`：待运行
- \`npm test\`：待运行

## 下一步（最多 3 条）

1. 无

## 坑 / 不要重试

- 无

## 环境与恢复命令

- 恢复命令：\`npm run handoff\` 新建下一任务

## 相关链接

- \`AGENTS.md\`
EOF
}

case "$cmd" in
  path)
    printf '%s\n' "$FILE"
    ;;
  show)
    [ -f "$FILE" ] || { echo "还没有交接文件：$FILE" >&2; exit 2; }
    cat "$FILE"
    ;;
  new)
    [ -f "$TEMPLATE" ] || { echo "缺少模板：$TEMPLATE" >&2; exit 2; }
    if [ -f "$FILE" ] && [ "$force" -ne 1 ]; then
      echo "交接文件已存在：${FILE}（加 --force 覆盖）" >&2
      exit 1
    fi
    mkdir -p "$DIR"
    git_snapshot
    python3 - "$TEMPLATE" "$FILE" "$now" "$now_iso" "$branch" "$commit" "$commit_hash" "$worktree" "$status_text" <<'PY'
import sys
from pathlib import Path

template, target, date, date_iso, branch, commit, commit_hash, worktree, status = sys.argv[1:]
content = Path(template).read_text(encoding='utf-8')
for key, value in {
    '{{DATE}}': date,
    '{{DATE_ISO}}': date_iso,
    '{{BRANCH}}': branch,
    '{{COMMIT}}': commit,
    '{{COMMIT_HASH}}': commit_hash,
    '{{WORKTREE}}': worktree,
    '{{STATUS}}': status,
}.items():
    content = content.replace(key, value)
Path(target).write_text(content, encoding='utf-8')
PY
    echo "已生成：$FILE"
    echo "下一步：填写目标、当前状态、验证结果、下一步和坑，然后运行 npm run handoff:check。"
    ;;
  check)
    [ -f "$FILE" ] || { echo "FAIL 缺少交接文件：$FILE" >&2; exit 1; }
    ROOT="$ROOT" python3 - "$FILE" <<'PY'
import os
import re
import subprocess
import sys
from pathlib import Path

path = Path(sys.argv[1])
text = path.read_text(encoding='utf-8')
problems = []

front = re.match(r'^---\n(.*?)\n---\n', text, re.S)
if not front:
    problems.append('缺少 YAML frontmatter')
    fields = {}
else:
    fields = {}
    for line in front.group(1).splitlines():
        if ':' not in line:
            continue
        key, value = line.split(':', 1)
        fields[key.strip()] = value.strip().strip('"').strip("'")

for key in ('status', 'updated', 'branch', 'base_commit', 'next'):
    if not fields.get(key):
        problems.append(f'frontmatter 缺少 {key}')

status = fields.get('status', '')
if status and status not in ('active', 'blocked', 'done'):
    problems.append(f'status 非法：{status}（应为 active / blocked / done）')

next_value = fields.get('next', '')
if status in ('active', 'blocked') and next_value in ('', '无', '待填写'):
    problems.append('active/blocked 状态必须填写 next')
if status == 'done' and next_value not in ('', '无'):
    problems.append('done 状态的 next 应为空或“无”')

required = [
    '## 目标 / 非目标',
    '## 当前状态',
    '## 已完成',
    '## 关键决策',
    '## 改动文件',
    '## 验证结果',
    '## 下一步',
    '## 坑 / 不要重试',
    '## 环境与恢复命令',
    '## 相关链接',
]
missing = [heading for heading in required if heading not in text]
if missing:
    problems.append(f'缺少章节：{", ".join(missing)}')

if '待填写' in text:
    problems.append('仍有“待填写”占位')

def section(prefix):
    match = re.search(rf'^{re.escape(prefix)}.*?\n(.*?)(?=^## |\Z)', text, re.M | re.S)
    return match.group(1).strip() if match else ''

verify = section('## 验证结果')
if not verify:
    problems.append('验证结果为空')

next_section = section('## 下一步')
next_items = [line for line in next_section.splitlines() if re.match(r'^\s*(?:\d+\.|[-*])\s+', line)]
if status in ('active', 'blocked') and not next_items:
    problems.append('下一步没有具体动作')
if len(next_items) > 3:
    problems.append(f'下一步有 {len(next_items)} 条，最多 3 条')

secrets = re.compile(
    r'(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|'
    r'sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|'
    r'-----BEGIN [A-Z ]*PRIVATE KEY-----)'
)
if secrets.search(text):
    problems.append('疑似包含密钥或私钥')

base = fields.get('base_commit', '')
if base and base not in ('无', 'unknown', '-'):
    repo = subprocess.run(
        ['git', '-C', os.environ.get('ROOT', '.'), 'rev-parse', '--git-dir'],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if repo.returncode == 0:
        result = subprocess.run(
            ['git', '-C', os.environ.get('ROOT', '.'), 'cat-file', '-e', base + '^{commit}'],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if result.returncode != 0:
            problems.append(f'base_commit 不存在：{base}')

if problems:
    raise SystemExit('FAIL ' + '；'.join(problems))
print('PASS 交接内容完整')
PY
    ;;
  stale)
    [ -f "$FILE" ] || { echo "FAIL 缺少交接文件：$FILE" >&2; exit 1; }
    status="$(sed -n 's/^status:[[:space:]]*//p' "$FILE" | head -1 | tr -d '\"')"
    base="$(sed -n 's/^base_commit:[[:space:]]*//p' "$FILE" | head -1 | tr -d '\"')"
    head_commit="$(git_value rev-parse --short HEAD)"
    dirty="$(git_value status --short | wc -l | tr -d ' ')"
    warnings=0
    failures=0
    echo "status=${status:-未知} base=${base:-未知} head=${head_commit:-未知} dirty=${dirty}"
    if [ "$status" != "done" ] && [ -n "$base" ] && [ "$base" != "无" ] && [ -n "$head_commit" ] && [ "$base" != "$head_commit" ]; then
      changed="$(git_value diff --name-only "${base}..${head_commit}")"
      outside="$(printf '%s\n' "$changed" | grep -v '^\.agents/handoff/' | grep -v '^$' || true)"
      if [ -n "$outside" ]; then
        echo "WARN 交接基于 ${base}，之后有交接目录外的改动，确认是否需要更新" >&2
        warnings=1
      fi
    fi
    if [ "$status" = "done" ] && [ "$dirty" -gt 0 ]; then
      echo "FAIL 状态是 done，但工作区还有 ${dirty} 个改动" >&2
      failures=1
    fi
    if [ "$status" = "active" ] && [ "$dirty" -eq 0 ] && [ -n "$base" ] && [ "$base" = "$head_commit" ]; then
      echo "WARN 状态是 active，但工作区干净且 HEAD 未变，交接可能已经过期" >&2
      warnings=1
    fi
    if [ "$failures" -eq 0 ]; then
      if [ "$warnings" -eq 0 ]; then
        echo "PASS 交接状态与工作区一致"
      else
        echo "STALE 请确认交接是否仍然有效"
      fi
    fi
    exit "$failures"
    ;;
  archive)
    [ -f "$FILE" ] || { echo "FAIL 缺少交接文件：$FILE" >&2; exit 1; }
    mkdir -p "$ARCHIVE"
    slug="$(printf '%s' "${slug:-task}" | tr -cs 'A-Za-z0-9._-' '-' | sed 's/^-//;s/-$//')"
    [ -n "$slug" ] || slug="task"
    stamp="$(date '+%Y%m%d-%H%M%S')"
    target="$ARCHIVE/$stamp-$slug.md"
    cp "$FILE" "$target"
    write_empty ".agents/handoff/archive/$stamp-$slug.md"
    echo "已归档：${target}"
    echo "已生成新的空交接：$FILE"
    ;;
  -h|--help|help)
    usage
    ;;
  *)
    usage >&2
    exit 2
    ;;
esac
