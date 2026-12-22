"""Pieces for the crocheting cursor: a hook in six turns, three chain stitches and a bit of loose yarn. All point left to right.

The page needs the sizes below too (src/components/layout/CrochetCursor.tsx). Args: <output>
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from kumo import *

out = args()[0]
os.makedirs(out, exist_ok=True)
YARN = "teal"


def flat(w, h, span, x=0.0, samples=96):
    """Looks straight down; `span` units wide, starting at x."""
    s = reset(w, h, samples)
    next(n for n in s.world.node_tree.nodes if n.type == "BACKGROUND").inputs[1].default_value = 0.8
    c = Vector((x + span / 2, 0, 0))
    camera(c + Vector((0, 0, 20)), c, ortho=span)
    area(c + Vector((-3, 5, 7)), c, 2.5, 700, (1, 0.96, 0.9))
    area(c + Vector((5, -4, 6)), c, 5, 220, (0.85, 0.9, 1))


# The hook: 3.2 units long with its tip at 0.05, in a picture of 3.4 x 0.6.
flat(1360, 240, 3.4)
steel = plain("steel", lin("#d8d3e8"), rough=0.2, metal=1)
grip = plain("grip", lin(COLORS["plum"]), rough=0.42, coat=0.3, sss=0.08)
root = link(bpy.data.objects.new("hook", None))
xs = np.concatenate([np.linspace(0, 0.2, 24), np.linspace(0.23, 2.0, 40)])
rr = np.where(xs < 0.2, 0.118 * np.sqrt(np.clip(1 - ((0.2 - xs) / 0.2) ** 2, 0.0004, 1)), 0.118)
v, f = tube_mesh(np.stack([xs, xs * 0, xs * 0], 1), rr, 40)
shaft = link(mesh_object("shaft", v, f, steel))
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.44, 0.16, 0))
cut = bpy.context.object
cut.scale, cut.rotation_euler = (0.32, 0.2, 1), (0, 0, math.radians(-24))
b = cut.modifiers.new("b", "BEVEL")
b.width, b.segments = 0.06, 6
cut.hide_render = True
m = shaft.modifiers.new("throat", "BOOLEAN")
m.object, m.operation = cut, "DIFFERENCE"
shaft.parent = cut.parent = root
xs = np.linspace(1.5, 3.2, 80)
u = (xs - xs[0]) / (xs[-1] - xs[0])
r = 0.185 * np.clip(np.minimum(u * 7, (1 - u) * 9), 0.01, 1) ** 0.5 * (1 + 0.1 * np.sin(u * np.pi * 2 - 0.4))
v, f = tube_mesh(np.stack([xs, xs * 0, xs * 0], 1), r, 40)
link(mesh_object("grip", v, f, grip)).parent = root
root.location.x = 0.05
for i in range(6):
    root.rotation_euler.x = math.radians(i * 17)
    render(f"{out}/hook-{i}.png")

# One chain stitch, 2.4 x 2 units with its middle in the middle. The next one starts 0.83 further on.
for i in range(3):
    flat(480, 400, 2.4, -1.2)
    Stitches(1, fibre_count=6500, pile=0.15).place((0, 0, 0), (0, 0, 1), (1, 0, 0), 1, 1, lin(COLORS[YARN]))
    render(f"{out}/stitch-{i}.png")

# Loose yarn, 2 x 0.8 units.
flat(400, 160, 2.0)
x = np.linspace(-0.6, 2.6, 40)
yarn(np.stack([x, x * 0, x * 0], 1), 0.24, YARN, density=2600, length=0.15, width=0.0068)
render(f"{out}/strand.png")
