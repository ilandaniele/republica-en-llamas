"""Builds the low-poly 3D map models as single-mesh GLBs with vertex colours.

Run: blender -b --factory-startup --python art/blender/map_models.py -- <output dir>
Units are world units of the conquest map; Blender Z is up (glTF export turns it into Y).
"""
import math
import os
import sys

import bpy

OUT = sys.argv[sys.argv.index("--") + 1]

WALL = (0.90, 0.84, 0.70, 1)
ROOF = (0.66, 0.24, 0.16, 1)
DOOR = (0.30, 0.19, 0.11, 1)
WINDOW = (0.20, 0.27, 0.36, 1)
STONE = (0.62, 0.60, 0.56, 1)
STONE_DARK = (0.45, 0.43, 0.40, 1)
CONCRETE = (0.78, 0.77, 0.74, 1)
TRUNK = (0.36, 0.24, 0.14, 1)
LEAF = (0.16, 0.36, 0.20, 1)
LEAF_LIGHT = (0.22, 0.46, 0.25, 1)
HULL = (0.42, 0.27, 0.16, 1)
DECK = (0.62, 0.47, 0.30, 1)
SAIL = (0.95, 0.92, 0.84, 1)
UNIFORM = (0.33, 0.37, 0.27, 1)
SKIN = (0.86, 0.68, 0.53, 1)
HELMET = (0.24, 0.27, 0.22, 1)
BOOTS = (0.12, 0.10, 0.09, 1)
RIFLE = (0.22, 0.16, 0.10, 1)
TINT = (0.92, 0.92, 0.92, 1)
TINT_DARK = (0.55, 0.55, 0.55, 1)
OBELISK = (0.94, 0.91, 0.84, 1)
PAVING = (0.58, 0.58, 0.55, 1)
GRASS = (0.30, 0.48, 0.24, 1)
BROADLEAF = (0.26, 0.45, 0.18, 1)
BROADLEAF_LIGHT = (0.38, 0.56, 0.22, 1)
STEEL = (0.55, 0.58, 0.60, 1)
WATER = (0.30, 0.48, 0.62, 1)
PUMP = (0.15, 0.15, 0.16, 1)
PUMP_HEAD = (0.86, 0.66, 0.14, 1)
BRONZE = (0.30, 0.25, 0.17, 1)
TIRE = (0.09, 0.09, 0.10, 1)
PLANK = (0.48, 0.34, 0.20, 1)


def reset():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()


def paint(obj, color):
    mesh = obj.data
    attr = mesh.color_attributes.new("Color", "BYTE_COLOR", "CORNER")
    for item in attr.data:
        item.color = color
    return obj


def part(op, color, location=(0, 0, 0), rotation=(0, 0, 0), scale=(1, 1, 1), **kwargs):
    op(location=location, rotation=rotation, **kwargs)
    obj = bpy.context.active_object
    obj.scale = scale
    return paint(obj, color)


def box(color, size, location, rotation=(0, 0, 0)):
    return part(bpy.ops.mesh.primitive_cube_add, color, location, rotation, tuple(size), size=1)


def cone(color, radius, depth, location, vertices=6, radius2=0.0, rotation=(0, 0, 0), scale=(1, 1, 1)):
    return part(
        bpy.ops.mesh.primitive_cone_add,
        color,
        location,
        rotation,
        scale,
        vertices=vertices,
        radius1=radius,
        radius2=radius2,
        depth=depth,
    )


def cylinder(color, radius, depth, location, vertices=8, rotation=(0, 0, 0)):
    return part(
        bpy.ops.mesh.primitive_cylinder_add, color, location, rotation, vertices=vertices, radius=radius, depth=depth
    )


def sphere(color, radius, location, scale=(1, 1, 1)):
    return part(bpy.ops.mesh.primitive_ico_sphere_add, color, location, (0, 0, 0), scale, subdivisions=1, radius=radius)


def gable(color, width, depth, height, base):
    """Triangular prism roof along the depth axis."""
    mesh = bpy.data.meshes.new("roof")
    w, d = width / 2 * 1.15, depth / 2 * 1.08
    verts = [(-w, -d, base), (w, -d, base), (0, -d, base + height), (-w, d, base), (w, d, base), (0, d, base + height)]
    faces = [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new("roof", mesh)
    bpy.context.collection.objects.link(obj)
    return paint(obj, color)


def export(name):
    objects = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.shade_flat()
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT, f"{name}.glb"),
        export_format="GLB",
        use_selection=True,
        export_materials="NONE",
        export_vertex_color="ACTIVE",
        export_normals=True,
        export_texcoords=False,
    )
    reset()


def house():
    box(WALL, (0.07, 0.085, 0.06), (0, 0, 0.03))
    gable(ROOF, 0.07, 0.085, 0.05, 0.06)
    box(DOOR, (0.016, 0.004, 0.028), (0, -0.0435, 0.014))
    for x in (-0.022, 0.022):
        box(WINDOW, (0.012, 0.004, 0.012), (x, -0.0435, 0.038))
    box(STONE_DARK, (0.012, 0.012, 0.03), (0.022, 0.02, 0.1))
    export("house")


