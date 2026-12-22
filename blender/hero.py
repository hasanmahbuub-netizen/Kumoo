"""Wordmark pieces for the hero. Each is rendered alone with a flat camera, so the page can arrange them.

Args: output folder, then any of: K U M teal violet cow
Every frame is SPAN units wide and tall with the ground PAD units above the bottom edge.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cow import *

SPAN, PX, TILT = 4.4, 1100, math.radians(13)
out, *names = args()
os.makedirs(out, exist_ok=True)


def stage(cx=0.0, samples=110):
    s = reset(PX, PX, samples)
    shadow_floor()
    studio(center=(cx, 0, 1.4))
    t = Vector((cx, 0, 1.62))
    camera(t + Vector((0, -math.cos(TILT), math.sin(TILT))) * 20, t, ortho=SPAN)
    return s


r, lo, hi = 0.43, 0.43, 2.57
for name in names:
    st = Stitches()
    if name in "KUM":
        cx = {"K": 0.78, "U": 1.1, "M": 1.3}[name]
        stage(cx)
        st = Stitches()
        t = lambda *p: st.tube([(x, 0, z) for x, z in p], r, 0.215, "plum")
        if name == "K":
            t((0, lo), (0, hi)); t((0.3, 1.38), (1.5, hi)); t((0.55, 1.55), (1.58, lo))
        elif name == "U":
            a = np.linspace(np.pi, 2 * np.pi, 24)
            t((0, hi), *[(1.1 + 1.1 * math.cos(x), 1.53 + 1.1 * math.sin(x)) for x in a], (2.2, hi))
        else:
            t((0, lo), (0, hi)); t((2.6, lo), (2.6, hi)); t((0.12, hi), (1.3, 1.0)); t((2.48, hi), (1.3, 1.0))
        render(f"{out}/{name}.png")
    elif name in ("teal", "violet"):
        stage(samples=48).render.use_persistent_data = True
        ball = yarn_ball((0, 0, 1.47), 1.45, name, strand=0.115, bands=14, per_band=7, density=430, seed=3 if name == "teal" else 11)
        for i in range(36):
            ball.rotation_euler = (math.radians(i * 10), 0, 0)
            if name == "teal" and i % 2:
                continue
            render(f"{out}/{name}-{i:02d}.png")
    else:
        stage()
        st = Stitches()
        head_group = cow(st)
        for i in range(13):
            turn_head(head_group, math.radians(-33 + i * 5.5))
            render(f"{out}/cow-{i:02d}.png")
