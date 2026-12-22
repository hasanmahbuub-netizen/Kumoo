"""Soaks the ink from pages.mjs into ruled paper: python3 blender/diary/paper.py <texture folder>"""
import sys
import numpy as np
from PIL import Image

TEX = sys.argv[1]


def paper_texture(key):
    """Ruled paper with the ink soaked in."""
    path = f"{TEX}/paper-{key}.png"
    ink = Image.open(f"{TEX}/{key}.png").convert("RGBA")
    w, h = ink.size
    g = np.random.default_rng(sum(map(ord, key)))
    base = np.ones((h, w, 3)) * np.array([250, 247, 242.0])
    base += np.asarray(Image.fromarray(g.integers(0, 255, (h // 6, w // 6), dtype=np.uint8)).resize((w, h), Image.BICUBIC))[..., None] / 255 * 5 - 2.5
    base += g.normal(0, 1.6, (h, w, 1))
    rule = np.array([186, 180, 214.0])
    for y in range(150 + 72, h - 30, 84):
        base[y : y + 2] = base[y : y + 2] * 0.42 + rule * 0.58
    mx = 128 if key[1] == "L" else 100
    base[:, mx : mx + 3] = base[:, mx : mx + 3] * 0.35 + np.array([159, 147, 201.0]) * 0.65
    a = np.asarray(ink).astype(float)
    k = a[..., 3:] / 255 * (0.9 + 0.1 * g.random((h, w, 1)))
    out = base * (1 - k) + (a[..., :3] * base / 255 * 0.35 + a[..., :3] * 0.65) * k
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(path)


for i in range(5):
    for side in "LR":
        paper_texture(f"{i}{side}")
