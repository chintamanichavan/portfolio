"""Turns the rendered frames into the film and its still for the page.

    blender -b --factory-startup -P blender/encode.py -- FRAMES_DIR public/media
"""
import os
import sys

import bpy

frames_dir, out = (os.path.abspath(a) for a in sys.argv[sys.argv.index("--") + 1:])
names = sorted(n for n in os.listdir(frames_dir) if n.endswith(".png"))
STILL = names[len(names) // 2]   # shown while the film loads, and when motion is reduced

scene = bpy.context.scene
image = bpy.data.images.load(os.path.join(frames_dir, names[0]))
scene.render.resolution_x, scene.render.resolution_y = image.size
scene.render.fps = 24
scene.view_settings.view_transform = "Standard"

strips = scene.sequence_editor_create().sequences
film = strips.new_image("film", os.path.join(frames_dir, names[0]), 1, 1)
for name in names[1:]:
    film.elements.append(name)
scene.frame_start, scene.frame_end = 1, len(names)

render = scene.render
render.image_settings.file_format = "FFMPEG"
render.ffmpeg.format = "MPEG4"
render.ffmpeg.codec = "H264"
render.ffmpeg.constant_rate_factor = "MEDIUM"
render.ffmpeg.ffmpeg_preset = "BEST"
render.ffmpeg.gopsize = 48
render.ffmpeg.audio_codec = "NONE"
render.use_file_extension = False
render.filepath = os.path.join(out, "order-book.mp4")
bpy.ops.render.render(animation=True)

still = bpy.data.images.load(os.path.join(frames_dir, STILL))
render.image_settings.file_format = "WEBP"
render.image_settings.quality = 82
still.save_render(os.path.join(out, "order-book.webp"), scene=scene)