def tower():
    box(CONCRETE, (0.06, 0.06, 0.16), (0, 0, 0.08))
    for level in range(5):
        z = 0.025 + level * 0.03
        for x in (-0.017, 0.017):
            box(WINDOW, (0.014, 0.062, 0.014), (x, 0, z))
            box(WINDOW, (0.062, 0.014, 0.014), (0, x, z))
    box(STONE_DARK, (0.066, 0.066, 0.008), (0, 0, 0.164))
    box(STONE, (0.02, 0.02, 0.02), (0.012, 0.01, 0.178))
    export("tower")


def keep():
    box(STONE, (0.06, 0.06, 0.15), (0, 0, 0.075))
    box(STONE_DARK, (0.07, 0.07, 0.012), (0, 0, 0.152))
    for i in range(4):
        for j in (-1, 1):
            a = (i - 1.5) * 0.017
            box(STONE, (0.011, 0.011, 0.016), (a, j * 0.03, 0.166))
            box(STONE, (0.011, 0.011, 0.016), (j * 0.03, a, 0.166))
    box(DOOR, (0.02, 0.004, 0.034), (0, -0.031, 0.017))
    for z in (0.07, 0.11):
        box(WINDOW, (0.008, 0.004, 0.016), (0, -0.031, z))
    export("keep")


def pine():
    cylinder(TRUNK, 0.012, 0.05, (0, 0, 0.025), vertices=6)
    for i, (r, z, color) in enumerate(((0.075, 0.08, LEAF), (0.06, 0.13, LEAF_LIGHT), (0.042, 0.18, LEAF))):
        cone(color, r, 0.1 - i * 0.012, (0, 0, z), vertices=7)
    export("pine")


def ship():
    mesh = bpy.data.meshes.new("hull")
    verts = [
        (-0.025, -0.06, 0.03), (0.025, -0.06, 0.03), (0.025, 0.05, 0.03), (0, 0.085, 0.034), (-0.025, 0.05, 0.03),
        (-0.016, -0.055, 0.0), (0.016, -0.055, 0.0), (0.016, 0.045, 0.0), (0, 0.07, 0.006), (-0.016, 0.045, 0.0),
    ]
    faces = [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(i, (i + 1) % 5, (i + 1) % 5 + 5, i + 5) for i in range(5)]
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new("hull", mesh)
    bpy.context.collection.objects.link(obj)
    paint(obj, HULL)
    box(DECK, (0.044, 0.1, 0.004), (0, -0.008, 0.031))
    box(DECK, (0.036, 0.026, 0.02), (0, -0.04, 0.042))
    cylinder(TRUNK, 0.003, 0.17, (0, 0.005, 0.115), vertices=5)
    box(SAIL, (0.075, 0.004, 0.08), (0, 0.008, 0.12), rotation=(0, 0, 0))
    box(SAIL, (0.05, 0.004, 0.045), (0, 0.008, 0.185))
    cone(ROOF, 0.008, 0.02, (0, 0.005, 0.21), vertices=3, rotation=(0, math.pi / 2, 0), scale=(1, 1, 1))
    export("ship")


def soldier():
    box(BOOTS, (0.014, 0.016, 0.02), (-0.009, 0, 0.01))
    box(BOOTS, (0.014, 0.016, 0.02), (0.009, 0, 0.01))
    box(UNIFORM, (0.032, 0.02, 0.026), (0, 0, 0.032))
    box(UNIFORM, (0.036, 0.022, 0.03), (0, 0, 0.058))
    box(UNIFORM, (0.009, 0.012, 0.03), (-0.022, 0, 0.056))
    box(UNIFORM, (0.009, 0.012, 0.03), (0.022, 0, 0.056))
    sphere(SKIN, 0.011, (0, 0, 0.083))
    sphere(HELMET, 0.0125, (0, 0, 0.089), scale=(1, 1, 0.65))
    box(RIFLE, (0.005, 0.005, 0.07), (0.026, -0.006, 0.075), rotation=(0.25, 0, 0))
    export("soldier")


def infantry():
    """Troop pawn: light greys so the force colour tints it per instance."""
    box(TINT_DARK, (0.03, 0.03, 0.04), (0, 0, 0.02))
    box(TINT, (0.05, 0.034, 0.05), (0, 0, 0.065))
    box(TINT, (0.056, 0.04, 0.05), (0, 0, 0.11))
    sphere(SKIN, 0.018, (0, 0, 0.15))
    sphere(TINT_DARK, 0.02, (0, 0, 0.158), scale=(1, 1, 0.6))
    box(RIFLE, (0.007, 0.007, 0.11), (0.034, -0.01, 0.11), rotation=(0.2, 0, 0))
    export("infantry")


