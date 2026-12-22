"""The diary: a real notebook on a desk, and its pages turning.

Args: <textures from diary/pages.mjs> <output> still 0 1 2 3 4     -> spread-N.png
      <textures> <output> flip N [first last]                      -> flip-N/FF.png (spread N to N+1)
Add "draft" anywhere for a quick look.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cow import *

A = [a for a in args() if a != "draft"]
DRAFT = "draft" in args()
TEX, OUT, MODE = A[0], A[1], A[2]
os.makedirs(OUT, exist_ok=True)
W, H, SPREADS, FLIP = 5.0, 7.0, 5, 24
RES = (1200, 800) if DRAFT else (2400, 1600)
# The part of the picture that changes while a page turns: left, right, bottom, top.
REGION = (0.12, 0.88, 0.06, 1.0)
CARDS = json.load(open(f"{TEX}/cards.json"))
# name: centre x, centre y (page units from the top left), tilt in degrees, kind
LAYOUT = {
    "0L-note": (3.95, 5.55, -7, "note"), "0R-photo": (2.55, 2.55, -4, "photo"),
    "1R-photo": (2.6, 3.75, 3, "photo"), "1R-note": (1.15, 6.05, -5, "note"),
    "2R-photo": (2.45, 3.05, -2.5, "photo"), "2R-note": (4.0, 6.0, 8, "note"),
    "3R-photo": (2.55, 2.75, 2.5, "photo"), "4R-photo": (2.5, 2.75, -3, "photo"),
}


# ---------------------------------------------------------------- paper that bends

S = np.concatenate([np.linspace(0, 1.2, 40), np.linspace(1.24, W, 60)])


def rest(s):
    """Angle of an open page: steep out of the spine, then almost flat."""
    return 1.02 * np.exp(-s / 0.42) - 0.028


def bend(p, y):
    """Page curve at height y for turn progress p (0 right, 1 left): x, z and tangent angle along S."""
    if p <= 0 or p >= 1:
        e = np.full_like(S, float(p))
    else:
        lag = 0.8 * (1 - S / W) + 0.3 * (0.5 + y / H)
        e = np.clip(p * 2.1 - 1.1 * lag, 0, 1)
        e = e * e * (3 - 2 * e)
    a = rest(S) * (1 - e) + (np.pi - rest(S)) * e
    ds = np.diff(S)
    m = (a[1:] + a[:-1]) / 2
    x = np.concatenate([[0], np.cumsum(np.cos(m) * ds)])
    z = 0.2 + np.concatenate([[0], np.cumsum(np.sin(m) * ds)])
    # A turning sheet floats just clear of whatever is stuck to the pages below it.
    z = z + 0.11 * min(1, p * 14, (1 - p) * 14) * np.clip(S / 0.35, 0, 1) if 0 < p < 1 else z
    return x, z, a


def on_page(side, p, u, v, h):
    """Page coordinates (from the top left of that page) plus height above the paper -> world."""
    s = u if side == "R" else W - u
    y = H / 2 - v
    x, z, a = bend(p, y)
    xx, zz, aa = (np.interp(s, S, q) for q in (x, z, a))
    k = h if side == "R" else -h
    return (xx - np.sin(aa) * k, y, zz + np.cos(aa) * k)


def image_material(name, path, rough=0.7, coat=0.0, through=0.0, bump=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    img = t.nodes.new("ShaderNodeTexImage")
    img.image = bpy.data.images.load(path, check_existing=True)
    img.extension = "EXTEND"
    t.links.new(img.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.12
    if bump:
        n, bp, tc = t.nodes.new("ShaderNodeTexNoise"), t.nodes.new("ShaderNodeBump"), t.nodes.new("ShaderNodeTexCoord")
        n.inputs["Scale"].default_value = 420
        n.inputs["Detail"].default_value = 4
        bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = 0.01
        t.links.new(tc.outputs["UV"], n.inputs["Vector"])
        t.links.new(n.outputs[0], bp.inputs["Height"])
        t.links.new(bp.outputs[0], b.inputs["Normal"])
    if through:
        out = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL")
        tr, mix = t.nodes.new("ShaderNodeBsdfTranslucent"), t.nodes.new("ShaderNodeMixShader")
        mix.inputs[0].default_value = through
        t.links.new(img.outputs[0], tr.inputs[0])
        t.links.new(b.outputs[0], mix.inputs[1])
        t.links.new(tr.outputs[0], mix.inputs[2])
        t.links.new(mix.outputs[0], out.inputs[0])
    return m


def tape_material(color):
    m = plain("tape", lin(color), rough=0.45)
    t = m.node_tree
    out = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL")
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    tr, mix = t.nodes.new("ShaderNodeBsdfTransparent"), t.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = 0.62
    t.links.new(tr.outputs[0], mix.inputs[1])
    t.links.new(b.outputs[0], mix.inputs[2])
    t.links.new(mix.outputs[0], out.inputs[0])
    return m


def grid(name, us, vs, f, mat, collect):
    """A sheet: f(u, v) -> world for u, v in 0..1 grids, with matching UVs."""
    V = [f(u, v) for v in vs for u in us]
    n = len(us)
    F = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(vs) - 1) for i in range(n - 1)]
    o = link(mesh_object(name, V, F, mat))
    uv = o.data.uv_layers.new()
    co = np.array([(us[k % n], 1 - vs[k // n]) for poly in F for k in poly], dtype=np.float32)
    uv.data.foreach_set("uv", co.ravel())
    collect.append(o)
    return o


_mats = {}


def cached(key, make):
    if key not in _mats:
        _mats[key] = make()
    return _mats[key]


def draw_page(side, spread, p, collect, press=1.0):
    """One face of a sheet with everything stuck to it. press < 1 flattens the photos and notes."""
    key = f"{spread}{side}"
    mat = cached(key, lambda: image_material(key, f"{TEX}/paper-{key}.png", rough=0.82, through=0.1, bump=0.12))
    us = S / W if side == "R" else (1 - S / W)[::-1]
    grid(key, us, np.linspace(0, 1, 36), lambda u, v: on_page(side, p, u * W, v * H, 0.004), mat, collect)
    for name, (cx, cy, tilt, kind) in LAYOUT.items():
        if not name.startswith(key):
            continue
        w, h = CARDS[name]
        t = math.radians(-tilt)
        place = lambda lx, ly, lh, c=(cx, cy), t=t: on_page(side, p, c[0] + lx * math.cos(t) + ly * math.sin(t), c[1] - lx * math.sin(t) + ly * math.cos(t), 0.006 + lh * press)
        if kind == "photo":
            curl = lambda u, v: 0.022 + 0.05 * (abs(2 * u - 1) ** 5) * v + 0.03 * v ** 3
            m = cached(name, lambda: image_material(name, f"{TEX}/{name}.png", rough=0.35, coat=0.35))
        else:
            curl = lambda u, v: 0.014 + 0.2 * v ** 2.6 * (0.75 + 0.4 * u)
            m = cached(name, lambda: image_material(name, f"{TEX}/{name}.png", rough=0.85))
        k = np.linspace(0, 1, 22)
        grid(name, k, k, lambda u, v: place((u - 0.5) * w, (v - 0.5) * h, curl(u, v)), m, collect)
        if kind == "photo":
            tm = cached("tape" + side + str(spread % 2), lambda: tape_material("#a9d9e0" if spread % 2 else "#d0c8e3"))
            g = np.random.default_rng(spread + 5)
            teeth = g.uniform(-0.02, 0.02, (2, 40))
            tt, tw, th = math.radians(g.uniform(-9, 9)), 1.15, 0.36
            def strip(u, v):
                i = min(39, int(v * 39))
                lx = (u - 0.5) * tw + (teeth[0][i] * (u < 0.02) + teeth[1][i] * (u > 0.98)) * 1.6
                ly = (v - 0.5) * th
                x, y = lx * math.cos(tt) - ly * math.sin(tt), lx * math.sin(tt) + ly * math.cos(tt)
                return place(x, y - h / 2 + 0.02, 0.05 if y > -0.02 else 0.05 - 0.036 * min(1, (-y - 0.02) / 0.06))
            grid("tape", np.linspace(0, 1, 16), np.linspace(0, 1, 26), strip, tm, collect)


# ---------------------------------------------------------------- the book and the desk

def book():
    edge = bpy.data.materials.new("page_edges")
    edge.use_nodes = True
    t = edge.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    uv, wave, ramp = t.nodes.new("ShaderNodeTexCoord"), t.nodes.new("ShaderNodeTexNoise"), t.nodes.new("ShaderNodeMix")
    mp = t.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.6, 60, 1)
    t.links.new(uv.outputs["UV"], mp.inputs[0])
    t.links.new(mp.outputs[0], wave.inputs["Vector"])
    ramp.data_type = "RGBA"
    ramp.inputs[6].default_value, ramp.inputs[7].default_value = lin("#a59db3"), lin("#fbf8f3")
    t.links.new(wave.outputs[0], ramp.inputs[0])
    t.links.new(ramp.outputs[2], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.9
    x, z, _ = bend(0, 0)
    for sgn in (1, -1):
        tmp = []
        k = len(S)
        us, vs = np.linspace(0, 1, k), np.linspace(0, 1, 10)
        ix = lambda u: int(round(u * (k - 1)))
        flare = lambda v: 0.05 * (1 - v) ** 1.5
        for y in (-H / 2, H / 2):
            grid("edge", us, vs, lambda u, v: (sgn * (x[ix(u)] + flare(1 - v) * u), y, 0.1 + (z[ix(u)] - 0.012 - 0.1) * (1 - v)), edge, tmp)
        grid("edge", np.linspace(0, 1, 30), vs, lambda u, v: (sgn * (x[-1] + flare(1 - v)), (u - 0.5) * H, 0.1 + (z[-1] - 0.012 - 0.1) * (1 - v)), edge, tmp)
        grid("top", us, np.linspace(0, 1, 4), lambda u, v: (sgn * x[ix(u)], (0.5 - v) * H, z[ix(u)] - 0.012), edge, tmp)
    cloth = plain("cloth", lin("#9a90bf"), rough=0.95, sheen=0.5)
    t = cloth.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    br, bp, tc = t.nodes.new("ShaderNodeTexNoise"), t.nodes.new("ShaderNodeBump"), t.nodes.new("ShaderNodeTexCoord")
    br.inputs["Scale"].default_value = 60
    t.links.new(tc.outputs["Object"], br.inputs["Vector"])
    t.links.new(br.outputs[0], bp.inputs["Height"])
    bp.inputs["Strength"].default_value = 0.4
    bp.inputs["Distance"].default_value = 0.02
    t.links.new(bp.outputs[0], b.inputs["Normal"])
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.055))
    c = bpy.context.object
    c.scale = (2 * x[-1] + 0.5, H + 0.36, 0.09)
    bpy.ops.object.transform_apply(scale=True)
    mod = c.modifiers.new("b", "BEVEL")
    mod.width, mod.segments = 0.045, 4
    c.data.materials.append(cloth)


def desk():
    bpy.ops.mesh.primitive_plane_add(size=60)
    o = bpy.context.object
    m = plain("desk", (1, 1, 1, 1), rough=0.6)
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    n = t.nodes.new
    tc, mp, grain, fine, mp2, brick = n("ShaderNodeTexCoord"), n("ShaderNodeMapping"), n("ShaderNodeTexNoise"), n("ShaderNodeTexNoise"), n("ShaderNodeMapping"), n("ShaderNodeTexBrick")
    mp.inputs["Scale"].default_value = (0.22, 3.2, 1)
    mp2.inputs["Scale"].default_value = (0.9, 26, 1)
    for x in (mp, mp2, brick):
        t.links.new(tc.outputs["Object"], x.inputs["Vector"] if x is brick else x.inputs[0])
    t.links.new(mp.outputs[0], grain.inputs["Vector"])
    t.links.new(mp2.outputs[0], fine.inputs["Vector"])
    grain.inputs["Scale"].default_value, grain.inputs["Detail"].default_value, grain.inputs["Distortion"].default_value = 1.4, 8, 1.6
    fine.inputs["Scale"].default_value, fine.inputs["Detail"].default_value = 1.5, 6
    brick.inputs["Scale"].default_value = 1
    brick.inputs["Brick Width"].default_value, brick.inputs["Row Height"].default_value = 19, 2.7
    brick.inputs["Mortar Size"].default_value, brick.inputs["Mortar Smooth"].default_value = 0.018, 0.6
    brick.inputs["Color1"].default_value, brick.inputs["Color2"].default_value = (1, 1, 1, 1), (0.9, 0.89, 0.9, 1)
    brick.inputs["Mortar"].default_value = (0.3, 0.27, 0.36, 1)
    mix = n("ShaderNodeValToRGB")
    e = mix.color_ramp.elements
    e[0].position, e[0].color = 0.28, lin("#cdc5c3")
    e[1].position, e[1].color = 0.62, lin("#f3efec")
    t.links.new(grain.outputs[0], mix.inputs[0])
    mr = n("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value, mr.inputs["To Min"].default_value = 0.3, 0.6, 0.84
    t.links.new(fine.outputs[0], mr.inputs[0])
    prev = mix.outputs[0]
    for src in (mr.outputs[0], brick.outputs[0]):
        k = n("ShaderNodeMix")
        k.data_type, k.blend_type = "RGBA", "MULTIPLY"
        k.inputs[0].default_value = 1
        t.links.new(prev, k.inputs[6])
        t.links.new(src, k.inputs[7])
        prev = k.outputs[2]
    t.links.new(prev, b.inputs["Base Color"])
    bp = n("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.35, 0.03
    t.links.new(prev, bp.inputs["Height"])
    t.links.new(bp.outputs[0], b.inputs["Normal"])
    o.data.materials.append(m)


def scissors(at, angle):
    root = link(bpy.data.objects.new("scissors", None))
    root.location, root.rotation_euler = at, (0, 0, angle)
    metal, grip = plain("steel", lin("#d8d5e2"), rough=0.2, metal=1), plain("sgrip", lin("#a9d9e0"), rough=0.4, coat=0.3)
    for s in (-1, 1):
        half = link(bpy.data.objects.new("half", None))
        half.parent, half.rotation_euler = root, (0, 0, s * 0.13)
        v = [(-0.09 * s, -0.3, 0), (0.1 * s, -0.3, 0), (0.1 * s, 0.4, 0), (0.0, 1.9, 0), (-0.09 * s, 0.4, 0)]
        z = 0.09 + 0.02 * s
        verts = [(a, b, z) for a, b, _ in v] + [(a, b, z + 0.035) for a, b, _ in v]
        k = len(v)
        o = link(mesh_object("blade", verts, [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)], metal, smooth=False))
        o.parent = half
        a = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        ring = np.stack([-0.27 * s + 0.26 * np.cos(a), -0.98 + 0.36 * np.sin(a), a * 0 + 0.11], 1)
        V, F = tube_mesh(ring, 0.075, 14, True)
        o = link(mesh_object("loop", V, F, grip))
        o.parent = half
        V, F = tube_mesh([(-0.13 * s, -0.68, 0.11), (-0.03 * s, -0.42, 0.11), (0, -0.2, 0.11)], [0.075, 0.08, 0.07], 14)
        o = link(mesh_object("neck", V, F, grip))
        o.parent = half
    bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.06, location=(0, 0, 0.15), vertices=32)
    bpy.context.object.data.materials.append(metal)
    bpy.context.object.parent = root


def window_light():
    """Late-morning sun through a window with a plant on the sill."""
    d = Vector((0.62, -0.5, -0.92)).normalized()
    l = bpy.data.lights.new("sun", "SUN")
    l.energy, l.angle, l.color = 3.6, math.radians(2.4), (1, 0.93, 0.84)
    o = link(bpy.data.objects.new("sun", l))
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    g = np.random.default_rng(21)
    q = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
    base = Matrix.Translation(-d * 14) @ q
    mat = plain("gobo", (0, 0, 0, 1))
    V, F = [], []
    def quad(cx, cy, w, h, r=0.0):
        k = len(V)
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            x, y = a * w / 2, b * h / 2
            V.append((cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r), 0))
        F.append((k, k + 1, k + 2, k + 3))
    for x in (-8.3, -1.4, 5.5, 12.4):
        quad(x, 0, 0.42, 40, 0.0)
    for y in (-7.5, 0.9, 9.3):
        quad(0, y, 40, 0.36, 0.0)
    for _ in range(34):
        a, c = g.uniform(0, 6.28), Vector((g.normal(6.6, 1.7), g.normal(4.2, 1.9), 0))
        k, L, w = len(V), g.uniform(0.7, 1.4), g.uniform(0.16, 0.34)
        n = 12
        for i in range(n):
            u = i / n * 2 * math.pi
            x, y = L / 2 * math.cos(u), w * math.sin(u) * (1 - 0.35 * math.cos(u))
            V.append((c.x + x * math.cos(a) - y * math.sin(a), c.y + x * math.sin(a) + y * math.cos(a), 0))
        F.append(tuple(range(k, k + n)))
    o = link(mesh_object("window", V, F, mat, smooth=False))
    o.matrix_world = base
    o.visible_camera = False
    area((-9, 8, 9), (0, 0, 0), 9, 420, (0.86, 0.9, 1))
    area((8, -9, 9), (0, 0, 0), 9, 190, (1, 0.93, 0.95))


def props():
    yarn_ball((-7.15, 4.35, 1.28), 1.28, "violet", strand=0.1, bands=14, density=430, seed=11)
    yarn_ball((-8.3, 1.75, 0.95), 0.95, "teal", strand=0.085, bands=13, density=430, seed=3)
    t = np.linspace(0, 1, 90)
    path = np.stack([-6.4 + 7.6 * t - 0.5 * t**6, 4.35 + 0.42 * np.sin(t * 9) * (1 - 0.4 * t) - 1.0 * t**7, 0.1 - 0.04 * t], 1)
    yarn(path, 0.1, "violet", density=430)
    y = np.linspace(-3.55, -4.75, 40)
    yarn(np.stack([0.1 + 0.28 * np.sin((y + 3.55) * 2.6), y, 0.1 + 0.18 * np.exp((y + 3.55) * 6)], 1), 0.085, "teal", density=500)
    hook((6.35, 0.55, 0.12), (6.95, -3.7, 0.12), "teal")
    scissors((-6.75, -2.2, 0), 0.5)
    for x, y, r in ((6.1, -4.35, 0.15), (6.55, -4.6, 0.15), (-5.95, -4.25, 0.12)):
        bead((x, y, r * 0.75), r, (0.1, -0.1, 1))
    with Group() as g:
        cow(Stitches())
    g.set(Matrix.Translation((6.85, 3.5, 0)) @ Matrix.Rotation(math.radians(-24), 4, "Z") @ Matrix.Scale(0.8, 4))


# ---------------------------------------------------------------- go

s = reset(*RES, 40 if DRAFT else 128, transparent=False)
s.cycles.adaptive_threshold = 0.04 if DRAFT else 0.015
s.world.node_tree.nodes["Background"].inputs[1].default_value = 0.62
desk(); book(); window_light(); props()
camera((0, -9.6, 17.6), (0, -0.12, 0.1), lens=48.5)

if MODE == "still":
    for i in map(int, A[3:]):
        tmp = []
        draw_page("L", i, 1, tmp)
        draw_page("R", i, 0, tmp)
        render(f"{OUT}/spread-{i}.png")
        for o in tmp:
            bpy.data.objects.remove(o, do_unlink=True)
else:
    i = int(A[3])
    a, b = (int(A[4]), int(A[5])) if len(A) > 5 else (0, FLIP - 1)
    j = (i + 1) % SPREADS
    s.cycles.samples = 48
    s.cycles.adaptive_threshold = 0.03
    s.render.resolution_percentage = 100 if DRAFT else 75
    s.render.use_border = s.render.use_crop_to_border = True
    s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = REGION
    for f in range(a, b + 1):
        q = (f + 1) / (FLIP + 1)
        p = q * q * (3 - 2 * q) * 0.55 + q * 0.45
        tmp = []
        loose = lambda k: max(0.12, min(1.0, k * 1.6 - 0.2))
        draw_page("L", i, 1, tmp, loose(1 - p))
        draw_page("R", j, 0, tmp, loose(p))
        draw_page("R", i, p, tmp, loose(1 - p))
        draw_page("L", j, p, tmp, loose(p))
        render(f"{OUT}/flip-{i}/{f:02d}.png")
        for o in tmp:
            bpy.data.objects.remove(o, do_unlink=True)
