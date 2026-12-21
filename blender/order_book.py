"""The hero animation: the matching engine's order book, flowing back in time.

    node blender/record_book.cjs > blender/book.json
    blender -b --factory-startup -P blender/order_book.py -- OUT_DIR [frame ...]

Left to right is price, height is how much is resting there, and each row is one
moment; new rows rise at the front and move back. Bids are navy, asks orange,
and the gap winding between them is the spread. The recording is followed by a
few empty rows, so the loop closes as one session ends and the next opens.
With frame numbers, renders only those; without, renders the whole loop.
"""
import json
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index("--") + 1:]
OUT = args[0]
ONLY = [int(a) for a in args[1:]]

BOOK = json.load(open(os.path.join(HERE, "book.json")))
SIDE = BOOK["ticksEachSide"]
EMPTY_ROWS = 4
ROWS = BOOK["rows"] + [{"bids": [], "asks": []}] * EMPTY_ROWS

FPS = 24
FRAMES_PER_ROW = 8
FRAMES = len(ROWS) * FRAMES_PER_ROW
VISIBLE = 17          # rows on stage at once
WIDTH, HEIGHT = 1040, 760

TICK, ROW = 0.42, 0.50   # spacing between blocks
BLOCK, DEPTH = 0.36, 0.42
TALLEST = 2.7
LINE = 0.016             # width of the floor lines
WIDER = 40               # squares of floor beyond the book, enough to fill the picture
MOST = max(q for r in ROWS for _, q in r["bids"] + r["asks"])


def linear(hex_colour):
    channels = [int(hex_colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels] + [1]


def material(name, colour):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = m.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = linear(colour)
    shader.inputs["Roughness"].default_value = 0.38
    return m


def block(name, colour):
    """A unit-high block standing on the floor, with softened edges."""
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = name
    for v in o.data.vertices:
        v.co = (v.co.x * BLOCK, v.co.y * DEPTH, v.co.z + 0.5)
    o.data.materials.append(material(name, colour))
    o.hide_render = True
    return o.data


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bid, ask = block("bid", "#0b1738"), block("ask", "#dc5a0c")

# One object per block on stage, moved and resized for each frame.
pool = []
for _ in range((VISIBLE + 1) * (4 * SIDE + 2)):
    o = bpy.data.objects.new("level", bid)
    bevel = o.modifiers.new("soft", "BEVEL")
    bevel.width, bevel.segments = 0.02, 2
    scene.collection.objects.link(o)
    pool.append(o)


def floor_grid():
    """Drafting lines on the floor, one square per price and moment. The lines
    across move back with the rows, so the blocks look carried by the floor."""
    ink = bpy.data.materials.new("line")
    ink.use_nodes = True
    glow = ink.node_tree.nodes.new("ShaderNodeEmission")
    glow.inputs["Color"].default_value = linear("#cbd4ea")
    out = ink.node_tree.nodes["Material Output"]
    ink.node_tree.links.new(glow.outputs["Emission"], out.inputs["Surface"])

    wide, near, far = (SIDE + WIDER) * TICK, -9 * ROW, (VISIBLE + WIDER) * ROW
    def line(name, size, at):
        bpy.ops.mesh.primitive_plane_add(size=1, location=at)
        o = bpy.context.object
        o.name, o.scale = name, (*size, 1)
        o.data.materials.append(ink)
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        return o
    for i in range(-SIDE - WIDER, SIDE + WIDER + 1):
        line("price", (LINE, far - near), ((i + 0.5) * TICK, (near + far) / 2, 0.002))
    return [(j, line("moment", (2 * wide, LINE), (0, j * ROW, 0.002)))
            for j in range(-9, VISIBLE + WIDER)]


def ease(x):
    x = min(max(x, 0), 1)
    return x * x * (3 - 2 * x)


def pose(frame):
    """Stands the blocks where they are at this frame of the loop."""
    now = frame / FRAMES_PER_ROW
    newest = math.floor(now)
    for j, moment in moments:
        moment.location.y = (j + now - newest + 0.5) * ROW
    used = 0
    for back in range(VISIBLE + 1):
        age = now - newest + back                         # rows since this one appeared
        row = ROWS[(newest - back) % len(ROWS)]
        rise = ease(age / 1.6) * ease((VISIBLE - age) / 3)  # up at the front, down at the back
        if rise <= 0.001:
            continue
        for mesh, side in ((bid, row["bids"]), (ask, row["asks"])):
            for tick, quantity in side:
                o = pool[used]
                used += 1
                o.data = mesh
                o.location = (tick * TICK, age * ROW, 0)
                # Square root, so thin levels near the spread can still be seen.
                o.scale = (1, 1, max(0.03, math.sqrt(quantity / MOST) * TALLEST) * rise)
                o.hide_render = False
    for o in pool[used:]:
        o.hide_render = True


# A white floor that shows only the shadows: the page multiplies the film over its paper.
bpy.ops.mesh.primitive_plane_add(size=200)
floor = bpy.context.object
floor.is_shadow_catcher = True
moments = floor_grid()

world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (1, 1, 1, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6

sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy, sun.data.angle = 3.0, math.radians(8)
sun.rotation_euler = (math.radians(42), math.radians(-24), math.radians(-20))
scene.collection.objects.link(sun)

target = bpy.data.objects.new("target", None)
target.location = (0.25, VISIBLE * ROW * 0.40, 0.75)
scene.collection.objects.link(target)
camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
camera.location = (-5.6, -10.6, 8.6)
camera.data.lens = 53
look = camera.constraints.new("TRACK_TO")
look.target = target
scene.collection.objects.link(camera)
scene.camera = camera

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 28
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.render.use_persistent_data = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = WIDTH, HEIGHT
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"

# Lay the picture and its shadows on pure white.
scene.use_nodes = True
nodes, links = scene.node_tree.nodes, scene.node_tree.links
over = nodes.new("CompositorNodeAlphaOver")
over.inputs[1].default_value = (1, 1, 1, 1)
links.new(nodes["Render Layers"].outputs["Image"], over.inputs[2])
links.new(over.outputs["Image"], nodes["Composite"].inputs["Image"])

os.makedirs(OUT, exist_ok=True)
for f in ONLY or range(FRAMES):
    pose(f)
    scene.render.filepath = os.path.join(OUT, f"{f:04d}.png")
    bpy.ops.render.render(write_still=True)
