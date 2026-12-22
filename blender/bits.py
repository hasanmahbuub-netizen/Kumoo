"""Small reusable pieces: a wooden peg, washi tapes, a chain of crochet for borders. Args: <output>"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cow import *

out = args()[0]
os.makedirs(out, exist_ok=True)


def flat(w, h, span, target=(0, 0, 0)):
    s = reset(w, h, 128)
    c = Vector(target)
    camera(c + Vector((0, 0, 20)), c, ortho=span)
    area((-6, 5, 9), c, 3, 1500, (1, 0.96, 0.9))
    area((7, -4, 8), c, 7, 420, (0.85, 0.9, 1))
    return s


# Peg: two sprung halves seen from the front, clipping downwards.
flat(360, 720, 3.6)
wood = plain("wood", lin("#d9b68c"), rough=0.55)
t = wood.node_tree
b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
tc, mp, no, ra = (t.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB"))
mp.inputs["Scale"].default_value = (9, 0.7, 9)
no.inputs["Scale"].default_value, no.inputs["Detail"].default_value, no.inputs["Distortion"].default_value = 1.6, 7, 0.8
ra.color_ramp.elements[0].position, ra.color_ramp.elements[0].color = 0.32, lin("#b98a5b")
ra.color_ramp.elements[1].position, ra.color_ramp.elements[1].color = 0.66, lin("#edd3ae")
for a, q in ((tc.outputs["Object"], mp.inputs[0]), (mp.outputs[0], no.inputs["Vector"]), (no.outputs[0], ra.inputs[0]), (ra.outputs[0], b.inputs["Base Color"])):
    t.links.new(a, q)
prof = [(-0.3, 1.5), (0.3, 1.5), (0.33, 0.7), (0.29, 0.18), (0.31, -0.5), (0.27, -1.35), (0.18, -1.52), (-0.18, -1.52), (-0.27, -1.35), (-0.31, -0.5), (-0.29, 0.18), (-0.33, 0.7)]
k = len(prof)
o = link(mesh_object("peg", [(x, y, 0) for x, y in prof] + [(x, y, 0.42) for x, y in prof], [tuple(range(k))[::-1], tuple(range(k, 2 * k))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)], wood, smooth=False))
m = o.modifiers.new("b", "BEVEL")
m.width, m.segments = 0.06, 5
steel = plain("steel", lin("#d3d0dc"), rough=0.22, metal=1)
for i in range(4):
    y = 0.12 + i * 0.075
    V, F = tube_mesh([(-0.4, y, 0.36), (-0.3, y, 0.48), (0.3, y + 0.02, 0.48), (0.4, y + 0.02, 0.36)], 0.034, 12)
    link(mesh_object("wire", V, F, steel))
shadow_floor(-0.02)
render(f"{out}/peg.png")

# One row of chain stitches that repeats left to right.
for name in ("violet", "teal", "lilac"):
    n, pitch = 12, 0.5
    flat(1200, 160, n * pitch)
    st = Stitches()
    for i in range(-3, n + 3):
        g = np.random.default_rng(i % n)
        x = (i + 0.5 - n / 2) * pitch
        st.protos_backup = st.protos
        core, fuzz = st.protos[(i % n) % 5]
        M = Matrix.Translation((x, 0, 0.1)) @ Matrix.Rotation(math.radians(-90) + g.normal(0, 0.05), 4, "Z") @ Matrix.Diagonal((0.62, 0.6, 0.6, 1))
        for data in (core, fuzz):
            q = link(bpy.data.objects.new("c", data))
            q.matrix_world, q.color = M, lin(COLORS[name])
    render(f"{out}/chain-{name}.png")
