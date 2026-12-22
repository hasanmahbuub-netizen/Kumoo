"""The process section: a cow being crocheted, from the magic ring to the last bit of face.

Args: <output> [first last]     FRAMES pictures with a clear background.
0-29  the head, stitch by stitch, with the hook at work
30-47 body, muzzle, ears, legs, bow, face, each sewn on in turn
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cow import *

FRAMES, WORK = 48, 30
A = args()
out = A[0]
first, last = (int(A[1]), int(A[2])) if len(A) > 2 else (0, FRAMES - 1)
os.makedirs(out, exist_ok=True)
smooth = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, x)))


def spring(x):
    """0 to 1 with a soft overshoot, for parts arriving."""
    x = min(1, max(0, x))
    return 1 - math.exp(-5.2 * x) * math.cos(7.5 * x) * (1 - x)


def stage():
    reset(1080, 960, 72)
    studio(center=(0, 0, 1.6))
    t = Vector((0, 0, 1.62))
    camera(t + Vector((0, -math.cos(0.22), math.sin(0.22))) * 20, t, ortho=4.67)


PARTS = [  # name, frame it starts to arrive, direction it comes from
    ("body", 29, (0, 0.4, -1.6)), ("muzzle", 32, (0, -1.4, 0)), ("ears", 34, (0, 0, 1.3)),
    ("legs", 37, (0, -1.0, -0.8)), ("bow", 40, (0, -1.2, 0.2)), ("face", 42, (0, -0.9, 0)),
]
total = None

for f in range(first, last + 1):
    if os.path.exists(f"{out}/{f:02d}.png"):
        continue
    stage()
    st = Stitches()
    if total is None:
        with Group() as g:
            total, _ = st.revolve(head_profile(), SIZE, head_color, HEAD, squash=(1.06, 1, 1))
        for o in list(g.objects):
            bpy.data.objects.remove(o, do_unlink=True)
    if f < WORK:
        k = f / (WORK - 1)
        n = 4 + (total - 4) * k**1.75
        # The ring starts facing the viewer, then the head slowly rights itself while it turns in the hands.
        tip = smooth(1 - k * 1.05)
        turn = Matrix.Translation(HEAD) @ Matrix.Rotation(math.radians(74) * tip, 4, "X") @ Matrix.Rotation((1 - k) * 2.6, 4, "Z") @ Matrix.Translation(-Vector(HEAD))
        with Group() as g:
            _, at = st.revolve(head_profile(), SIZE, head_color, HEAD, limit=n if k < 1 else None, squash=(1.06, 1, 1))
        # Bring the working edge to the front, where the hook is.
        pos = turn @ at[0]
        c = turn @ Vector(HEAD)
        want, have = math.radians(-38), math.atan2(pos.y - c.y, pos.x - c.x)
        if tip < 0.55:
            turn = Matrix.Translation(HEAD) @ Matrix.Rotation(math.radians(74) * tip, 4, "X") @ Matrix.Rotation((1 - k) * 2.6 + (want - have), 4, "Z") @ Matrix.Translation(-Vector(HEAD))
        g.set(turn)
        pos, nrm = turn @ at[0], (turn.to_3x3() @ at[1]).normalized()
        away = 1 - smooth((k - 0.93) / 0.07)
        off = Vector((2.6, -1.2, -0.6)) * (1 - away)
        tipat = pos + nrm * 0.16 + off
        dip = 0.08 * math.sin(f * 2.4)
        hook(tipat + Vector((-0.12, -0.05, 0.05 + dip)), tipat + Vector((1.28, -1.7, -1.25 + dip)), "teal")
        if k < 0.97:
            a = pos + nrm * 0.12
            t = np.linspace(0, 1, 60)
            b, c2, d = a + Vector((0.35, -0.5, 0.1)), a + Vector((0.2, -0.7, -1.4)), Vector((-0.55, -0.4, -1.3))
            path = [(1 - q) ** 3 * a + 3 * (1 - q) ** 2 * q * b + 3 * (1 - q) * q * q * c2 + q**3 * d for q in t]
            yarn(np.array([tuple(v) for v in path]), 0.058, head_color(Vector(at[0]) - Vector(HEAD)), density=900)
    else:
        with Group() as g:
            head(st)
        for name, start, way in PARTS:
            x = (f - start) / 5
            if x <= 0:
                continue
            with Group() as p:
                (face if name == "face" else {"body": body, "muzzle": muzzle, "ears": ears, "legs": legs, "bow": bow}[name])(*([] if name == "face" else [st]))
            p.set(Matrix.Translation(Vector(way) * (1 - spring(x))))
        wob = 0.06 * math.sin((f - WORK) * 0.9) * math.exp(-(f - WORK) / 7)
        everything = Group()
        everything.objects = [o for o in bpy.context.scene.objects if o.type not in ("LIGHT", "CAMERA") and not o.parent]
        everything.start = [o.matrix_world.copy() for o in everything.objects]
        everything.set(Matrix.Rotation(wob, 4, "Y"))
    render(f"{out}/{f:02d}.png")
