#!/usr/bin/env python3
"""Generate web thumbnails (max width 640, JPEG q80) for uploaded originals.

Originals stay untouched in assets/images/uploads/ (ComfyUI metadata intact);
the site displays assets/images/thumbs/<name>.jpg and falls back to the
original if a thumbnail is missing.
"""
from pathlib import Path

from PIL import Image

SRC = Path("assets/images/uploads")
DST = Path("assets/images/thumbs")
MAX_WIDTH = 640


def main() -> None:
    DST.mkdir(parents=True, exist_ok=True)
    for path in sorted(SRC.iterdir()):
        if path.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
            continue
        out = DST / (path.stem + ".jpg")
        if out.exists() and out.stat().st_mtime >= path.stat().st_mtime:
            continue
        with Image.open(path) as img:
            img = img.convert("RGB")
            if img.width > MAX_WIDTH:
                height = round(img.height * MAX_WIDTH / img.width)
                img = img.resize((MAX_WIDTH, height), Image.LANCZOS)
            img.save(out, "JPEG", quality=80, optimize=True)
        print(f"{path.name} -> {out} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
