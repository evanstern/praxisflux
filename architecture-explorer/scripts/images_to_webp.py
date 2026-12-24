#!/usr/bin/env python3
"""Check generated images, convert them for the site and build a contact sheet.

Usage: python3 -I images_to_webp.py <src dir> <site img dir> <contact-sheet.png> [list.json]
PNG: checks RGBA + transparent corners, resizes to 640 px wide (1200 for "hero"), saves WebP q82.
SVG: copied unchanged. Needs Pillow for PNGs (pip install pillow).
"""
import json, os, shutil, sys

src, dst, sheet = sys.argv[1:4]
listing = sys.argv[4] if len(sys.argv) > 4 else os.path.join(os.path.dirname(src.rstrip("/")), "list.json")
os.makedirs(dst, exist_ok=True)
want = []
if os.path.exists(listing):
    want = [e["file"] for e in json.load(open(listing, encoding="utf-8"))]
files = sorted(os.listdir(src))
pngs = [f for f in files if f.lower().endswith(".png")]
svgs = [f for f in files if f.lower().endswith(".svg")]
have = {os.path.splitext(f)[0] for f in pngs + svgs}
missing = [w for w in want if w not in have]
problems = []
for f in svgs:
    shutil.copy(os.path.join(src, f), os.path.join(dst, f))
    print("svg ", f)
thumbs = []
if pngs:
    try:
        from PIL import Image
    except ImportError:
        sys.exit("Pillow is needed for PNG images: pip install pillow")
    for f in pngs:
        name = os.path.splitext(f)[0]
        im = Image.open(os.path.join(src, f))
        mode = im.mode
        im = im.convert("RGBA")
        w, h = im.size
        corners = [im.getpixel(p)[3] for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))]
        if mode != "RGBA" or max(corners) > 8:
            problems.append(f"{f}: not transparent (mode {mode}, corner alpha {corners})")
        tw = 1200 if name == "hero" else 640
        r = im.resize((tw, round(h * tw / w)), Image.LANCZOS)
        out = os.path.join(dst, name + ".webp")
        r.save(out, "WEBP", quality=82, method=6)
        print(f"webp {name:<24} {w}x{h} -> {r.size[0]}x{r.size[1]} {os.path.getsize(out) // 1024} KB corners {corners}")
        t = im.copy(); t.thumbnail((256, 256))
        bg = Image.new("RGBA", (256, 256), (241, 245, 249, 255))
        bg.alpha_composite(t, ((256 - t.width) // 2, (256 - t.height) // 2))
        thumbs.append(bg)
    cols = 6
    rows = (len(thumbs) + cols - 1) // cols
    S = Image.new("RGB", (cols * 256, max(1, rows) * 256), "white")
    for i, t in enumerate(thumbs):
        S.paste(t.convert("RGB"), ((i % cols) * 256, (i // cols) * 256))
    S.save(sheet)
    print("contact sheet:", sheet)
for m in missing:
    problems.append(f"missing image for list entry: {m}")
for p in problems:
    print("PROBLEM", p)
print(f"\n{len(pngs)} png, {len(svgs)} svg, {len(problems)} problems")
sys.exit(1 if problems else 0)
