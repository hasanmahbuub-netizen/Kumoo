"""Turns a raw render into a web image: softens and tints the shadow, trims, resizes, writes WebP.

python3 blender/finish.py in.png out.webp [--width 1600] [--shadow 0.55] [--quality 84] [--no-trim] [--box x,y,w,h]
"""
import argparse
import numpy as np
from PIL import Image


def soften(im, strength=0.55, tint=(38, 32, 74)):
    a = np.asarray(im.convert("RGBA")).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3:] / 255
    # Shadow pixels are pure black with partial alpha; fibres are always brighter than that.
    lit = np.clip(rgb.max(-1, keepdims=True) / 26, 0, 1)
    # Nothing shines through yarn, however dark the fibre; only a shadow is see-through.
    lit = np.maximum(lit, np.clip((alpha - 0.93) / 0.06, 0, 1))
    # Shadows run past the picture, so let them fade out before they reach its edge.
    h, w = alpha.shape[:2]
    edge = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * 0.22), 0, 1)
    fade = np.minimum.outer(edge(h) * 1.6, edge(w)).clip(0, 1)[..., None]
    strength = strength * fade * fade * (3 - 2 * fade)
    out = np.concatenate([rgb * lit + np.array(tint) * (1 - lit), alpha * (lit + (1 - lit) * strength) * 255], -1)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("src"); p.add_argument("out")
    p.add_argument("--width", type=int); p.add_argument("--shadow", type=float, default=0.55)
    p.add_argument("--quality", type=int, default=84); p.add_argument("--no-trim", action="store_true"); p.add_argument("--box")
    o = p.parse_args()
    im = Image.open(o.src)
    if im.mode == "RGBA":
        im = soften(im, o.shadow)
    if o.box:
        x, y, w, h = map(int, o.box.split(","))
        im = im.crop((x, y, x + w, y + h))
    elif im.mode == "RGBA" and not o.no_trim:
        mask = im.getchannel("A").point(lambda v: 255 if v > 6 else 0)
        im = im.crop(mask.getbbox())
    if o.width and o.width < im.width:
        im = im.resize((o.width, round(im.height * o.width / im.width)), Image.LANCZOS)
    im.save(o.out, quality=o.quality, method=6)
    print(o.out, im.size)
