"""Turns finished renders into the files the site serves: python3 blender/export.py <work folder> [hero swing opening cursor process diary bits]"""
import glob, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageEnhance, ImageFilter
from finish import soften

work = sys.argv[1]
what = sys.argv[2:] or ["hero", "swing", "opening", "cursor", "process", "diary", "bits"]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "render")


def sprite(src, dst, width, shadow=0.55, quality=82, box=None):
    im = soften(Image.open(src), shadow)
    if box:
        im = im.crop(box)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, quality=quality, method=6, alpha_quality=80)


jobs = []
add = lambda *a, **k: jobs.append((a, k))
if "hero" in what:
    for f in glob.glob(f"{work}/hero/*.png"):
        n = os.path.basename(f)[:-4]
        if len(n) == 1:
            add(f, f"{out}/hero/{n}.webp", 960, quality=84)
        elif n == "cow-04":  # sits on the receipt, the empty cart and the 404 page
            add(f, f"{out}/hero/{n}.webp", 640, shadow=0)
        elif not n.startswith("cow"):
            ball, i = n.split("-")
            i = int(i) // 2 if ball == "teal" else int(i)
            add(f, f"{out}/hero/{ball}-{i:02d}.webp", 480, quality=68)
if "swing" in what:
    # The ropes repeat every 455 pixels, so one short piece can hang them from any height.
    TOP, ROPE = 700, 455
    for f in glob.glob(f"{work}/swing/*.png"):
        add(f, f"{out}/hero/{os.path.basename(f)[:-4]}.webp", 640, shadow=1, box=(0, TOP, 800, 1600))
    add(f"{work}/swing/swing-06.png", f"{out}/hero/ropes.webp", 640, shadow=1, box=(0, TOP - ROPE, 800, TOP))
if "cursor" in what:
    # One picture for the whole cursor: hooks above each other, then the three stitches, then the loose yarn.
    sheet = Image.new("RGBA", (340, 480))
    lighter = lambda path, by: ImageEnhance.Brightness(ImageEnhance.Color(Image.open(path)).enhance(0.72)).enhance(by)
    for i in range(6):
        sheet.paste(Image.open(f"{work}/cursor/hook-{i}.png").resize((340, 60), Image.LANCZOS), (0, i * 60))
    for i in range(3):
        stitch = lighter(f"{work}/cursor/stitch-{i}.png", 1.2).resize((96, 80), Image.LANCZOS)
        shade = Image.new("RGBA", stitch.size, (20, 52, 74, 0))  # Keeps one stitch apart from the next
        shade.putalpha(stitch.getchannel("A").filter(ImageFilter.GaussianBlur(3)).point(lambda a: a * 0.6))
        sheet.paste(Image.alpha_composite(shade, stitch), (i * 96, 360))
    sheet.paste(lighter(f"{work}/cursor/strand.png", 1.28).resize((80, 32), Image.LANCZOS), (0, 444))
    sheet.save(f"{out}/cursor.webp", quality=88, method=6)
if "process" in what:
    for f in sorted(glob.glob(f"{work}/process/*.png")):
        i = int(os.path.basename(f)[:2])
        add(f, f"{out}/process/{i:02d}.webp", 900, quality=78)
        if i % 2 or i == 0:
            add(f, f"{out}/process/small-{(i + 1) // 2:02d}.webp", 560, quality=76)
if "bits" in what:
    im = Image.open(f"{work}/bits/peg.png")
    add(f"{work}/bits/peg.png", f"{out}/peg.webp", 105, box=(30, 0, 330, 720))
with ThreadPoolExecutor(4) as pool:
    list(pool.map(lambda j: sprite(*j[0], **j[1]), jobs))

if "opening" in what and len(glob.glob(f"{work}/opening/*.png")) >= 46:
    flat = f"{work}/opening-flat"
    os.makedirs(flat, exist_ok=True)

    def lay(f):
        im = soften(Image.open(f), 0.8)
        page = Image.new("RGB", im.size, "#F4F2F8")  # The same colour as .opening in Opening.module.css
        page.paste(im, (0, 0), im)
        page.save(f"{flat}/{os.path.basename(f)}")

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(lay, glob.glob(f"{work}/opening/*.png")))
    for name, size in (("opening", 1000), ("opening-small", 720)):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{flat}/%02d.png",
            "-vf", f"scale={size}:{size}:out_color_matrix=bt709:out_range=tv,format=yuv420p",
            "-c:v", "libx264", "-preset", "veryslow", "-crf", "23", "-bf", "0", "-an", "-movflags", "+faststart",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", f"{out}/hero/{name}.mp4"], check=True)

if "diary" in what:
    os.makedirs(f"{out}/diary", exist_ok=True)
    for f in glob.glob(f"{work}/diary-out/spread-*.png"):
        Image.open(f).convert("RGB").save(f"{out}/diary/{os.path.basename(f)[:-4]}.webp", quality=88, method=6)
    for d in sorted(glob.glob(f"{work}/diary-out/flip-*")):
        if len(glob.glob(f"{d}/*.png")) < 24:
            continue
        i = d[-1]
        for name, order in ((f"turn-{i}", "null"), (f"turn-{i}-back", "reverse")):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "24", "-i", f"{d}/%02d.png",
                "-vf", f"{order},scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p",
                "-c:v", "libx264", "-preset", "veryslow", "-crf", "21", "-g", "3", "-bf", "0", "-an", "-movflags", "+faststart",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", f"{out}/diary/{name}.mp4"], check=True)
print(len(jobs), "sprites")
