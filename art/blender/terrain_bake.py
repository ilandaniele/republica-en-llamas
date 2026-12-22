"""Renders a satellite-style colour and light map of the conquest terrain.

Run: npx tsx art/blender/export_terrain.ts <raster.bin>
     blender -b --factory-startup --python art/blender/terrain_bake.py -- <raster.bin> <out.png> [scale]
The image covers TERRAIN_BOUNDS exactly (north up), so the map shaders can sample it with the relief UVs.
"""
import math
import sys

import bpy
import numpy as np

ARGS = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = ARGS[0], ARGS[1]
SCALE = int(ARGS[2]) if len(ARGS) > 2 else 4
UPSAMPLE = 2
EXAGGERATION = 5.0
BIOME_BLUR = 3.0
METRES_PER_CELL = 9000.0
ROCK = np.array([0.42, 0.36, 0.30])
SNOW = np.array([0.94, 0.95, 0.97])
DRY = np.array([0.66, 0.56, 0.40])
SEA = np.array([0.10, 0.20, 0.30])

raw = open(SRC, "rb").read()
cols, rows = np.frombuffer(raw[:8], dtype="<u4")
cells = np.frombuffer(
    raw[8:], dtype=np.dtype([("h", "<f4"), ("land", "u1"), ("rgb", "u1", 3), ("lon", "<f4"), ("lat", "<f4")])
)
height = cells["h"].reshape(rows, cols).astype(np.float64)
land = (cells["land"].reshape(rows, cols) > 0).astype(np.float64)
lon = cells["lon"].reshape(rows, cols).astype(np.float64)
lat = cells["lat"].reshape(rows, cols).astype(np.float64)


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0, 1)
    return t * t * (3 - 2 * t)


# Satellite tones from bare desert to rainforest, picked from how the region reads from orbit.
RAMP = np.array([
    [0.78, 0.68, 0.52],  # desert
    [0.68, 0.61, 0.46],  # steppe
    [0.56, 0.52, 0.36],  # dry scrub
    [0.47, 0.53, 0.31],  # pampa grassland
    [0.30, 0.45, 0.22],  # humid grassland
    [0.17, 0.34, 0.16],  # forest
])
PUNA = np.array([0.62, 0.47, 0.36])
COLD = np.array([0.60, 0.60, 0.52])


def satellite_biome():
    """Humidity from the Atlantic in the north-east and the Pacific in the south-west, then a colour ramp."""
    east = smoothstep(-69, -57, lon) * (0.3 + 0.7 * smoothstep(-43, -27, lat))
    pacific = smoothstep(-70.3, -72.8, lon) * smoothstep(-36, -41, lat)
    mediterranean = smoothstep(-69.5, -71.5, lon) * smoothstep(-29, -33, lat) * 0.45
    humidity = np.clip(np.maximum.reduce([east, pacific, mediterranean]), 0, 1) * (len(RAMP) - 1)
    low = np.floor(humidity).astype(int)
    high = np.minimum(low + 1, len(RAMP) - 1)
    t = (humidity - low)[..., None]
    out = RAMP[low] * (1 - t) + RAMP[high] * t
    puna = (smoothstep(2800, 3800, height) * smoothstep(-31, -25, lat))[..., None]
    out = out * (1 - puna) + PUNA * puna
    cold = (smoothstep(-44, -54, lat) * (1 - pacific) * 0.6)[..., None]
    return out * (1 - cold) + COLD * cold


biome = satellite_biome()


def upsample(grid, factor):
    """Bilinear upsampling along both axes."""
    r, c = grid.shape[:2]
    ys = np.linspace(0, r - 1, r * factor)
    xs = np.linspace(0, c - 1, c * factor)
    y0 = np.floor(ys).astype(int); y1 = np.minimum(y0 + 1, r - 1); fy = (ys - y0)[:, None]
    x0 = np.floor(xs).astype(int); x1 = np.minimum(x0 + 1, c - 1); fx = (xs - x0)[None, :]
    if grid.ndim == 3:
        fy = fy[..., None]; fx = fx[..., None]
    top = grid[y0][:, x0] * (1 - fx) + grid[y0][:, x1] * fx
    bottom = grid[y1][:, x0] * (1 - fx) + grid[y1][:, x1] * fx
    return top * (1 - fy) + bottom * fy


