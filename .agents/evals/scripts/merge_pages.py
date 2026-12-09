#!/usr/bin/env python3
"""Merge scenario pages.json fragments into the project, idempotently.

Fragments are produced under evals/runs/<scenario>/pages.fragment.json:
  {"root": "pages-template/vk/demo", "pages": [{"path": "feedback/feedback", ...}]}

Pages are added as a subpackage rooted at `root` (or to the main package when
`root` is empty / "."). Existing entries are left untouched, and duplicate
paths are rejected instead of silently producing an invalid pages.json.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PAGES_JSON = ROOT / "pages.json"
FRAGMENTS = sorted(ROOT.glob(".agents/evals/runs/*/pages.fragment.json"))


def load_json(path: Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise SystemExit(f"{path}: invalid JSON: {exc}") from exc


def main() -> int:
    pages = load_json(PAGES_JSON)
    if not isinstance(pages, dict):
        raise SystemExit("pages.json: root must be an object")

    main_pages = pages.setdefault("pages", [])
    subpackages = pages.setdefault("subPackages", [])
    if not isinstance(main_pages, list) or not isinstance(subpackages, list):
        raise SystemExit("pages.json: pages/subPackages must be arrays")

    added = 0
    for fragment_path in FRAGMENTS:
        fragment = load_json(fragment_path)
        root = str(fragment.get("root", "")).strip().strip("/")
        entries = fragment.get("pages")
        if not isinstance(entries, list) or not entries:
            raise SystemExit(f"{fragment_path}: pages must be a non-empty array")

        target = main_pages if root in ("", ".") else None
        if target is None:
            target = next((p for p in subpackages if str(p.get("root", "")).strip("/") == root), None)
            if target is None:
                target = {"root": root, "pages": []}
                subpackages.append(target)
            target.setdefault("pages", [])
            target_pages = target["pages"]
        else:
            target_pages = target

        existing = {str(p.get("path", "")).strip("/") for p in target_pages}
        for entry in entries:
            if not isinstance(entry, dict) or not entry.get("path"):
                raise SystemExit(f"{fragment_path}: every page needs a path")
            path = str(entry["path"]).strip("/")
            if path in existing:
                print(f"skip existing {root or '<main>'}/{path}")
                continue
            target_pages.append(entry)
            existing.add(path)
            added += 1
            print(f"add {root or '<main>'}/{path}")

    PAGES_JSON.write_text(json.dumps(pages, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"pages.json updated: {added} page(s) added, {len(FRAGMENTS)} fragment(s) read")
    return 0


if __name__ == "__main__":
    sys.exit(main())
