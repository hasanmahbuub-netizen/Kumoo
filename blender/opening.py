"""The opening film: a ball of yarn rolls out of the distance, fills the screen, then backs off to its place in KUMOO.

The ball always sits in the middle of the square picture, so the page can move the whole picture to the last O.
The page needs these numbers too (src/components/home/Opening.tsx): FPS, PEAK, FRAMES, FOV, R and distance().
Args: output folder, then optionally the frame numbers to render.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cow import *

FRAMES, COVER, PEAK = 46, 25, 26
FOV, R, FAR, NEAR, END = math.radians(40), 1.45, 64.0, 2.7, 9.0
CENTER = Vector((0, 0, 1.6))
out, *only = args()
os.makedirs(out, exist_ok=True)
smooth = lambda t: t * t * (3 - 2 * t)


def distance(f):
    if f <= COVER:
        return FAR * (NEAR / FAR) ** (f / COVER) ** 1.15
    if f <= PEAK:
        return NEAR
    t = (f - PEAK) / (FRAMES - 1 - PEAK)
    return NEAR * (END / NEAR) ** (1 - (1 - t) ** 2.4)


def pose(cam, ball, f):
    t = min(1, f / COVER)
    side, lean = math.radians(46) * (1 - smooth(t)), math.radians(-16) * (1 - smooth(t))
    up = math.radians(13 + 9 * (1 - smooth(t)))
    d = distance(f)
    way = Vector((math.sin(side) * math.cos(up), -math.cos(side) * math.cos(up), math.sin(up)))
    cam.location = CENTER + way * d
    cam.rotation_mode = "QUATERNION"
    cam.rotation_quaternion = (-way).to_track_quat("-Z", "Y") @ Matrix.Rotation(lean, 3, "Z").to_quaternion()
    back = max(0, (f - PEAK) / (FRAMES - 1 - PEAK))
    ball.rotation_euler = (math.radians(300 - 960 * (1 - f / PEAK) if f <= PEAK else 300 * (1 - back) ** 1.6), 0, 0)
    for o, path in ((cam, "location"), (cam, "rotation_quaternion"), (ball, "rotation_euler")):
        o.keyframe_insert(path, frame=f)


s = reset(1000, 1000, 40)
s.frame_start, s.frame_end = 0, FRAMES - 1
s.render.use_motion_blur, s.render.motion_blur_shutter = True, 0.32
shadow_floor(size=400)
studio(center=(0, 0, 1.4))
cam = camera((0, -9, 3), CENTER)
cam.data.angle, cam.data.clip_start = FOV, 0.02
ball = yarn_ball(tuple(CENTER), R, "violet", strand=0.115, bands=14, per_band=7, density=430, seed=11)
# The loose end wanders off to where the ball came from.
y = np.linspace(0.2, 90, 700)
loose = yarn(np.stack([np.sin(y * 0.33) * (0.35 + y * 0.075) * np.clip(y / 5, 0, 1), y, np.full_like(y, 0.1)], 1), 0.115, "violet", density=420)
for f in range(FRAMES):
    pose(cam, ball, f)
for f in map(int, only) if only else range(FRAMES):
    s.frame_set(f)
    for o in (loose, *loose.children):
        o.hide_render = f > COVER  # Out of sight from here on, and it would hang behind the last O.
    render(f"{out}/{f:02d}.png")