def blur(grid, sigma):
    """Separable Gaussian blur, so biome bands melt into each other like real vegetation."""
    radius = int(sigma * 3)
    kernel = np.exp(-0.5 * (np.arange(-radius, radius + 1) / sigma) ** 2)
    kernel /= kernel.sum()
    out = grid
    for axis in (0, 1):
        padded = np.pad(out, [(radius, radius) if a == axis else (0, 0) for a in range(out.ndim)], mode="edge")
        out = sum(
            kernel[k] * np.take(padded, range(k, k + out.shape[axis]), axis=axis) for k in range(len(kernel))
        )
    return out


def fractal(shape, seed=3, octaves=5):
    """Value-noise fBm so ridges and valleys show below the raster's resolution."""
    rng = np.random.default_rng(seed)
    out = np.zeros(shape)
    amplitude = 1.0
    for octave in range(octaves):
        size = 2 ** (octave + 3)
        coarse = rng.standard_normal((size, int(size * shape[1] / shape[0]) + 2))
        out += upsample(coarse, max(1, math.ceil(shape[0] / size)))[: shape[0], : shape[1]] * amplitude
        amplitude *= 0.5
    return out / 2.0


h = upsample(height, UPSAMPLE)
mask = upsample(land, UPSAMPLE)
weight = blur(land, BIOME_BLUR)[..., None]
biome = blur(biome * land[..., None], BIOME_BLUR) / np.maximum(weight, 1e-3)
colour = upsample(biome, UPSAMPLE)
r, c = h.shape
mountain = np.clip(h / 2500.0, 0, 1)
h = h + fractal(h.shape) * (40 + 380 * mountain) * (mask > 0.5)
mottle = fractal(h.shape, seed=11, octaves=6)
colour = np.clip(colour * (1 + mottle[..., None] * 0.16), 0, 1)
h = np.where(mask > 0.5, np.maximum(h, 0), -400.0)
z = h / METRES_PER_CELL * UPSAMPLE * EXAGGERATION

gy, gx = np.gradient(z)
slope = np.clip(np.hypot(gx, gy) * 1.1, 0, 1)
snowline = np.linspace(4200, 900, r)[:, None]
snow = np.clip((h - snowline) / 900.0, 0, 1)
ground = colour * (1 - slope[..., None] * 0.75) + ROCK * slope[..., None] * 0.75
ground = ground * (1 - snow[..., None]) + SNOW * snow[..., None]
ground = np.where((mask > 0.5)[..., None], ground, SEA)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
bpy.ops.mesh.primitive_grid_add(x_subdivisions=c - 1, y_subdivisions=r - 1, size=1)
plane = bpy.context.active_object
plane.scale = (c, r, 1)
bpy.ops.object.transform_apply(scale=True)
mesh = plane.data
co = np.empty(len(mesh.vertices) * 3)
mesh.vertices.foreach_get("co", co)
co = co.reshape(-1, 3)
ix = np.clip(np.round(co[:, 0] + c / 2 - 0.5), 0, c - 1).astype(int)
iy = np.clip(np.round(r / 2 - co[:, 1] - 0.5), 0, r - 1).astype(int)
co[:, 2] = z[iy, ix]
mesh.vertices.foreach_set("co", co.ravel())
attr = mesh.color_attributes.new("Ground", "FLOAT_COLOR", "POINT")
rgba = np.concatenate([ground[iy, ix] ** 2.2, np.ones((len(ix), 1))], axis=1)
attr.data.foreach_set("color", rgba.ravel())
mesh.update()
for poly in mesh.polygons:
    poly.use_smooth = True

material = bpy.data.materials.new("ground")
material.use_nodes = True
nodes = material.node_tree.nodes
shader = nodes["Principled BSDF"]
shader.inputs["Roughness"].default_value = 0.95
attribute = nodes.new("ShaderNodeAttribute")
attribute.attribute_name = "Ground"
material.node_tree.links.new(attribute.outputs["Color"], shader.inputs["Base Color"])
mesh.materials.append(material)

scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "Standard"
scene.world = bpy.data.worlds.new("sky")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.62, 0.72, 1)
scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.55
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(52), 0, math.radians(135)))
sun = bpy.context.active_object
sun.data.energy = 3.2
sun.data.angle = math.radians(3)

bpy.ops.object.camera_add(location=(0, 0, 400), rotation=(0, 0, 0))
camera = bpy.context.active_object
camera.data.type = "ORTHO"
camera.data.ortho_scale = max(c, r)
camera.data.clip_end = 1000
scene.camera = camera
scene.render.resolution_x = cols * SCALE
scene.render.resolution_y = rows * SCALE
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 86
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("TERRAIN_OK", scene.render.resolution_x, scene.render.resolution_y)
