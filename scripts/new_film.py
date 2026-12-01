#!/usr/bin/env python3
"""Create a local authoring dossier. No renderer, network, TTS or media writes."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEMPLATES = ROOT / ".agents/skills/script-to-papercraft-film/assets/film-template"


def create_film(films_dir, slug, script, title=None):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) or len(slug) > 64:
        raise ValueError("slug cần 1–64 ký tự a-z, 0-9, phân cách bằng một dấu gạch nối")
    title = slug if title is None else title.strip()
    if not title:
        raise ValueError("tên phim không được rỗng")
    data = Path(script).read_bytes()
    text = data.decode("utf-8-sig")
    if not text.strip() or "\x00" in text:
        raise ValueError("kịch bản phải là văn bản UTF-8 không rỗng, không chứa NUL")

    # Validate all inputs/templates before creating output directories.
    payload = {}
    for name in ("brief.md", "characters.json", "environments.json", "timeline.json",
                 "storyboard.csv", "edit-decisions.json", "review.md"):
        raw = (TEMPLATES / name).read_bytes()
        if name.endswith(".json"):
            json.loads(raw)
        payload[name] = raw
    payload["source.txt"] = data
    metadata = {
        "schemaVersion": 1, "slug": slug, "title": title, "status": "initialized",
        "source": {"file": "source.txt", "originalName": Path(script).name,
                   "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()},
        "preserveFullScript": True,
        "format": {"width": 1920, "height": 1080, "fps": 30, "container": "mp4"},
        "targetDurationSeconds": None, "mediaDirectory": None,
        "verificationStatus": "not-run",
    }
    # Written last: metadata marks a fully written dossier, not a render success.
    payload["film.json"] = (json.dumps(metadata, ensure_ascii=False, indent=2) + "\n").encode()
    films_dir = Path(films_dir).absolute()
    if films_dir.is_symlink():
        raise ValueError("thư mục films không được là symlink")
    # Resolve OS aliases such as macOS /var -> /private/var, but never accept
    # a redirected films directory or a pre-existing film target.
    films_dir = films_dir.parent.resolve() / films_dir.name
    films_dir.mkdir(parents=True, exist_ok=True)
    dest = films_dir / slug
    dest.mkdir()  # Atomic reservation: never reuse/overwrite an existing directory or link.
    created = []
    try:
        for name, raw in payload.items():
            target = dest / name
            with target.open("xb") as stream:
                created.append(target)
                stream.write(raw)
    except BaseException:
        # Only remove files this invocation created, never another film/directory tree.
        for path in reversed(created):
            path.unlink()
        try:
            dest.rmdir()
        except OSError:
            pass
        raise
    return dest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--slug", required=True)
    parser.add_argument("--script", type=Path, required=True)
    parser.add_argument("--title")
    parser.add_argument("--films-dir", type=Path, default=ROOT / "films",
                        help="thư mục hồ sơ cục bộ; mặc định <project>/films")
    args = parser.parse_args()
    try:
        dest = create_film(args.films_dir, args.slug, args.script, args.title)
    except (OSError, ValueError) as exc:
        print(f"new_film: {exc}", file=sys.stderr)
        return 2
    print(f"Đã tạo hồ sơ: {dest}\nChưa dựng phim, tạo voice hoặc render media.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
