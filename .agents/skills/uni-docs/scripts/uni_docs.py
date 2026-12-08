#!/usr/bin/env python3
"""uni-docs: sync and search official uni-app / uniCloud / HBuilder / vk docs.

No third-party dependencies. Requires git and network only for sync/verify.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
SOURCES = json.loads((BASE / "sources.json").read_text(encoding="utf-8"))
PRODUCTS = SOURCES["products"]
# 模板自带 .agents/docs 快照时优先用它；否则退回用户缓存。
BUNDLED = BASE.parents[1] / "docs"
_DEFAULT_CACHE = (
    BUNDLED
    if (BUNDLED / "vk-unicloud" / "docs").is_dir()
    else Path.home() / ".cache" / "uni-docs"
)
CACHE = Path(
    os.environ.get(SOURCES.get("cache_env", "UNI_DOCS_CACHE"), "")
    or _DEFAULT_CACHE
).expanduser()

SKIP_PARTS = {
    ".git",
    ".vuepress",
    "node_modules",
    "static",
    "public",
    "sites",
    "assets",
    "images",
    "img",
}


class Result:
    def __init__(self, returncode: int, stdout: str = "", stderr: str = ""):
        self.returncode = returncode
        self.stdout = stdout
        self.stderr = stderr


def run(cmd: list[str], cwd: Path | None = None, timeout: int = 120) -> Result:
    try:
        p = subprocess.run(
            cmd,
            cwd=str(cwd) if cwd else None,
            text=True,
            capture_output=True,
            timeout=timeout,
        )
        return Result(p.returncode, p.stdout, p.stderr)
    except subprocess.TimeoutExpired:
        return Result(124, "", f"timeout after {timeout}s: {' '.join(cmd)}")
    except FileNotFoundError as exc:
        return Result(127, "", str(exc))


def git(args: list[str], cwd: Path | None = None, timeout: int = 120) -> Result:
    return run(["git", *args], cwd=cwd, timeout=timeout)


def resolve_product(name: str) -> str:
    raw = name.strip()
    if raw in PRODUCTS:
        return raw
    low = raw.lower()
    for pid, p in PRODUCTS.items():
        aliases = [pid, p.get("label", "")] + p.get("aliases", [])
        if any(low == str(a).lower() for a in aliases):
            return pid
    raise SystemExit(f"未知产品线: {name}\n可用: {', '.join(PRODUCTS)}")


def resolve_products(names: list[str]) -> list[str]:
    out: list[str] = []
    for name in names:
        if name.strip().lower() == "all":
            out.extend(PRODUCTS)
        else:
            out.append(resolve_product(name))
    # stable unique
    return list(dict.fromkeys(out))


def product_dir(pid: str) -> Path:
    return CACHE / pid


def docs_root(pid: str) -> Path:
    return product_dir(pid) / PRODUCTS[pid]["docs_root"]


def is_bundled(pid: str) -> bool:
    """项目内快照没有 .git，只读，不需要也不允许自动同步。"""
    return docs_root(pid).is_dir() and not (product_dir(pid) / ".git").exists()


def read_meta(pid: str) -> dict:
    path = product_dir(pid) / "meta.json"
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}


def local_head(pid: str) -> str | None:
    if not (product_dir(pid) / ".git").exists():
        return None
    r = git(["rev-parse", "HEAD"], cwd=product_dir(pid), timeout=15)
    return r.stdout.strip() if r.returncode == 0 else None


def remote_head(pid: str) -> tuple[str | None, str | None]:
    p = PRODUCTS[pid]
    urls = [p["repo"]]
    if p.get("mirror"):
        urls.append(p["mirror"])
    for url in urls:
        r = git(["ls-remote", url, f"refs/heads/{p['branch']}"], timeout=25)
        if r.returncode == 0 and r.stdout.strip():
            return r.stdout.split()[0], url
    return None, None


def write_meta(pid: str, synced_at: str | None = None) -> dict:
    d = product_dir(pid)
    commit = local_head(pid)
    if not commit:
        raise RuntimeError(f"{pid}: 本地仓库不完整")
    date_r = git(["log", "-1", "--format=%cI"], cwd=d, timeout=15)
    subject_r = git(["log", "-1", "--format=%s"], cwd=d, timeout=15)
    meta = {
        "id": pid,
        "repo": PRODUCTS[pid]["repo"],
        "branch": PRODUCTS[pid]["branch"],
        "commit": commit,
        "commit_date": date_r.stdout.strip(),
        "subject": subject_r.stdout.strip(),
        "synced_at": synced_at
        or datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "file_count": sum(1 for _ in iter_docs(pid, skip_scope=True)),
    }
    (d / "meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return meta


def clone_one(pid: str) -> None:
    p = PRODUCTS[pid]
    dest = product_dir(pid)
    dest.parent.mkdir(parents=True, exist_ok=True)
    urls = [p["repo"]]
    if p.get("mirror"):
        urls.append(p["mirror"])
    errors = []
    for url in urls:
        shutil.rmtree(dest, ignore_errors=True)
        r = git(
            [
                "clone",
                "--depth",
                "1",
                "--branch",
                p["branch"],
                "--single-branch",
                url,
                str(dest),
            ],
            timeout=300,
        )
        if r.returncode == 0:
            return
        errors.append(f"{url}: {r.stderr.strip()[-300:]}")
    raise RuntimeError(f"{pid}: clone 失败\n" + "\n".join(errors))


def fetch_one(pid: str) -> None:
    p = PRODUCTS[pid]
    dest = product_dir(pid)
    urls = [p["repo"]]
    if p.get("mirror"):
        urls.append(p["mirror"])
    errors = []
    for url in urls:
        r = git(["fetch", "--depth", "1", url, p["branch"]], cwd=dest, timeout=300)
        if r.returncode == 0:
            r2 = git(["reset", "--hard", "FETCH_HEAD"], cwd=dest, timeout=60)
            if r2.returncode == 0:
                return
            errors.append(f"{url}: reset 失败: {r2.stderr.strip()[-300:]}")
        else:
            errors.append(f"{url}: {r.stderr.strip()[-300:]}")
    raise RuntimeError(f"{pid}: fetch 失败\n" + "\n".join(errors))


def sync_one(pid: str, quiet: bool = False) -> dict:
    if CACHE == BUNDLED:
        raise SystemExit(
            "项目内文档快照只读。更新快照请先设置 "
            "UNI_DOCS_CACHE=\"$HOME/.cache/uni-docs\" 再 sync all，"
            "然后把 Markdown 覆盖回 .agents/docs。"
        )
    if (product_dir(pid) / ".git").exists():
        fetch_one(pid)
    else:
        clone_one(pid)
    meta = write_meta(pid)
    if not quiet:
        print(
            f"{pid}: {meta['commit'][:8]} {meta['commit_date'][:10]} "
            f"{meta['file_count']} md  {meta['subject'][:80]}"
        )
    return meta


def parse_iso(value: str) -> datetime | None:
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None


def ensure_synced(pid: str, refresh: str = "auto", max_age: int = 600) -> None:
    if is_bundled(pid):
        return
    if CACHE == BUNDLED:
        raise SystemExit(f"{pid}: 项目内文档快照缺失，请重新生成模板或恢复 .agents/docs")
    if refresh == "offline":
        if not (product_dir(pid) / ".git").exists():
            raise SystemExit(f"{pid}: 未同步，不能离线检索。先运行 sync {pid}")
        return
    if not (product_dir(pid) / ".git").exists():
        sync_one(pid)
        return
    if refresh == "always":
        sync_one(pid)
        return

    meta = read_meta(pid)
    synced = parse_iso(meta.get("synced_at", ""))
    if synced and (datetime.now(timezone.utc) - synced).total_seconds() < max_age:
        return

    remote, _ = remote_head(pid)
    if remote is None:
        print(f"[warn] {pid}: 无法检查远端，继续使用本地 {local_head(pid)[:8]}", file=sys.stderr)
        return
    if remote != local_head(pid):
        sync_one(pid)
    else:
        write_meta(pid)


def iter_docs(pid: str, scope: str | None = None, skip_scope: bool = False):
    p = PRODUCTS[pid]
    root = docs_root(pid)
    if scope:
        if not p.get("scopes") or scope not in p["scopes"]:
            raise SystemExit(f"{pid} 不支持 scope={scope}; 可用: {p.get('scopes', {})}")
        root = root / p["scopes"][scope]
    if not root.exists():
        return
    raw_root = docs_root(pid)
    for path in root.rglob("*.md"):
        try:
            rel_path = path.relative_to(root)
        except ValueError:
            continue
        if any(part in SKIP_PARTS or part.startswith(".") for part in rel_path.parts):
            continue
        try:
            rel = path.relative_to(raw_root).as_posix()
        except ValueError:
            continue
        yield rel, path


def title_of(text: str) -> str:
    for line in text.splitlines():
        s = line.strip()
        if s.startswith("# "):
            return s[2:].strip()
    return ""


def search_one(
    pid: str,
    query: str,
    limit: int,
    scope: str | None = None,
    path_filter: str | None = None,
    fuzzy: bool = True,
) -> list[dict]:
    terms = [t for t in re.split(r"\s+", query.strip()) if t]
    if not terms:
        return []
    phrase = query.strip().lower()
    meta = read_meta(pid)
    commit = meta.get("commit", "")
    date = meta.get("commit_date", "")[:10]
    results: list[dict] = []
    fuzzy_candidates: list[tuple[int, str, Path, str, str]] = []

    for rel, path in iter_docs(pid, scope=scope):
        if path_filter and path_filter.lower() not in rel.lower():
            continue
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        low = text.lower()
        term_counts = [low.count(t.lower()) for t in terms]
        file_all = all(c > 0 for c in term_counts)
        phrase_hit = phrase in low

        if not (file_all or phrase_hit):
            if fuzzy and len(phrase) >= 4 and " " not in phrase:
                grams = [phrase[i : i + 2] for i in range(len(phrase) - 1)]
                hits = sum(1 for g in grams if g in low)
                if hits >= max(2, len(grams) // 3):
                    fuzzy_candidates.append((hits, rel, path, text, title_of(text)))
            continue

        title = title_of(text)
        filename = rel.lower()
        best_line = ""
        best_no = 0
        best_score = 0
        for no, line in enumerate(text.splitlines(), 1):
            ll = line.lower()
            score = 0
            if phrase in ll:
                score += 30
            for t in terms:
                if t.lower() in ll:
                    score += 6
            if line.lstrip().startswith("#") and score:
                score += 5
            if any(t.lower() in filename for t in terms):
                score += 3
            if score > best_score:
                best_score, best_line, best_no = score, line, no

        score = sum(min(c, 5) for c in term_counts)
        score += 30 if file_all else 0
        score += 40 if phrase_hit else 0
        score += 10 if any(t.lower() in title.lower() for t in terms) else 0
        score += best_score
        results.append(
            {
                "product": pid,
                "path": rel,
                "line": best_no,
                "title": title,
                "snippet": best_line.strip()[:320],
                "score": score,
                "commit": commit,
                "date": date,
            }
        )

    if not results and fuzzy_candidates:
        fuzzy_candidates.sort(key=lambda x: (-x[0], x[1]))
        for hits, rel, path, text, title in fuzzy_candidates[:limit]:
            line_no = 0
            snippet = ""
            grams = [phrase[i : i + 2] for i in range(len(phrase) - 1)]
            for no, line in enumerate(text.splitlines(), 1):
                if any(g in line.lower() for g in grams):
                    line_no, snippet = no, line.strip()[:320]
                    break
            results.append(
                {
                    "product": pid,
                    "path": rel,
                    "line": line_no,
                    "title": title,
                    "snippet": snippet,
                    "score": hits,
                    "commit": commit,
                    "date": date,
                }
            )

    results.sort(key=lambda r: (-r["score"], r["path"]))
    return results[:limit]


def print_results(results: list[dict]) -> None:
    if not results:
        print("没有命中。换更短的关键词，或先用 sources/status 确认产品线。")
        return
    for i, r in enumerate(results, 1):
        print(
            f"[{i}] {r['product']}  {r['path']}:{r['line']}  "
            f"(score {r['score']})"
        )
        if r["title"]:
            print(f"    {r['title']}")
        if r["snippet"]:
            print(f"    {r['snippet']}")
        if r["commit"]:
            print(f"    commit {r['commit'][:8]} {r['date']}")
        print()


def resolve_doc(pid: str, rel: str) -> Path:
    root = docs_root(pid).resolve()
    rel = rel.strip().lstrip("/")
    if rel.startswith("docs/"):
        rel = rel[5:]
    candidate = (root / rel).resolve()
    try:
        candidate.relative_to(root)
    except ValueError:
        raise SystemExit("路径越界")
    if candidate.exists():
        return candidate
    # tolerate a missing leading directory or a basename
    matches = [p for p in root.rglob(Path(rel).name) if p.is_file()]
    if len(matches) == 1:
        return matches[0]
    raise SystemExit(f"文件不存在: {rel}\n可先运行 search {pid} \"关键词\"")


def print_sources(as_json: bool = False) -> None:
    rows = []
    for pid, p in PRODUCTS.items():
        meta = read_meta(pid)
        rows.append(
            {
                "id": pid,
                "label": p["label"],
                "human": p["human"],
                "repo": p["repo"],
                "branch": p["branch"],
                "authority": p["authority"],
                "cached": bool(meta),
                "bundled": meta.get("bundled", False),
                "commit": meta.get("commit", "")[:8],
                "commit_date": meta.get("commit_date", "")[:10],
                "files": meta.get("file_count", 0),
            }
        )
    if as_json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
        return
    print(f"cache: {CACHE}\n")
    for r in rows:
        state = (
            f"{r['commit']} {r['commit_date']} {r['files']} md"
            + ("  bundled" if r["bundled"] else "")
            if r["cached"]
            else "未同步"
        )
        print(f"{r['id']:<14} {state:<30} {r['authority']}")
        print(f"  {r['label']}")
        print(f"  {r['human']}")
        print(f"  {r['repo']}  [{r['branch']}]")
    print("\n先 sync，再 search；verify 可检查远端是否有更新。")


def print_status() -> None:
    print(f"cache: {CACHE}\n")
    if not CACHE.exists():
        print("cache 不存在。先运行: sync all")
        return
    for pid in PRODUCTS:
        meta = read_meta(pid)
        if not meta:
            print(f"{pid:<14} 未同步")
            continue
        state = "bundled" if meta.get("bundled") else f"synced {meta['synced_at']}"
        print(
            f"{pid:<14} {meta['commit'][:8]} {meta['commit_date'][:10]} "
            f"{meta['file_count']:>4} md  {state}"
        )
        print(f"  {meta['subject'][:100]}")


def refresh(products: list[str]) -> None:
    """把用户缓存里的最新 Markdown 覆盖回项目内只读快照。"""
    if CACHE == BUNDLED:
        raise SystemExit(
            "refresh 需要可写的用户缓存：先设置 "
            "UNI_DOCS_CACHE=\"$HOME/.cache/uni-docs\" 再执行。"
        )
    if not BUNDLED.is_dir():
        raise SystemExit(f"项目内快照不存在: {BUNDLED}")
    for pid in products:
        meta = sync_one(pid)
        src = docs_root(pid)
        dst = BUNDLED / pid / PRODUCTS[pid]["docs_root"]
        if not src.is_dir():
            raise SystemExit(f"{pid}: 缓存文档目录不存在: {src}")
        if dst.exists():
            shutil.rmtree(dst)
        dst.parent.mkdir(parents=True, exist_ok=True)
        for path in src.rglob("*.md"):
            target = dst / path.relative_to(src)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, target)
        meta["bundled"] = True
        meta["bundled_at"] = datetime.now().date().isoformat()
        (BUNDLED / pid / "meta.json").write_text(
            json.dumps(meta, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"{pid}: refreshed snapshot {meta['commit'][:8]} {meta['file_count']} md")


def verify(strict: bool = False) -> int:
    stale = 0
    for pid in PRODUCTS:
        meta = read_meta(pid)
        bundled = meta.get("bundled") or is_bundled(pid)
        local = meta.get("commit") if bundled else local_head(pid)
        remote, url = remote_head(pid)
        if remote is None:
            suffix = f"本地 {local[:8]}" if local else "本地未同步"
            print(f"{pid:<14} offline / 无法访问远端（{suffix}）")
            continue
        if local is None:
            print(f"{pid:<14} 未同步  remote {remote[:8]}")
            continue
        prefix = "bundled" if bundled else "local"
        if local == remote:
            print(f"{pid:<14} current {prefix} {local[:8]}  {url}")
        else:
            stale += 1
            print(
                f"{pid:<14} STALE   {prefix} {local[:8]}  "
                f"remote {remote[:8]}  {url}"
            )
    if strict and stale:
        return 1
    return 0


def read_doc(pid: str, rel: str, lines: str | None, show_all: bool) -> None:
    path = resolve_doc(pid, rel)
    text = path.read_text(encoding="utf-8", errors="ignore")
    meta = read_meta(pid)
    all_lines = text.splitlines()
    start, end = 1, len(all_lines) if show_all else 200
    if lines:
        if ":" in lines:
            a, b = lines.split(":", 1)
            start = max(1, int(a or 1))
            end = int(b) if b else len(all_lines)
        else:
            start = max(1, int(lines))
            end = len(all_lines)
    end = min(end, len(all_lines))
    print(f"# {pid}  {path.relative_to(docs_root(pid))}")
    if meta.get("commit"):
        print(f"# commit {meta['commit'][:8]}  {meta['commit_date'][:10]}")
    print()
    for no in range(start, end + 1):
        print(f"{no:>5}  {all_lines[no - 1]}")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="同步与检索 uni-app / uni-app x / uniCloud / HBuilder / vk 官方文档"
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_sources = sub.add_parser("sources", help="列出产品线、入口、仓库和缓存状态")
    p_sources.add_argument("--json", action="store_true")

    p_sync = sub.add_parser("sync", help="克隆或更新本地文档镜像")
    p_sync.add_argument("products", nargs="+", help="产品线 id / 别名，或 all")

    p_refresh = sub.add_parser(
        "refresh", help="把用户缓存中的最新 Markdown 覆盖回项目内快照"
    )
    p_refresh.add_argument("products", nargs="+", help="产品线 id / 别名，或 all")

    sub.add_parser("status", help="查看本地镜像的 commit 与同步时间")

    p_search = sub.add_parser("search", help="在本地镜像中检索 Markdown")
    p_search.add_argument("product", help="产品线 id / 别名，或 all")
    p_search.add_argument("query", help="关键词，多个词用空格分隔")
    p_search.add_argument("--limit", type=int, default=8)
    p_search.add_argument("--scope", help="vk 专用: client 或 admin")
    p_search.add_argument("--path", dest="path_filter", help="只搜路径包含该字符串的文件")
    p_search.add_argument("--json", action="store_true")
    p_search.add_argument(
        "--refresh",
        choices=["auto", "always", "offline"],
        default="auto",
        help="auto=超过 10 分钟才查远端；always=先更新；offline=只用本地",
    )
    p_search.add_argument("--max-age", type=int, default=600, help="auto 模式的检查间隔秒数")
    p_search.add_argument("--no-fuzzy", dest="fuzzy", action="store_false", help="关闭模糊回退")
    p_search.set_defaults(fuzzy=True)

    p_read = sub.add_parser("read", help="读取一篇文档")
    p_read.add_argument("product")
    p_read.add_argument("path", help="相对 docs_root 的路径")
    p_read.add_argument("--lines", help="行范围，如 10:80")
    p_read.add_argument("--all", action="store_true", help="输出全文（默认前 200 行）")

    p_verify = sub.add_parser("verify", help="检查远端是否有更新")
    p_verify.add_argument("--strict", action="store_true", help="有 STALE 时退出码 1")

    sub.add_parser("path", help="打印缓存目录")

    args = parser.parse_args()

    if args.cmd == "sources":
        print_sources(args.json)
        return 0
    if args.cmd == "status":
        print_status()
        return 0
    if args.cmd == "path":
        print(CACHE)
        return 0
    if args.cmd == "verify":
        return verify(args.strict)
    if args.cmd == "sync":
        failed = 0
        for pid in resolve_products(args.products):
            try:
                sync_one(pid)
            except Exception as exc:
                failed += 1
                print(f"[error] {exc}", file=sys.stderr)
        return 1 if failed else 0
    if args.cmd == "refresh":
        failed = 0
        for pid in resolve_products(args.products):
            try:
                refresh([pid])
            except Exception as exc:
                failed += 1
                print(f"[error] {exc}", file=sys.stderr)
        return 1 if failed else 0
    if args.cmd == "search":
        ids = resolve_products([args.product])
        all_results: list[dict] = []
        for pid in ids:
            ensure_synced(pid, refresh=args.refresh, max_age=args.max_age)
            all_results.extend(
                search_one(
                    pid,
                    args.query,
                    args.limit,
                    scope=args.scope,
                    path_filter=args.path_filter,
                    fuzzy=args.fuzzy,
                )
            )
        all_results.sort(key=lambda r: (-r["score"], r["product"], r["path"]))
        all_results = all_results[: args.limit]
        if args.json:
            print(json.dumps(all_results, ensure_ascii=False, indent=2))
        else:
            print_results(all_results)
        return 0
    if args.cmd == "read":
        pid = resolve_product(args.product)
        read_doc(pid, args.path, args.lines, args.all)
        return 0
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
