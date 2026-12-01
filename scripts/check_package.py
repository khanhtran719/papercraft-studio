#!/usr/bin/env python3
"""Read-only integrity/link check of this toolkit; never imports example servers."""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def verify_provenance(root, manifest):
    seen = set()
    for entry in manifest["files"]:
        relative = Path(entry["path"])
        if relative.is_absolute() or ".." in relative.parts or entry["path"] in seen:
            raise ValueError("invalid or duplicate provenance path")
        seen.add(entry["path"])
        path = root / relative
        if path.is_symlink():
            raise ValueError(f"symlink in pinned source: {relative}")
        data = path.read_bytes()
        if len(data) != entry["bytes"] or hashlib.sha256(data).hexdigest() != entry["sha256"]:
            raise ValueError(f"pinned source changed: {relative}")
    return len(seen)


def check(root=ROOT):
    manifest = json.loads((root / "provenance.json").read_text())
    count = verify_provenance(root, manifest)
    for path in root.rglob("*"):
        rel = path.relative_to(root)
        if any(part in {".git", "__pycache__", ".venv", "node_modules", "films"} for part in rel.parts):
            continue
        if path.is_symlink():
            raise ValueError(f"unexpected symlink: {rel}")
        if path.is_file() and path.suffix.lower() in {".mp4", ".mov", ".wav", ".m4a", ".mp3", ".zip"}:
            raise ValueError(f"large media/archive copied into toolkit: {rel}")
    docs = list(root.glob("*.md")) + list((root / "docs").glob("*.md"))
    skill = root / ".agents/skills/script-to-papercraft-film"
    docs += [skill / "SKILL.md", root / "examples/cho-trong-tren-chuyen/README.md"]
    docs += list((skill / "references").glob("*.md"))
    links = 0
    for doc in docs:
        for target in re.findall(r"\[[^\]]+\]\(([^)]+)\)", doc.read_text()):
            if "://" in target or target.startswith("#"):
                continue
            target = target.split("#", 1)[0]
            if not (doc.parent / target).exists():
                raise ValueError(f"broken local link in {doc.relative_to(root)}: {target}")
            links += 1
    print(f"PASS package: {count} pinned files, {links} local links; no copied large media")


if __name__ == "__main__":
    try:
        check()
    except (OSError, ValueError, KeyError) as exc:
        print(f"FAIL package: {exc}", file=sys.stderr)
        sys.exit(1)
