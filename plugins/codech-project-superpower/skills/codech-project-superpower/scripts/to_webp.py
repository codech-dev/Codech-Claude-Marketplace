"""Convert Codex imagegen PNGs (~2 MB each) to web-ready WebP.

  python scripts/to_webp.py assets/gen assets/img
Caps the longest useful side by name prefix: hero* 2000 px, ep*/still* 1600 px, everything else 900 px.
Needs: pip install pillow
"""
import sys
from pathlib import Path

from PIL import Image

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
dst.mkdir(parents=True, exist_ok=True)
for p in sorted(src.glob("*.png")):
    im = Image.open(p).convert("RGB")
    cap = 2000 if p.stem.startswith("hero") else 1600 if p.stem.startswith(("ep", "still")) else 900
    if im.width > cap:
        im = im.resize((cap, round(im.height * cap / im.width)), Image.LANCZOS)
    out = dst / (p.stem + ".webp")
    im.save(out, "WEBP", quality=80, method=6)
    print(f"{out.name:24} {im.size}  {out.stat().st_size // 1024} KB")
