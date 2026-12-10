"""Render a PDF's pages (or a folder of images) into one contact sheet to eyeball layout problems.

  python scripts/contact_sheet.py Project_Proposal.pdf _build/shots/sheet.png [dpi]   # PDF pages, default 50 dpi
  python scripts/contact_sheet.py assets/img _build/shots/img-sheet.jpg              # images, 300 px rows

Look for: near-empty pages, headings stranded at a page bottom, split cards/tables, wrong fonts.
Needs: pip install pymupdf pillow
"""
import math
import sys
from pathlib import Path

from PIL import Image

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.parent.mkdir(parents=True, exist_ok=True)
if src.suffix.lower() == ".pdf":
    import pymupdf
    dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 50
    doc = pymupdf.open(src)
    ims = []
    for i in range(doc.page_count):
        pix = doc[i].get_pixmap(dpi=dpi)
        ims.append(Image.frombytes("RGB", (pix.width, pix.height), pix.samples))
    cols = 6
else:
    files = sorted(p for p in src.iterdir() if p.suffix.lower() in {".webp", ".png", ".jpg", ".jpeg"})
    ims = []
    for f in files:
        im = Image.open(f).convert("RGB")
        ims.append(im.resize((round(im.width * 300 / im.height), 300)))
    cols = 5
w = max(i.width for i in ims); h = max(i.height for i in ims); rows = math.ceil(len(ims) / cols)
sheet = Image.new("RGB", (cols * w + (cols + 1) * 6, rows * h + (rows + 1) * 6), "#777")
for k, im in enumerate(ims):
    sheet.paste(im, (6 + (k % cols) * (w + 6), 6 + (k // cols) * (h + 6)))
sheet.save(out, quality=85)
print(f"{len(ims)} tiles -> {out} {sheet.size}")
