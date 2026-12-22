"""Crochets things in Blender: real single-crochet stitches with chenille fibres.

Everything on the site that looks like yarn comes from here. Run a scene with:
  /Applications/Blender.app/Contents/MacOS/Blender -b -P blender/<scene>.py -- <args>
"""
import math
import os
import sys
import bpy
import numpy as np
from mathutils import Matrix, Vector

rng = np.random.default_rng(7)

COLORS = dict(
    plum="#7466ab", violet="#a196cc", lilac="#d6cfea", teal="#93cdd8", sky="#a9d9e0",
    cream="#f7f1ea", pink="#f4b6c9", rose="#e8809c", gray="#b9b2bf", mustard="#d99a2b", ink="#17141f",
)


def lin(hex_color):
    c = hex_color.lstrip("#")
    v = [int(c[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v) + (1.0,)


def args():
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


# ---------------------------------------------------------------- scene

def reset(w, h, samples=96, transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == "METAL"
    s.cycles.device = "GPU"
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 6
    s.cycles.transparent_max_bounces = 8
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.film_transparent = transparent
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    s.render.use_persistent_data = True
    s.view_settings.view_transform = "Khronos PBR Neutral"
    world = bpy.data.worlds.new("w")
    s.world = world
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (0.86, 0.85, 1.0, 1)
    bg.inputs[1].default_value = 0.4
    return s


def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def look_at(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, lens=85, ortho=None):
    cam = bpy.data.cameras.new("cam")
    o = link(bpy.data.objects.new("cam", cam))
    o.location = loc
    look_at(o, target)
    if ortho:
        cam.type, cam.ortho_scale = "ORTHO", ortho
    else:
        cam.lens = lens
    bpy.context.scene.camera = o
    return o


def area(loc, target, size, power, color=(1, 1, 1)):
    l = bpy.data.lights.new("area", "AREA")
    l.energy, l.size, l.color = power, size, color
    o = link(bpy.data.objects.new("area", l))
    o.location = loc
    look_at(o, target)
    return o


def studio(k=1.0, center=(0, 0, 0), r=1.0):
    """Big soft window from the upper left, cool fill, warm rim that lights up the fuzz."""
    c = Vector(center)
    area(c + Vector((-6, -3.5, 6)) * r, c, 3 * r, 1250 * k * r * r, (1, 0.95, 0.88))
    area(c + Vector((7, -5, 2)) * r, c, 6 * r, 170 * k * r * r, (0.8, 0.86, 1))
    area(c + Vector((3, 6, 5)) * r, c, 3 * r, 900 * k * r * r, (1, 0.9, 0.95))


def shadow_floor(z=0, size=200):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z))
    o = bpy.context.object
    o.is_shadow_catcher = True
    o.data.materials.append(plain("floor", (0.9, 0.88, 0.95, 1), rough=1))
    return o


def render(path):
    """Skips pictures that already exist, so a stopped job can carry on where it was."""
    if os.path.exists(path):
        return
    s = bpy.context.scene
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- materials

def plain(name, color, rough=0.5, metal=0.0, coat=0.0, sheen=0.0, sss=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = color
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Sheen Weight"].default_value = sheen
    b.inputs["Subsurface Weight"].default_value = sss
    return m


_yarn = {}


def yarn_material(core=False):
    """Takes its colour from the object, so one material serves every yarn."""
    if core in _yarn:
        try:
            _yarn[core].name
            return _yarn[core]
        except ReferenceError:
            pass
    m = bpy.data.materials.new("yarn_core" if core else "yarn_fibre")
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    n = lambda kind: t.nodes.new(kind)
    out, info = n("ShaderNodeOutputMaterial"), n("ShaderNodeObjectInfo")
    hsv = n("ShaderNodeHueSaturation")
    t.links.new(info.outputs["Color"], hsv.inputs["Color"])
    ramp = n("ShaderNodeMapRange")
    ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = (0.62, 0.74) if core else (0.9, 1.16)
    if core:
        t.links.new(info.outputs["Random"], ramp.inputs["Value"])
    else:
        t.links.new(n("ShaderNodeHairInfo").outputs["Random"], ramp.inputs["Value"])
    t.links.new(ramp.outputs[0], hsv.inputs["Value"])
    dif = n("ShaderNodeBsdfDiffuse")
    t.links.new(hsv.outputs[0], dif.inputs["Color"])
    if core:
        t.links.new(dif.outputs[0], out.inputs[0])
    else:
        tr, mix, sh, add = n("ShaderNodeBsdfTranslucent"), n("ShaderNodeMixShader"), n("ShaderNodeBsdfSheen"), n("ShaderNodeMixShader")
        t.links.new(hsv.outputs[0], tr.inputs["Color"])
        t.links.new(hsv.outputs[0], sh.inputs["Color"])
        sh.inputs["Roughness"].default_value = 0.35
        mix.inputs[0].default_value = 0.4
        add.inputs[0].default_value = 0.12
        for a, b in ((dif, 1), (tr, 2)):
            t.links.new(a.outputs[0], mix.inputs[b])
        for a, b in ((mix, 1), (sh, 2)):
            t.links.new(a.outputs[0], add.inputs[b])
        t.links.new(add.outputs[0], out.inputs[0])
    _yarn[core] = m
    return m


# ---------------------------------------------------------------- fibres and tubes

def mesh_object(name, verts, faces, mat, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(int(i) for i in f) for f in faces])
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if mat:
        me.materials.append(mat)
    me.update()
    return bpy.data.objects.new(name, me)


def fibres(name, roots, dirs, length, width, curl=0.35):
    """One soft bent hair per root."""
    n = len(roots)
    ln = length * rng.uniform(0.55, 1.15, (n, 1))
    j = rng.normal(0, curl, (n, 3))
    d1 = dirs + j * 0.5
    d2 = dirs + j * 1.4
    d1 /= np.linalg.norm(d1, axis=1, keepdims=True)
    d2 /= np.linalg.norm(d2, axis=1, keepdims=True)
    p1 = roots + d1 * ln * 0.5
    p2 = p1 + d2 * ln * 0.5
    pts = np.stack([roots, p1, p2], 1).reshape(-1, 3)
    hair = bpy.data.hair_curves.new(name)
    hair.add_curves([3] * n)
    hair.position_data.foreach_set("vector", pts.astype(np.float32).ravel())
    r = hair.attributes.get("radius") or hair.attributes.new("radius", "FLOAT", "POINT")
    r.data.foreach_set("value", np.tile([width, width * 0.8, width * 0.25], n).astype(np.float32))
    hair.materials.append(yarn_material())
    return bpy.data.objects.new(name, hair)


def frames(path, closed=False):
    """Twist-free frames along a polyline."""
    p = np.asarray(path, float)
    t = np.gradient(p, axis=0)
    if closed:
        t = np.roll(p, -1, 0) - np.roll(p, 1, 0)
    t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
    a = np.array([0, 0, 1.0]) if abs(t[0][2]) < 0.9 else np.array([1.0, 0, 0])
    nrm = [np.cross(t[0], a)]
    nrm[0] /= np.linalg.norm(nrm[0])
    for i in range(1, len(p)):
        v = nrm[-1] - t[i] * np.dot(nrm[-1], t[i])
        nrm.append(v / (np.linalg.norm(v) + 1e-9))
    nrm = np.array(nrm)
    return p, t, nrm, np.cross(t, nrm)


def tube_mesh(path, radius, sides=10, closed=False):
    p, _, n, b = frames(path, closed)
    m = len(p)
    r = np.broadcast_to(np.asarray(radius, float), (m,))
    a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    v = p[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * n[:, None] + np.sin(a)[None, :, None] * b[:, None])
    faces = []
    for i in range(m if closed else m - 1):
        k = (i + 1) % m
        for j in range(sides):
            q = (j + 1) % sides
            faces.append((i * sides + j, i * sides + q, k * sides + q, k * sides + j))
    if not closed:
        faces += [tuple(range(sides))[::-1], tuple((m - 1) * sides + j for j in range(sides))]
    return v.reshape(-1, 3), faces


def tube_fuzz(path, radius, density, length, closed=False):
    """Fibre roots and directions scattered over a tube. Density is fibres per unit of length."""
    p, t, n, b = frames(path, closed)
    if closed:
        p, t, n, b = (np.vstack([x, x[:1]]) for x in (p, t, n, b))
    seg = np.linalg.norm(np.diff(p, axis=0), axis=1)
    cum = np.concatenate([[0], np.cumsum(seg)])
    k = max(1, int(cum[-1] * density))
    s = rng.uniform(0, cum[-1], k)
    i = np.clip(np.searchsorted(cum, s) - 1, 0, len(seg) - 1)
    f = ((s - cum[i]) / (seg[i] + 1e-9))[:, None]
    mix = lambda x: x[i] * (1 - f) + x[i + 1] * f
    a = rng.uniform(0, 2 * np.pi, (k, 1))
    d = np.cos(a) * mix(n) + np.sin(a) * mix(b)
    r = np.broadcast_to(np.asarray(radius, float), (len(p),))
    rr = (r[i] * (1 - f[:, 0]) + r[i + 1] * f[:, 0])[:, None]
    return mix(p) + d * rr * 0.92, d + mix(t) * rng.normal(0.25, 0.3, (k, 1))


def yarn(paths, radius, color, density=900, length=None, width=None, closed=False, sides=8, name="yarn"):
    """Fuzzy yarn along one or many paths."""
    if np.ndim(paths[0]) == 1:
        paths = [paths]
    length = length or radius * 0.85
    width = width or radius * 0.035
    V, F, R, D, base = [], [], [], [], 0
    for p in paths:
        v, f = tube_mesh(p, radius * 0.86, sides, closed)
        V.append(v)
        F += [tuple(x + base for x in q) for q in f]
        base += len(v)
        a, d = tube_fuzz(p, radius * 0.86, density, length, closed)
        R.append(a)
        D.append(d)
    core = link(mesh_object(name, np.vstack(V), F, yarn_material(True)))
    fz = link(fibres(name + "_fuzz", np.vstack(R), np.vstack(D), length, width))
    for o in (core, fz):
        o.color = lin(COLORS.get(color, color))
    fz.parent = core
    return core


# ---------------------------------------------------------------- stitches

class Stitches:
    """Unit-size single crochet stitches (a plump V), instanced over a surface."""

    def __init__(self, variants=5, fibre_count=620, pile=0.17):
        self.protos = []
        for k in range(variants):
            V, F, R, D, base = [], [], [], [], 0
            for side in (-1, 1):
                w = rng.normal(0, 0.03, 4)
                u = np.linspace(0, 1, 9)
                x = side * (0.04 + 0.33 * np.sin(u * np.pi / 2) ** 0.9 + w[0])
                y = -0.62 + 1.24 * u + w[1]
                z = 0.02 + 0.2 * np.sin(u * np.pi) + 0.1 * u + w[2]
                p = np.stack([x, y, z], 1)
                r = 0.235 + 0.115 * np.sin(np.clip(u * 1.05, 0, 1) * np.pi) ** 0.6
                v, f = tube_mesh(p, r * 0.9, 10)
                V.append(v)
                F += [tuple(q + base for q in g) for g in f]
                base += len(v)
                a, d = tube_fuzz(p, r * 0.9, fibre_count / 2 / 1.4, 0)
                R.append(a)
                D.append(d)
            core = mesh_object(f"stitch{k}", np.vstack(V), F, yarn_material(True))
            fuzz = fibres(f"stitch{k}_fuzz", np.vstack(R), np.vstack(D), pile, 0.0068)
            self.protos.append((core.data, fuzz.data))

    def place(self, pos, normal, up, w, h, color, depth=None, scale=1.0, parent=None):
        n = Vector(normal).normalized()
        y = Vector(up)
        y = (y - n * y.dot(n)).normalized()
        x = y.cross(n).normalized()
        depth = depth or (w + h) / 2
        tilt = Matrix.Rotation(rng.normal(0, 0.09), 4, "Z")
        m = Matrix((
            (x.x * w, y.x * h, n.x * depth, pos[0]),
            (x.y * w, y.y * h, n.y * depth, pos[1]),
            (x.z * w, y.z * h, n.z * depth, pos[2]),
            (0, 0, 0, 1),
        )) @ tilt @ Matrix.Scale(scale * rng.uniform(0.96, 1.06), 4)
        core, fuzz = self.protos[rng.integers(len(self.protos))]
        made = []
        for data in (core, fuzz):
            o = link(bpy.data.objects.new("s", data))
            o.matrix_world = m
            o.color = color
            if parent:
                o.parent = parent
            made.append(o)
        return made

    def revolve(self, profile, size, color, center=(0, 0, 0), rot=None, limit=None, parent=None, squash=(1, 1, 1), h=None):
        """Crochets a surface of revolution in the round, starting at the top like a real amigurumi.

        profile: (r, z) points from the starting ring downwards. color: name or f(position) -> name.
        limit: stop after this many stitches (fractions grow the last one). Returns (stitch count, last frame).
        """
        rot = rot or Matrix.Identity(4)
        prof = np.asarray(profile, float)
        seg = np.linalg.norm(np.diff(prof, axis=0), axis=1)
        cum = np.concatenate([[0], np.cumsum(seg)])
        h = h or size * 0.92
        rows = max(2, int(round(cum[-1] / h)))
        h = cum[-1] / rows
        count, last, phase = 0, None, 0.0
        sq = Vector(squash)
        for i in range(rows):
            s0 = (i + 0.5) * h
            r, z = np.interp(s0, cum, prof[:, 0]), np.interp(s0, cum, prof[:, 1])
            r2, z2 = np.interp(s0 + 0.01, cum, prof[:, 0]), np.interp(s0 + 0.01, cum, prof[:, 1])
            tr, tz = r2 - r, z2 - z
            k = max(5, int(round(2 * np.pi * r / size)))
            w = 2 * np.pi * max(r, size * 0.45) / k
            phase += 0.5 / k
            for j in range(k):
                grow = 1.0
                if limit is not None:
                    if count >= limit:
                        return count, last
                    grow = min(1.0, (limit - count) / 1.0)
                a = 2 * np.pi * ((j / k) + phase + 0.0)
                ca, sa = math.cos(a), math.sin(a)
                # each round spirals down by one row, like working in continuous rounds
                pos = Vector((r * ca, r * sa, z + tz / math.hypot(tr, tz) * h * (j / k - 0.5)))
                nrm = Vector((-tz * ca, -tz * sa, tr))
                up = Vector((-tr * ca, -tr * sa, -tz))
                pos, nrm, up = (Vector(q[i2] * f[i2] for i2 in range(3)) for q, f in ((pos, sq), (nrm, Vector((1 / sq.x, 1 / sq.y, 1 / sq.z))), (up, sq)))
                c = color(pos) if callable(color) else color
                wp = rot @ pos + Vector(center)
                last = (wp, (rot.to_3x3() @ nrm).normalized(), (rot.to_3x3() @ up).normalized())
                self.place(wp, last[1], last[2], w * 1.06, h * 1.12, lin(COLORS.get(c, c)), depth=size, scale=max(0.05, grow), parent=parent)
                count += 1
        return count, last

    def tube(self, path, radius, size, color, taper=1.0):
        """A stuffed crocheted cord with rounded ends."""
        p = np.asarray(path, float)
        seg = np.linalg.norm(np.diff(p, axis=0), axis=1)
        cum = np.concatenate([[0], np.cumsum(seg)])
        L = cum[-1]
        fine = np.linspace(0, L, max(40, int(L / size * 4)))
        P, T, N, B = frames(np.stack([np.interp(fine, cum, p[:, i]) for i in range(3)], 1))
        cap = radius * 0.5 * np.pi
        total = L + 2 * cap
        rows = int(round(total / (size * 0.92)))
        col = lin(COLORS.get(color, color))
        for i in range(rows):
            s = (i + 0.5) / rows * total
            if s < cap:
                th = (cap - s) / radius
                q, r, ax = 0.0, radius * math.cos(th), -radius * math.sin(th)
                nz = -math.sin(th)
            elif s > cap + L:
                th = (s - cap - L) / radius
                q, r, ax = L, radius * math.cos(th), radius * math.sin(th)
                nz = math.sin(th)
            else:
                q, r, ax, nz = s - cap, radius, 0.0, 0.0
            f = min(len(fine) - 1, int(q / L * (len(fine) - 1)))
            k = max(5, int(round(2 * np.pi * r / size)))
            w = 2 * np.pi * max(r, size * 0.4) / k
            for j in range(k):
                a = 2 * np.pi * (j / k + i * 0.5 / k)
                d = math.cos(a) * N[f] + math.sin(a) * B[f]
                pos = P[f] + T[f] * ax + d * r
                nrm = d * math.sqrt(max(0, 1 - nz * nz)) + T[f] * nz
                up = T[f] * math.sqrt(max(1e-4, 1 - nz * nz)) - d * nz
                self.place(pos, nrm, up, w * 1.06, total / rows * 1.12, col, depth=size)


def sphere_profile(r, start=0.0, end=math.pi, n=60, z=0.0, power=1.0):
    a = np.linspace(start, end, n)
    return np.stack([r * np.sin(a) ** power, z + r * np.cos(a)], 1)


def fill(profile, color, center=(0, 0, 0), rot=None, squash=(1, 1, 1), shrink=0.97, parent=None):
    """Dark stuffing inside a crocheted shell, so no light leaks between stitches."""
    prof = np.asarray(profile) * shrink
    k = 40
    a = np.linspace(0, 2 * np.pi, k, endpoint=False)
    v = np.stack([np.outer(prof[:, 0], np.cos(a)) * squash[0], np.outer(prof[:, 0], np.sin(a)) * squash[1], np.repeat(prof[:, 1:2], k, 1) * squash[2]], 2).reshape(-1, 3)
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(prof) - 1) for j in range(k)]
    o = link(mesh_object("fill", v, f, yarn_material(True)))
    o.matrix_world = Matrix.Translation(center) @ (rot or Matrix.Identity(4))
    o.color = lin(COLORS.get(color, color))
    if parent:
        o.parent = parent
    return o


