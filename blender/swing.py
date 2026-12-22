"""The cow on a yarn swing. It hangs from the top of the home page, so the ropes leave the picture at the top.

Args: output folder, then optionally the frame numbers to render (0-12, looking left to right).
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cow import *

WIDE, TALL, TILT = 4.4, 8.8, math.radians(5)
ROPE_X = 1.74
out, *only = args()
os.makedirs(out, exist_ok=True)


def wood():
    m = plain("birch", lin("#e3c29a"), rough=0.5, coat=0.12)
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    co, mp, ns, rp, bp = (t.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB", "ShaderNodeBump"))
    mp.inputs["Scale"].default_value = (0.7, 7, 16)
    ns.inputs["Scale"].default_value, ns.inputs["Detail"].default_value, ns.inputs["Distortion"].default_value = 2.2, 8, 0.7
    rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = 0.32, 0.7
    rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = lin("#c39a6b"), lin("#ecd0aa")
    bp.inputs["Strength"].default_value = 0.12
    link_ = t.links.new
    link_(co.outputs["Object"], mp.inputs[0]); link_(mp.outputs[0], ns.inputs["Vector"])
    link_(ns.outputs[0], rp.inputs[0]); link_(rp.outputs[0], b.inputs["Base Color"])
    link_(ns.outputs[0], bp.inputs["Height"]); link_(bp.outputs[0], b.inputs["Normal"])
    return m


def seat():
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.12, -0.12))
    o = bpy.context.object
    o.scale = (4.0, 1.3, 0.2)
    bpy.ops.object.transform_apply(location=False, scale=True)
    bev = o.modifiers.new("b", "BEVEL")
    bev.width, bev.segments = 0.09, 6
    o.data.materials.append(wood())
    for p in o.data.polygons:
        p.use_smooth = True


def ropes():
    for s in (-1, 1):
        x = s * ROPE_X
        z = np.linspace(-0.3, 9.6, 420)
        strands = []
        for k in range(2):
            a = z * 7.5 * s + k * np.pi
            strands.append(np.stack([x + 0.062 * np.cos(a), -0.12 + 0.062 * np.sin(a), z], 1))
        yarn(strands, 0.085, "plum", density=1500, length=0.075)
        # A few turns around the rope above the seat, and the knot that holds it from below.
        a = np.linspace(0, 2 * np.pi * 3.5, 90)
        yarn(np.stack([x + 0.17 * np.cos(a), -0.12 + 0.17 * np.sin(a), 0.07 + a * 0.0135], 1), 0.07, "teal", density=1500, length=0.06)
        t = np.linspace(0, 2 * np.pi, 60)
        yarn(np.stack([x + 0.13 * np.cos(2 * t), -0.12 + 0.13 * np.sin(2 * t), -0.34 + 0.06 * np.sin(3 * t)], 1), 0.095, "plum", density=1500, length=0.08)
        for j in range(5):
            u = np.linspace(0, 1, 10)
            d = rng.normal(0, 0.09, 2)
            yarn(np.stack([x + d[0] * u, -0.12 + d[1] * u, -0.38 - (0.34 + rng.uniform(-0.05, 0.05)) * u], 1), 0.04, "plum", density=1200, length=0.05)


s = reset(800, 1600, 90)
studio(center=(0, 0, 1.4))
mid = Vector((0, 0, TALL / 2 - 0.95))
camera(mid + Vector((0, -math.cos(TILT), math.sin(TILT))) * 20, mid, ortho=TALL)
seat()
ropes()
head_group = cow(Stitches())
for i in map(int, only) if only else range(13):
    turn_head(head_group, math.radians(-33 + i * 5.5), math.radians(3))
    render(f"{out}/swing-{i:02d}.png")
