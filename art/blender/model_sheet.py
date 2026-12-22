"""Contact sheet of the 3D map models, every one scaled to its cell and lit like the map.

Run: blender -b --factory-startup --python art/blender/model_sheet.py -- <models dir> <out.png> [columns] [model ...]
"""
import math
import os
import sys

import bpy

ARGS = sys.argv[sys.argv.index("--") + 1 :]
SOURCE, OUT = ARGS[0], os.path.abspath(ARGS[1])
COLUMNS = int(ARGS[2]) if len(ARGS) > 2 else 6
NAMES = ARGS[3:] or sorted(name[:-4] for name in os.listdir(SOURCE) if name.endswith(".glb"))
CELL_PIXELS = 300 if len(NAMES) > 6 else 600
TILT = math.radians(52)
ROW_HEIGHT = 1.3


def vertex_colour_material():
    material = bpy.data.materials.new("model")
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    colour = nodes.new("ShaderNodeVertexColor")
    shader = nodes["Principled BSDF"]
    shader.inputs["Roughness"].default_value = 0.85
    links.new(colour.outputs["Color"], shader.inputs["Base Color"])
    return material


def text(content, location, size):
    curve = bpy.data.curves.new("label", "FONT")
    curve.body, curve.size, curve.align_x = content, size, "CENTER"
    label = bpy.data.objects.new("label", curve)
    label.location, label.rotation_euler = location, (TILT, 0, 0)
    bpy.context.collection.objects.link(label)
    label.data.materials.append(LABEL)


def place(name, column, row):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SOURCE, f"{name}.glb"))
    model = next(o for o in set(bpy.data.objects) - before if o.type == "MESH")
    model.rotation_mode = "XYZ"
    model.rotation_euler.z += math.radians(28)
    size = max(model.dimensions.x * 1.05, model.dimensions.y * 1.05, model.dimensions.z)
    model.scale = [0.8 / size] * 3
    x, z = column * 1.05, -row * ROW_HEIGHT / math.sin(TILT)
    model.location = (x, 0, z)
    model.data.materials.clear()
    model.data.materials.append(MODEL)
    triangles = sum(len(p.vertices) - 2 for p in model.data.polygons)
    text(f"{name}  {triangles}", (x, -0.4, z - 0.42), 0.075)


bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
MODEL = vertex_colour_material()
LABEL = bpy.data.materials.new("label")
LABEL.use_nodes = True
LABEL.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1, 1, 1, 1)
LABEL.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 1
for index, name in enumerate(NAMES):
    place(name, index % COLUMNS, index // COLUMNS)

rows = math.ceil(len(NAMES) / COLUMNS)
columns = min(COLUMNS, len(NAMES))
scene = bpy.context.scene
scene.world = bpy.data.worlds.new("sky")
scene.world.use_nodes = True
background = scene.world.node_tree.nodes["Background"]
background.inputs["Color"].default_value = (0.24, 0.3, 0.37, 1)
background.inputs["Strength"].default_value = 1.1
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(48), math.radians(12), math.radians(-35)))
bpy.context.object.data.energy = 3.2

middle = (rows - 1) / 2 * ROW_HEIGHT / math.sin(TILT)
bpy.ops.object.camera_add(location=(0, 0, 0), rotation=(TILT, 0, 0))
camera = bpy.context.object
camera.location = (
    (columns - 1) / 2 * 1.05,
    -30 * math.sin(TILT),
    0.12 - middle + 30 * math.cos(TILT),
)
camera.data.type = "ORTHO"
width, height = columns * 1.05, rows * ROW_HEIGHT + 0.1
camera.data.ortho_scale = max(width, height)
camera.data.clip_end = 200
scene.camera = camera
scene.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in {
    e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items
} else "BLENDER_EEVEE_NEXT"
scene.view_settings.view_transform = "Standard"
scene.render.resolution_x = round(width / 1.05 * CELL_PIXELS)
scene.render.resolution_y = round(height / 1.05 * CELL_PIXELS)
scene.render.image_settings.file_format = "JPEG" if OUT.endswith(".jpg") else "PNG"
scene.render.image_settings.quality = 82
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
