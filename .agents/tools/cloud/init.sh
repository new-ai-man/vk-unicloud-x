#!/usr/bin/env bash
# 新项目初始化：写入 AGENTS.md 环境块、补齐 CLAUDE.md，并跑云函数门禁。
# 不依赖 VK 插件，也不要求同级存在 vk-unicloud-docs；模板自带 .agents/docs 快照。
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=.agents/tools/cloud/common.sh
source "$SCRIPT_DIR/common.sh"

fail() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

[ -f "$ROOT/app.config.js" ] || fail "未找到 app.config.js：$ROOT"
case "$CLOUD_DIR" in
  /*) CLOUD_ABS="$CLOUD_DIR" ;;
  *) CLOUD_ABS="$ROOT/$CLOUD_DIR" ;;
esac
[ -d "$CLOUD_ABS" ] || fail "未找到云目录：$CLOUD_ABS"
CLOUD_ABS="$(cd "$CLOUD_ABS" && pwd)"
[ -d "$CLOUD_ABS/cloudfunctions/$FUNCTION_NAME" ] || fail "未找到云函数：$CLOUD_ABS/cloudfunctions/$FUNCTION_NAME"
[ -x "$CLI" ] || fail "未找到 HBuilderX CLI：$CLI"
[ -d "$DOCS_ROOT" ] || fail "未找到文档快照：$DOCS_ROOT（应随模板位于 .agents/docs/vk-unicloud/docs）"

printf '项目：%s\n' "$PRJ"
printf '云目录：%s\n' "$CLOUD_ABS"
printf 'router：%s\n' "$FUNCTION_NAME"
printf 'provider：%s\n' "$PROVIDER"
printf '文档：%s\n\n' "$DOCS_ROOT"

printf '== 1/3 写入 AGENTS.md 环境块 ==\n'
python3 - "$ROOT" "$PRJ" "$CLOUD_ABS" "$FUNCTION_NAME" "$DOCS_ROOT" <<'PY'
from pathlib import Path
import re
import sys

root = Path(sys.argv[1]).resolve()
prj = sys.argv[2]
cloud = (root / sys.argv[3]).resolve()
router = sys.argv[4]
docs = Path(sys.argv[5]).expanduser().resolve()

block = f"""<!-- vk-unicloud-skills:rules:start -->

## 1、环境变量

- `uniCloud目录`：`{cloud}`
- `router主函数名`：`{router}`
- `文档根目录`: `{docs}`

**注意**：

- `uniCloud目录` 为后端代码所在目录，且后端默认使用 `router主函数`，位于 `${{uniCloud目录}}/cloudfunctions/${{router主函数名}}` 目录下，当需要编写云函数、云对象等后端代码时，默认均写在此目录下
- 在所有的 `skills` 中，当有写 `${{uniCloud目录}}/cloudfunctions/${{router主函数名}}` 这样的方式时，最终文件地址需要替换为绝对路径拼接

<!-- vk-unicloud-skills:rules:end -->"""

path = root / "AGENTS.md"
text = path.read_text(encoding="utf-8") if path.exists() else ""
pattern = re.compile(
    r"<!-- vk-unicloud-skills:rules:start -->.*?"
    r"<!-- vk-unicloud-skills:rules:end -->",
    re.S,
)
if pattern.search(text):
    text = pattern.sub(block, text, count=1)
else:
    title = f"# {prj} 项目 Agent 入口\n\n"
    text = block + "\n\n" + (text if text.startswith("# ") else title + text)
text = re.sub(
    r"^# .*? 项目 Agent 入口$",
    f"# {prj} 项目 Agent 入口",
    text,
    count=1,
    flags=re.M,
)
path.write_text(text.rstrip() + "\n", encoding="utf-8")

claude = root / "CLAUDE.md"
claude_text = claude.read_text(encoding="utf-8") if claude.exists() else ""
if "@AGENTS.md" not in claude_text:
    claude_text = (claude_text.rstrip() + "\n\n@AGENTS.md\n").lstrip()
    claude.write_text(claude_text, encoding="utf-8")
print(f"PASS  {path}")
print(f"PASS  {claude}")
PY

printf '\n== 2/3 校验 AGENTS.md / CLAUDE.md ==\n'
grep -q 'vk-unicloud-skills:rules:start' "$ROOT/AGENTS.md" || fail "AGENTS.md 未写入 VK 环境块"
grep -q '@AGENTS.md' "$ROOT/CLAUDE.md" || fail "CLAUDE.md 未引用 AGENTS.md"
grep -q "$CLOUD_ABS" "$ROOT/AGENTS.md" || fail "AGENTS.md 的云目录不是当前项目路径"
printf 'PASS  AGENTS.md 环境块\n'
printf 'PASS  CLAUDE.md 引用\n'

printf '\n== 3/3 云函数门禁 ==\n'
bash "$SCRIPT_DIR/check-cloud.sh"

printf '\nINIT: PASS\n'