# ---------------------------------------------------------------- props

def yarn_ball(center, r, color, strand=0.082, bands=13, per_band=7, density=520, seed=3):
    """A wound ball: bands of parallel strands laid over each other at changing angles."""
    g = np.random.default_rng(seed)
    paths = []
    a = np.linspace(0, 2 * np.pi, 72, endpoint=False)
    core = link(bpy.data.objects.new("ball", None))
    core.location = center
    for b in range(bands):
        q = g.normal(size=4)
        q /= np.linalg.norm(q)
        R = np.array(Matrix.Identity(3) if False else __import__("mathutils").Quaternion(q).to_matrix())
        lift = r - strand * 2.6 + strand * 2.6 * (b / bands)
        for i in range(per_band):
            off = (i - (per_band - 1) / 2) * strand * 1.72 + g.normal(0, strand * 0.12)
            rr = math.sqrt(max(0.02, lift * lift - off * off))
            wob = g.normal(0, strand * 0.12) * np.sin(a * 2 + g.uniform(0, 6))
            ring = np.stack([rr * np.cos(a), rr * np.sin(a), off + wob], 1)
            paths.append(ring @ R.T)
    y = yarn(paths, strand, color, density=density, closed=True, name="ball_yarn")
    y.parent = core
    return core


def hook(tip, handle_end, color="teal"):
    """Aluminium crochet hook with a soft grip."""
    a, b = Vector(tip), Vector(handle_end)
    L = (b - a).length
    metal = plain("alu", lin("#c9c4dc"), rough=0.22, metal=1.0)
    grip = plain("grip", lin(COLORS.get(color, color)), rough=0.45, coat=0.25, sss=0.1)
    root = link(bpy.data.objects.new("hook", None))
    root.location = a
    root.rotation_euler = (b - a).to_track_quat("X", "Z").to_euler()
    x = np.array([0, 0.02, 0.05, 0.09, 0.13, 0.17, 0.2, 0.26, 0.5, 1.0]) * 1.2
    r = np.array([0.002, 0.035, 0.05, 0.055, 0.03, 0.032, 0.05, 0.055, 0.056, 0.056])
    xs = np.linspace(0, L * 0.55, 90)
    v, f = tube_mesh(np.stack([xs, np.where(xs < 0.16, 0.02 * np.sin(xs / 0.16 * np.pi), 0) * 1.0, xs * 0], 1), np.interp(xs, x, r), 24)
    o = link(mesh_object("shaft", v, f, metal))
    o.parent = root
    xs = np.linspace(L * 0.42, L, 60)
    u = (xs - xs[0]) / (xs[-1] - xs[0])
    rr = 0.1 * np.clip(np.minimum(u * 9, (1 - u) * 9), 0.02, 1) ** 0.5 * (1 + 0.12 * np.sin(u * np.pi * 2 - 0.6))
    v, f = tube_mesh(np.stack([xs, xs * 0, xs * 0], 1), rr, 28)
    o = link(mesh_object("grip", v, f, grip))
    o.parent = root
    return root


def bead(center, r, normal=(0, -1, 0), color="ink", parent=None):
    """Glossy safety eye."""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24, location=center)
    o = bpy.context.object
    o.scale = (1, 1, 0.72)
    o.rotation_euler = Vector(normal).to_track_quat("Z", "Y").to_euler()
    bpy.ops.object.shade_smooth()
    o.data.materials.append(plain("bead", lin(COLORS[color]), rough=0.08, coat=1.0))
    if parent:
        o.parent = parent
    return o
