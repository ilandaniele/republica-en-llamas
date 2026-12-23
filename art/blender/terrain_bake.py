"""Renders the ground of the conquest map: real heights and satellite colours lit by the game's sun.

Run: sh art/blender/terrain/fetch.sh <folder>             (once: about 19 MB of free data)
     npx tsx art/blender/export_terrain.ts <raster.bin>   (prints the crop of the detailed image)
     blender -b --factory-startup --python art/blender/terrain_bake.py -- <raster.bin> <folder> <out.webp> \
         [pixels per cell] [crop] [cover.webp]
The crop is "first column, first row, end column, end row" in raster cells; without it the image covers
TERRAIN_BOUNDS. The game uses terrain.webp (whole continent, 3), terrain-argentina.webp (DETAIL_BOUNDS, 8) and
terrain-cover.webp: how much rock (red), woods (green) and farmland (blue) there is.
"""
import math
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from terrain import geodata, ground  # noqa: E402
from terrain.raster import Raster, Window, blur, fractal, smoothstep  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1 :]
RASTER, FOLDER, OUT = ARGS[:3]
SCALE = int(ARGS[3]) if len(ARGS) > 3 else 3
COVER = ARGS[8] if len(ARGS) > 8 else None
METRES_PER_CELL = 9000.0
EXAGGERATION = 7.5
#: The sun of MapScene.tsx: north-west, 45 degrees up.
SUN = (math.radians(47), 0, math.radians(139))
COVER_SCALE = 3

raster = Raster(RASTER)
CROP = [int(value) for value in ARGS[4:8]] if len(ARGS) > 7 else [0, 0, raster.cols, raster.rows]
window = Window(CROP, SCALE)
lon, lat = window.of(raster.lon), window.of(raster.lat)
land = smoothstep(0.35, 0.6, window.of(raster.land))
height = np.maximum(geodata.heights(FOLDER, lon[0], lat[:, 0]), 0)
rough = np.abs(height - blur(height, SCALE * 0.6)) / 220
relief = np.clip(blur(rough, SCALE * 0.7), 0, 1)
# Spurs smaller than the survey's grid, only where the land is broken.
height = height + relief * (np.abs(fractal(window, 3, 1.4, 4)) * -520 + 150)
height = height * land
z = height / METRES_PER_CELL * SCALE * EXAGGERATION
gy, gx = np.gradient(z)
slope = np.clip(np.hypot(gx, gy) * 0.8, 0, 1)
colour, cover = ground.paint(
    window, geodata.colours(FOLDER, lon[0], lat[:, 0]), height, relief, slope, land, lon, lat, window.of(raster.river)
)

rows, cols = z.shape


def save(pixels, path):
    """Writes an image as it is, without the colour management of a render."""
    image = bpy.data.images.new("out", pixels.shape[1], pixels.shape[0], alpha=False)
    rgba = np.concatenate([pixels[::-1], np.ones((*pixels.shape[:2], 1))], axis=2).astype(np.float32)
    image.pixels.foreach_set(rgba.ravel())
    image.filepath_raw, image.file_format = os.path.abspath(path), "WEBP"
    image.save(quality=80)


def light_on(surface):
    """Cycles light on a white model of the land: sun, long shadows of the ranges and sky in the valleys."""
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    ys, xs = np.mgrid[0:rows, 0:cols]
    vertices = np.stack([xs - cols / 2 + 0.5, rows / 2 - ys - 0.5, surface], axis=-1).reshape(-1, 3)
    corner = (ys[:-1, :-1] * cols + xs[:-1, :-1]).ravel()
    quads = np.stack([corner, corner + cols, corner + cols + 1, corner + 1], axis=-1)
    mesh = bpy.data.meshes.new("land")
    mesh.vertices.add(len(vertices))
    mesh.vertices.foreach_set("co", vertices.ravel())
    mesh.loops.add(quads.size)
    mesh.loops.foreach_set("vertex_index", quads.ravel())
    mesh.polygons.add(len(quads))
    mesh.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4))
    mesh.polygons.foreach_set("use_smooth", np.ones(len(quads), dtype=bool))
    mesh.update(calc_edges=True)
    bpy.context.collection.objects.link(bpy.data.objects.new("land", mesh))
    material = bpy.data.materials.new("white")
    material.use_nodes = True
    shader = material.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (0.7, 0.7, 0.7, 1)
    shader.inputs["Roughness"].default_value = 1
    mesh.materials.append(material)
    bpy.ops.object.light_add(type="SUN", rotation=SUN)
    sun = bpy.context.active_object
    sun.data.energy, sun.data.angle, sun.data.color = 3.3, math.radians(2.5), (1, 0.95, 0.86)
    bpy.ops.object.camera_add(location=(0, 0, 900))
    camera = bpy.context.active_object
    camera.data.type, camera.data.ortho_scale, camera.data.clip_end = "ORTHO", max(rows, cols), 2000
    scene = bpy.context.scene
    scene.camera = camera
    scene.world = bpy.data.worlds.new("sky")
    scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes["Background"].inputs
    sky["Color"].default_value, sky["Strength"].default_value = (0.62, 0.72, 0.9, 1), 0.5
    scene.render.engine = "CYCLES"
    scene.cycles.device, scene.cycles.samples, scene.cycles.use_denoising = "CPU", 32, True
    scene.view_settings.view_transform = "Raw"
    scene.render.resolution_x, scene.render.resolution_y = cols, rows
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "OPEN_EXR"
    scene.render.filepath = os.path.join(bpy.app.tempdir, "light.exr")
    bpy.ops.render.render(write_still=True)
    image = bpy.data.images.load(scene.render.filepath)
    pixels = np.empty(rows * cols * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    return pixels.reshape(rows, cols, 4)[::-1, :, :3].astype(np.float64)


light = light_on(z)
flat = np.median(light[(slope < 0.02) & (land > 0.5)], axis=0)
light = np.clip(light / flat, 0, 2.2)
linear = colour ** 2.2 * light
save(np.clip(linear, 0, 1) ** (1 / 2.2), OUT)
if COVER:
    step = SCALE // COVER_SCALE if SCALE % COVER_SCALE == 0 else SCALE // 2
    save(blur(cover, step * 0.5)[step // 2 :: step, step // 2 :: step], COVER)
print("TERRAIN_OK", cols, rows, round(float(light.min()), 2), round(float(light.max()), 2))