def obelisk():
    cylinder(GRASS, 0.075, 0.006, (0, 0, 0.003), vertices=16)
    cylinder(PAVING, 0.04, 0.008, (0, 0, 0.007), vertices=16)
    box(OBELISK, (0.03, 0.03, 0.012), (0, 0, 0.017))
    shaft = bpy.data.meshes.new("shaft")
    b, t, h = 0.012, 0.009, 0.3
    verts = [(-b, -b, 0.023), (b, -b, 0.023), (b, b, 0.023), (-b, b, 0.023)]
    verts += [(-t, -t, h), (t, -t, h), (t, t, h), (-t, t, h), (0, 0, h + 0.026)]
    faces = [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    faces += [(4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)]
    shaft.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new("shaft", shaft)
    bpy.context.collection.objects.link(obj)
    paint(obj, OBELISK)
    box(WINDOW, (0.006, 0.001, 0.01), (0, -0.0122, 0.035))
    export("obelisk")


def broadleaf():
    cylinder(TRUNK, 0.012, 0.08, (0, 0, 0.04), vertices=6)
    sphere(BROADLEAF, 0.06, (0, 0, 0.12), scale=(1, 1, 0.85))
    sphere(BROADLEAF_LIGHT, 0.042, (0.035, 0.015, 0.15))
    sphere(BROADLEAF, 0.04, (-0.03, -0.02, 0.145))
    export("broadleaf")


def windmill():
    """Molino pampeano: lattice tower, wheel of blades, tail vane and a round water tank."""
    for x in (-1, 1):
        for y in (-1, 1):
            box(STEEL, (0.004, 0.004, 0.2), (x * 0.012, y * 0.012, 0.1), rotation=(-y * 0.08, x * 0.08, 0))
    for z in (0.05, 0.1, 0.15):
        box(STEEL, (0.034 - z * 0.08, 0.003, 0.003), (0, -0.016 + z * 0.04, z))
    for i in range(12):
        angle = i * math.pi / 6
        box(STEEL, (0.012, 0.002, 0.045), (math.sin(angle) * 0.026, -0.012, 0.205 + math.cos(angle) * 0.026),
            rotation=(0, angle, 0))
    box(STEEL, (0.004, 0.05, 0.004), (0, 0.02, 0.205))
    box(STEEL, (0.002, 0.03, 0.025), (0, 0.045, 0.205))
    cylinder(WATER, 0.03, 0.025, (0.055, 0.0, 0.0125), vertices=12)
    cylinder(STEEL, 0.031, 0.004, (0.055, 0.0, 0.026), vertices=12)
    export("windmill")


def oil_pump():
    """Pumpjack (cigüeña): base, A-frame, walking beam, horse head and counterweight."""
    box(PUMP, (0.03, 0.11, 0.008), (0, 0, 0.004))
    for y in (-0.012, 0.012):
        box(PUMP, (0.024, 0.004, 0.07), (0, y, 0.04), rotation=(0, 0, 0))
    box(PUMP_HEAD, (0.012, 0.11, 0.008), (0, 0, 0.078), rotation=(0.15, 0, 0))
    box(PUMP_HEAD, (0.014, 0.014, 0.032), (0, 0.058, 0.07), rotation=(0.15, 0, 0))
    box(PUMP, (0.024, 0.026, 0.022), (0, -0.045, 0.035))
    box(STEEL, (0.003, 0.003, 0.06), (0, 0.062, 0.03))
    cylinder(STEEL, 0.008, 0.012, (0, 0.062, 0.014), vertices=8)
    export("oil_pump")


def cannon():
    cylinder(BRONZE, 0.011, 0.09, (0, 0.01, 0.035), vertices=10, rotation=(math.pi / 2 - 0.25, 0, 0))
    for x in (-0.022, 0.022):
        cylinder(PLANK, 0.022, 0.006, (x, -0.005, 0.022), vertices=10, rotation=(0, math.pi / 2, 0))
    box(PLANK, (0.03, 0.06, 0.01), (0, -0.03, 0.012), rotation=(0.2, 0, 0))
    for i in range(3):
        sphere(PUMP, 0.007, (0.03 + i * 0.012, -0.04, 0.007))
    export("cannon")


def barricade():
    for i in range(3):
        for j in range(2 - i // 2):
            cylinder(TIRE, 0.018, 0.012, (-0.03 + j * 0.04 + i * 0.012, 0, 0.006 + i * 0.012), vertices=10)
    box(PLANK, (0.11, 0.008, 0.03), (0, 0.022, 0.03), rotation=(0.3, 0, 0.1))
    box(PLANK, (0.09, 0.008, 0.025), (0.01, -0.02, 0.022), rotation=(-0.4, 0, -0.15))
    box(STONE_DARK, (0.02, 0.02, 0.016), (0.05, -0.01, 0.008))
    export("barricade")


reset()
for build in (house, tower, keep, pine, ship, soldier, infantry, obelisk, broadleaf, windmill, oil_pump, cannon, barricade):
    build()
print("MODELS_OK")
