"""The strawberry cow, worked in the order a person would make it."""
from kumo import *

SIZE = 0.172
HEAD = (0, 0, 2.12)


def rot_to(direction, spin=0.0):
    """Rotation that points the starting ring (+Z) along a direction."""
    return Vector(direction).to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Rotation(spin, 4, "Z")


def head_profile():
    p = sphere_profile(1.0, 0.0, math.radians(163))
    p[:, 1] = np.where(p[:, 1] > 0, p[:, 1] * 0.98, p[:, 1] * 0.88)
    return p


def head_color(p):
    if (p - Vector((-0.62, -0.62, 0.42))).length < 0.56 or (p - Vector((0.75, 0.35, 0.62))).length < 0.5:
        return "pink"
    return "cream"


def body_profile():
    z = np.linspace(1.28, 0.05, 40)
    u = (1.28 - z) / 1.23
    r = 0.42 + 0.36 * np.sin(u * np.pi * 0.62)
    top = np.stack([np.linspace(0.02, r[0], 8), np.full(8, 1.3)], 1)
    bottom = np.stack([np.linspace(r[-1], 0.02, 14), np.full(14, 0.03)], 1)
    return np.vstack([top, np.stack([r, z], 1), bottom])


def body_color(p):
    return "pink" if (p - Vector((0.55, -0.5, 0.75))).length < 0.36 else "cream"


def head(st, limit=None):
    prof = head_profile()
    n = st.revolve(prof, SIZE, head_color, HEAD, limit=limit, squash=(1.06, 1, 1))
    if limit is None:
        fill(prof, "cream", HEAD, squash=(1.06, 1, 1))
    return n


def body(st):
    prof = body_profile()
    st.revolve(prof, SIZE, body_color)
    fill(prof, "cream", shrink=0.95)


def blob(st, center, direction, r, length, color, squash=(1, 1, 1), spin=0.0):
    """Small stuffed part: a stretched ball whose starting ring faces `direction`."""
    p = sphere_profile(r)
    p[:, 1] *= length / r
    R = rot_to(direction, spin)
    st.revolve(p, SIZE, color, center, rot=R, squash=squash)
    fill(p, color if isinstance(color, str) else "cream", center, R, squash)


def muzzle(st):
    blob(st, (0, -0.86, 1.86), (0, -1, 0.02), 0.44, 0.34, "pink", squash=(1.3, 0.86, 1))


def ears(st):
    for s in (-1, 1):
        blob(st, (s * 1.14, 0.0, 2.6), (s * 0.55, -0.62, 0.3), 0.25, 0.19, "gray", squash=(1.35, 1.05, 1), spin=s * 0.25)


def legs(st):
    tip = lambda front: (lambda p: "pink" if p.z > front else "cream")
    for s in (-1, 1):
        blob(st, (s * 0.66, -0.42, 0.9), (s * 0.5, -0.8, -0.62), 0.22, 0.42, tip(0.0))
        blob(st, (s * 0.6, -0.72, 0.27), (s * 0.35, -1, 0.06), 0.27, 0.46, tip(0.08))


def bow(st):
    for s in (-1, 1):
        blob(st, (s * 0.27, -0.72, 1.24), (s, -0.25, 0.12), 0.2, 0.24, "rose", squash=(1, 0.75, 1))
    blob(st, (0, -0.8, 1.24), (0, -1, 0), 0.12, 0.11, "rose")


def face():
    for s in (-1, 1):
        d = Vector((s * 0.53, -0.84, 0.2)).normalized()
        bead(Vector(HEAD) + d * 1.09, 0.135, d)
        yarn([(s * 0.2, -1.325, 1.99), (s * 0.2, -1.34, 1.94), (s * 0.2, -1.33, 1.88)], 0.036, "#7b4459", density=1500)
    a = np.linspace(-1, 1, 18)
    yarn(np.stack([0.22 * a, -1.345 + 0.05 * a * a, 1.7 + 0.075 * a * a], 1), 0.026, "#7b4459", density=1500)


class Group:
    """Remembers what is made inside it, so the lot can be moved as one."""

    def __enter__(self):
        self.before = set(bpy.context.scene.objects)
        return self

    def __exit__(self, *_):
        bpy.context.view_layer.update()
        self.objects = [o for o in bpy.context.scene.objects if o not in self.before and not (o.parent and o.parent not in self.before)]
        self.start = [o.matrix_world.copy() for o in self.objects]

    def set(self, matrix):
        for o, m in zip(self.objects, self.start):
            o.matrix_world = matrix @ m


def cow(st):
    """Returns the head as a group, so it can look around."""
    for part in (body, legs, bow):
        part(st)
    with Group() as g:
        for part in (head, muzzle, ears):
            part(st)
        face()
    return g


def turn_head(group, yaw, pitch=0.0):
    pivot = Matrix.Translation((0, 0.05, 1.5))
    group.set(pivot @ Matrix.Rotation(yaw, 4, "Z") @ Matrix.Rotation(pitch, 4, "X") @ pivot.inverted())
