"""Détoure chaque pièce de l'image éclatée (dernière image de la vidéo) en PNG transparent.
Usage : python scripts/build_pieces.py
Sortie : public/assets/aistudio/pieces/*.png + src/data/pieces.generated.ts
"""
import json, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "public/assets/aistudio/exploded_still.jpg"
OUT = ROOT / "public/assets/aistudio/pieces"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1920, 1080

img = Image.open(SRC).convert("RGB")
rgb = np.asarray(img).astype(np.float32)
lum = rgb @ np.array([0.299, 0.587, 0.114], dtype=np.float32)

def poly_mask(points):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return np.asarray(m) > 0

# Coque : seuil de luminosité, composante principale, petits trous (micro-perforations) rebouchés
shell = (lum > 70)
shell[:, 643:] = False
shell[:300, :] = False
lab, n = ndi.label(shell)
sizes = ndi.sum(shell, lab, range(1, n + 1))
shell = lab == (1 + int(np.argmax(sizes)))
holes = ndi.binary_fill_holes(shell) & ~shell
hl, hn = ndi.label(holes)
for i in range(1, hn + 1):
    if (hl == i).sum() < 6000:
        shell |= hl == i
shell = ndi.binary_closing(shell, iterations=3)

display = poly_mask([(520, 323), (898, 500), (894, 867), (520, 689)]) | poly_mask(
    [(640, 743), (682, 752), (768, 808), (772, 856), (748, 846), (700, 824), (645, 790)])
display &= ~shell

radar = poly_mask([(745, 295), (945, 385), (958, 485), (745, 388)])
spk_top = poly_mask([(857, 262), (930, 255), (952, 300), (952, 405), (905, 360), (880, 300)]) & ~radar
spk_bot = poly_mask([(1049, 566), (1097, 548), (1156, 592), (1162, 650), (1153, 712),
                     (1134, 745), (1090, 753), (1055, 722), (1047, 640)])
compute = poly_mask([(1006, 272), (1343, 421), (1338, 704), (1008, 564)]) & ~spk_bot
yy, xx = np.mgrid[0:H, 0:W]
halo = (xx - 415) ** 2 + (yy - 469) ** 2 <= 19 ** 2
mic = poly_mask([(1002, 716), (1056, 735), (1060, 815), (1006, 792)])

PIECES = {
    "shell": [("shell", shell)],
    "halo": [("halo", halo)],
    "display": [("display", display)],
    "radar": [("radar", radar)],
    "compute": [("compute", compute)],
    "speakers": [("spk_top", spk_top), ("spk_bot", spk_bot)],
    "microphone": [("mic", mic)],
}

meta = {}
for layer, items in PIECES.items():
    meta[layer] = []
    for name, mask in items:
        m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
        ys, xs = np.where(mask)
        x0, x1, y0, y1 = max(xs.min() - 6, 0), min(xs.max() + 7, W), max(ys.min() - 6, 0), min(ys.max() + 7, H)
        rgba = img.copy(); rgba.putalpha(m)
        rgba.crop((x0, y0, x1, y1)).save(OUT / f"{name}.png", optimize=True)
        meta[layer].append({
            "src": f"/assets/aistudio/pieces/{name}.png",
            "left": round(x0 / W * 100, 3), "top": round(y0 / H * 100, 3),
            "width": round((x1 - x0) / W * 100, 3), "height": round((y1 - y0) / H * 100, 3),
        })

ts = "// Généré par scripts/build_pieces.py — ne pas éditer à la main.\n"
ts += "export interface PieceCutout { src: string; left: number; top: number; width: number; height: number }\n"
ts += "export const PIECE_CUTOUTS: Record<string, PieceCutout[]> = " + json.dumps(meta, indent=2) + ";\n"
(ROOT / "src/data/pieces.generated.ts").write_text(ts, encoding="utf-8")

# Aperçu de contrôle : chaque pièce teintée sur l'image
prev = img.copy(); ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
palette = {"shell": (255, 64, 64), "halo": (64, 255, 64), "display": (64, 128, 255), "radar": (255, 255, 64), "compute": (255, 64, 255),
           "speakers": (64, 255, 255), "microphone": (255, 144, 0)}
for layer, items in PIECES.items():
    for _, mask in items:
        col = np.zeros((H, W, 4), np.uint8); col[mask] = (*palette[layer], 110)
        ov = Image.alpha_composite(ov, Image.fromarray(col))
prev = Image.alpha_composite(prev.convert("RGBA"), ov).convert("RGB")
prev.save(ROOT / "scripts/_preview_masks.png")
print("ok", {k: len(v) for k, v in meta.items()})
