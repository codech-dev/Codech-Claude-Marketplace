"""512x512 favicon: the Codech logo on a navy rounded tile with transparent corners
(codech-client-proposal rule: never the bare white logo).
  python scripts/make_favicon.py <codech-logo-white.png> share/favicon.png
Needs: pip install pillow
"""
import sys
from PIL import Image, ImageDraw

S = 512
logo_path, out = sys.argv[1], sys.argv[2]
grad = Image.new("RGBA", (S, S))
draw = ImageDraw.Draw(grad)
for y in range(S):
    t = y / S
    draw.line([(0, y), (S, y)], fill=(int(11 + 10 * t), int(31 + 19 * t), int(53 + 26 * t), 255))
mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=112, fill=255)
tile = Image.new("RGBA", (S, S), (0, 0, 0, 0))
tile.paste(grad, (0, 0), mask)
logo = Image.open(logo_path).convert("RGBA")
w = 368
logo = logo.resize((w, round(logo.height * w / logo.width)), Image.LANCZOS)
tile.alpha_composite(logo, ((S - logo.width) // 2, (S - logo.height) // 2))
tile.save(out)
print("wrote", out)
