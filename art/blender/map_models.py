"""Builds the 3D map models as single-mesh GLBs with vertex colours and baked ambient occlusion.

Run: blender -b --factory-startup --python art/blender/map_models.py -- <output dir> [model ...]
Units are world units of the conquest map; Blender Z is up (glTF export turns it into Y).
Each part is bevelled or displaced, joined, smoothed by angle, then Cycles bakes ambient occlusion
into the vertex colours so the models read as solid objects under the map's flat lighting.
"""
import math
import os
import random
import sys

import bpy

ARGS = sys.argv[sys.argv.index("--") + 1 :]
OUT = ARGS[0]
ONLY = set(ARGS[1:])

WALL = (0.86, 0.80, 0.66)
PLASTER = (0.93, 0.89, 0.80)
ROOF = (0.62, 0.22, 0.14)
ROOF_DARK = (0.45, 0.16, 0.11)
DOOR = (0.32, 0.20, 0.11)
FRAME = (0.95, 0.94, 0.90)
GLASS = (0.18, 0.25, 0.33)
SHUTTER = (0.20, 0.38, 0.30)
STONE = (0.60, 0.58, 0.54)
STONE_DARK = (0.40, 0.39, 0.37)
CONCRETE = (0.76, 0.75, 0.72)
TRUNK = (0.33, 0.22, 0.13)
LEAF = (0.15, 0.33, 0.17)
LEAF_LIGHT = (0.24, 0.45, 0.20)
BROADLEAF = (0.24, 0.42, 0.16)
HULL = (0.36, 0.22, 0.12)
HULL_PAINT = (0.12, 0.16, 0.22)
DECK = (0.66, 0.50, 0.32)
SAIL = (0.94, 0.91, 0.83)
UNIFORM = (0.31, 0.36, 0.25)
SKIN = (0.84, 0.66, 0.51)
HELMET = (0.23, 0.27, 0.21)
LEATHER = (0.28, 0.19, 0.11)
BOOTS = (0.10, 0.09, 0.08)
TINT = (0.93, 0.93, 0.93)
TINT_DARK = (0.58, 0.58, 0.58)
OBELISK = (0.93, 0.90, 0.83)
PAVING = (0.60, 0.59, 0.56)
GRASS = (0.29, 0.47, 0.22)
STEEL = (0.56, 0.59, 0.61)
WATER = (0.30, 0.47, 0.60)
PUMP = (0.16, 0.16, 0.17)
PUMP_HEAD = (0.86, 0.64, 0.12)
BRONZE = (0.36, 0.28, 0.16)
TIRE = (0.08, 0.08, 0.09)
PLANK = (0.47, 0.33, 0.19)
SANDBAG = (0.66, 0.59, 0.43)
FLAG_RED = (0.75, 0.16, 0.12)
PINK = (0.96, 0.70, 0.66)
PINK_DARK = (0.70, 0.43, 0.41)
COPPER = (0.35, 0.62, 0.52)
SKY = (0.45, 0.68, 0.88)
STUCCO = (0.90, 0.88, 0.84)
STUCCO_WARM = (0.88, 0.80, 0.68)
CURTAIN = (0.32, 0.45, 0.55)
CURTAIN_LIGHT = (0.55, 0.68, 0.76)
MULLION = (0.78, 0.80, 0.82)
GLASS_RAIL = (0.62, 0.74, 0.80)
ASPHALT = (0.22, 0.23, 0.24)
OLIVE = (0.33, 0.37, 0.24)
OLIVE_DARK = (0.22, 0.25, 0.16)
WHITE = (0.95, 0.95, 0.94)
CONTAINERS = ((0.70, 0.20, 0.15), (0.15, 0.35, 0.60), (0.85, 0.60, 0.15), (0.25, 0.50, 0.30), (0.55, 0.55, 0.58))

rng = random.Random(7)


def reset():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    for mesh in list(bpy.data.meshes):
        bpy.data.meshes.remove(mesh)


def activate(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def modify(obj, kind, **props):
    activate(obj)
    mod = obj.modifiers.new(kind.lower(), kind)
    for key, value in props.items():
        setattr(mod, key, value)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj


def bevel(obj, width, segments=1):
    activate(obj)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return modify(obj, "BEVEL", width=width, segments=segments, limit_method="ANGLE")


def roughen(obj, strength, size=0.05, subdivisions=0):
    if subdivisions:
        modify(obj, "SUBSURF", levels=subdivisions, render_levels=subdivisions)
    texture = bpy.data.textures.new("noise", "CLOUDS")
    texture.noise_scale = size
    return modify(obj, "DISPLACE", texture=texture, strength=strength)


def paint(obj, color, jitter=0.04):
    """Corner colours with a little per-face variation so surfaces are not flat swatches."""
    mesh = obj.data
    attr = mesh.color_attributes.get("Color") or mesh.color_attributes.new("Color", "BYTE_COLOR", "CORNER")
    for poly in mesh.polygons:
        shift = 1 + rng.uniform(-jitter, jitter)
        value = tuple(min(1.0, c * shift) for c in color) + (1.0,)
        for loop in poly.loop_indices:
            attr.data[loop].color_srgb = value
    return obj


def last():
    return bpy.context.active_object


def box(color, size, location, rotation=(0, 0, 0), round_=0.0, jitter=0.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location, rotation=rotation)
    obj = last()
    obj.scale = size
    if round_:
        bevel(obj, round_)
    return paint(obj, color, jitter)


def cylinder(color, radius, depth, location, vertices=12, rotation=(0, 0, 0), radius2=None, round_=0.0):
    if radius2 is None:
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation
        )
    else:
        bpy.ops.mesh.primitive_cone_add(
            vertices=vertices, radius1=radius, radius2=radius2, depth=depth, location=location, rotation=rotation
        )
    obj = last()
    if round_:
        bevel(obj, round_)
    return paint(obj, color)


def sphere(color, radius, location, scale=(1, 1, 1), subdivisions=2, rough=0.0, jitter=0.04):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=radius, location=location)
    obj = last()
    obj.scale = scale
    activate(obj)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if rough:
        roughen(obj, rough, size=radius * 0.8)
    return paint(obj, color, jitter)


def torus(color, major, minor, location, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major, minor_radius=minor, major_segments=16, minor_segments=8,
        location=location, rotation=rotation,
    )
    return paint(last(), color)


def mesh_object(name, verts, faces, color):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return paint(obj, color)


def gable_roof(width, depth, height, base, overhang=1.18, thickness=0.006):
    w, d = width / 2 * overhang, depth / 2 * 1.1
    verts = [(-w, -d, base), (w, -d, base), (0, -d, base + height), (-w, d, base), (w, d, base), (0, d, base + height)]
    faces = [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    roof = mesh_object("roof", verts, faces, ROOF)
    modify(roof, "SOLIDIFY", thickness=thickness)
    paint(roof, ROOF, 0.08)
    ridge = box(ROOF_DARK, (0.008, depth * 1.12, 0.006), (0, 0, base + height + 0.001), round_=0.002)
    gable_w = width / 2
    gable = mesh_object(
        "gable",
        [(-gable_w, -depth / 2, base), (gable_w, -depth / 2, base), (0, -depth / 2, base + height * 0.86),
         (-gable_w, depth / 2, base), (gable_w, depth / 2, base), (0, depth / 2, base + height * 0.86)],
        [(0, 1, 2), (5, 4, 3)],
        WALL,
    )
    return roof, ridge, gable


def window(x, y, z, facing_y=True, width=0.012, height=0.016, shutters=True):
    size = (width + 0.004, 0.003, height + 0.004) if facing_y else (0.003, width + 0.004, height + 0.004)
    box(FRAME, size, (x, y, z))
    inner = (width, 0.004, height) if facing_y else (0.004, width, height)
    box(GLASS, inner, (x, y, z))
    if shutters:
        for side in (-1, 1):
            offset = side * (width / 2 + 0.005)
            loc = (x + offset, y, z) if facing_y else (x, y + offset, z)
            dims = (0.006, 0.003, height + 0.002) if facing_y else (0.003, 0.006, height + 0.002)
            box(SHUTTER, dims, loc)


def finish(name, ground=True, smooth_angle=35):
    objects = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    activate(objects[0])
    for obj in objects:
        obj.select_set(True)
    bpy.ops.object.join()
    model = last()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(smooth_angle))
    bake_occlusion(model, ground)
    activate(model)
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT, f"{name}.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_materials="NONE",
        export_vertex_color="ACTIVE",
        export_normals=True,
        export_texcoords=False,
    )
    triangles = sum(len(p.vertices) - 2 for p in model.data.polygons)
    print(f"MODEL {name} {triangles} triangles")
    reset()


def bake_occlusion(model, ground):
    """Multiplies Cycles ambient occlusion into the vertex colours; a ground plane darkens the base."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.device = "CPU"
    floor = None
    if ground:
        bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, -0.0005))
        floor = last()
    mesh = model.data
    mesh.materials.clear()
    material = bpy.data.materials.new("bake")
    material.use_nodes = True
    mesh.materials.append(material)
    colour = mesh.color_attributes["Color"]
    occlusion = mesh.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
    mesh.color_attributes.active_color = occlusion
    activate(model)
    scene.render.bake.target = "VERTEX_COLORS"
    bpy.ops.object.bake(type="AO")
    for base, shade in zip(colour.data, occlusion.data):
        factor = 0.35 + 0.65 * shade.color[0]
        r, g, b, a = base.color
        base.color = (r * factor, g * factor, b * factor, a)
    mesh.color_attributes.remove(occlusion)
    mesh.color_attributes.active_color = mesh.color_attributes["Color"]
    mesh.materials.clear()
    if floor:
        bpy.data.objects.remove(floor)


def house():
    """Modern two-storey house: flat roof with parapet, wide windows, balcony and a rooftop water tank."""
    box(PAVING, (0.08, 0.095, 0.004), (0, 0, 0.002))
    box(STUCCO, (0.07, 0.06, 0.04), (0, 0.012, 0.024), round_=0.001, jitter=0.02)
    box(STUCCO_WARM, (0.05, 0.05, 0.034), (-0.008, 0.017, 0.061), round_=0.001, jitter=0.02)
    box(STONE_DARK, (0.074, 0.064, 0.003), (0, 0.012, 0.0455), round_=0.0008)
    box(STONE_DARK, (0.054, 0.054, 0.004), (-0.008, 0.017, 0.08), round_=0.0008)
    box(GLASS, (0.04, 0.003, 0.022), (-0.008, -0.0185, 0.02))
    box(MULLION, (0.002, 0.004, 0.022), (-0.008, -0.0187, 0.02))
    box(DOOR, (0.012, 0.003, 0.026), (0.024, -0.0185, 0.017))
    box(GLASS, (0.036, 0.003, 0.016), (-0.008, -0.0085, 0.064))
    box(STONE_DARK, (0.044, 0.014, 0.002), (-0.008, -0.016, 0.048))
    for x in (-0.03, 0.014):
        box(STEEL, (0.0012, 0.0012, 0.008), (x, -0.0225, 0.052))
    box(STEEL, (0.046, 0.0012, 0.0012), (-0.008, -0.0225, 0.056))
    for y in (0.0, 0.028):
        box(GLASS, (0.003, 0.016, 0.014), (0.0355, y, 0.024))
        box(GLASS, (0.003, 0.014, 0.012), (-0.0335, y + 0.005, 0.062))
    cylinder(STEEL, 0.008, 0.012, (0.012, 0.03, 0.088), vertices=16, round_=0.001)
    box(STEEL, (0.012, 0.008, 0.008), (0.026, 0.03, 0.052), round_=0.001)
    box(ASPHALT, (0.026, 0.03, 0.002), (0.022, -0.032, 0.005))
    finish("house")


def tower():
    """Glass office tower: stone base, curtain wall with mullions, setback crown and rooftop helipad."""
    box(STONE_DARK, (0.07, 0.07, 0.02), (0, 0, 0.01), round_=0.0015)
    box(GLASS, (0.05, 0.003, 0.014), (0, -0.0355, 0.009))
    box(CURTAIN, (0.06, 0.06, 0.15), (0, 0, 0.095), round_=0.0015, jitter=0.03)
    for i in range(7):
        offset = -0.03 + i * 0.01
        for side in (-1, 1):
            box(MULLION, (0.0012, 0.0612, 0.15), (offset, 0, 0.095))
            box(MULLION, (0.0612, 0.0012, 0.15), (0, offset, 0.095))
    for level in range(1, 10):
        box(MULLION, (0.0614, 0.0614, 0.0012), (0, 0, 0.02 + level * 0.015))
    box(CURTAIN_LIGHT, (0.046, 0.046, 0.024), (0.004, 0.004, 0.182), round_=0.0012)
    box(STONE_DARK, (0.05, 0.05, 0.004), (0.004, 0.004, 0.196), round_=0.001)
    cylinder(WHITE, 0.012, 0.0015, (0.004, 0.004, 0.199), vertices=24)
    box(ASPHALT, (0.012, 0.012, 0.008), (-0.024, -0.024, 0.174))
    cylinder(STEEL, 0.001, 0.03, (-0.024, 0.02, 0.19), vertices=6)
    finish("tower")


def keep():
    """Modern provincial government building: plaza, columned glass atrium, wings and a flagpole at the origin."""
    box(PAVING, (0.15, 0.12, 0.004), (0, 0, 0.002))
    for x in (-0.045, 0.045):
        box(STUCCO, (0.05, 0.06, 0.07), (x, 0.02, 0.039), round_=0.0015, jitter=0.015)
        for z in (0.02, 0.04, 0.06):
            box(GLASS, (0.044, 0.003, 0.009), (x, -0.0105, z))
    box(CURTAIN_LIGHT, (0.04, 0.05, 0.09), (0, 0.025, 0.049), round_=0.0012)
    box(STONE_DARK, (0.06, 0.026, 0.004), (0, -0.014, 0.094), round_=0.001)
    for i in range(5):
        cylinder(WHITE, 0.0025, 0.088, (-0.024 + i * 0.012, -0.024, 0.048), vertices=10)
    for z in (0.006, 0.01):
        box(STONE, (0.06 + z, 0.012, 0.004), (0, -0.034 - z * 0.8, z - 0.002), round_=0.0006)
    box(STONE_DARK, (0.144, 0.064, 0.004), (0, 0.02, 0.076), round_=0.001)
    cylinder(STEEL, 0.0013, 0.21, (0, -0.05, 0.107), vertices=8)
    sphere(STEEL, 0.0022, (0, -0.05, 0.213), subdivisions=1)
    for x in (-0.06, 0.06):
        sphere(BROADLEAF, 0.008, (x, -0.045, 0.012), subdivisions=1, rough=0.002, jitter=0.1)
    finish("keep")


def chalet():
    """Suburban chalet: white walls, red clay tile roof with chimney, shuttered windows, lawn and a garage."""
    box(GRASS, (0.09, 0.1, 0.003), (0, 0, 0.0015), jitter=0.08)
    box(PAVING, (0.016, 0.03, 0.002), (0.006, -0.036, 0.0035))
    box(PLASTER, (0.06, 0.05, 0.042), (-0.006, 0.006, 0.024), round_=0.001, jitter=0.02)
    box(STONE, (0.062, 0.052, 0.006), (-0.006, 0.006, 0.006), round_=0.0008)
    for part in gable_roof(0.06, 0.05, 0.03, 0.045):
        part.location.x -= 0.006
        part.location.y += 0.006
    box(ROOF_DARK, (0.008, 0.008, 0.02), (0.008, 0.02, 0.072), round_=0.001)
    window(-0.02, -0.0195, 0.028, width=0.011, height=0.014)
    window(0.008, -0.0195, 0.028, width=0.011, height=0.014)
    box(DOOR, (0.009, 0.003, 0.02), (-0.006, -0.0195, 0.016))
    window(0.0245, 0.0, 0.028, facing_y=False, width=0.012, height=0.013)
    box(STUCCO_WARM, (0.024, 0.032, 0.022), (0.035, -0.006, 0.013), round_=0.001)
    box(ROOF_DARK, (0.027, 0.035, 0.003), (0.035, -0.006, 0.0255), round_=0.0008)
    box(STEEL, (0.018, 0.003, 0.016), (0.035, -0.0225, 0.01))
    for x, y in ((-0.038, -0.035), (0.038, 0.04)):
        sphere(BROADLEAF, 0.009, (x, y, 0.01), scale=(1, 1, 0.8), subdivisions=1, rough=0.002, jitter=0.12)
    finish("chalet")


def apartment():
    """Mid-rise apartment block: ground-floor shops, balconies on every floor and rooftop water tanks."""
    width, depth, floors, storey = 0.066, 0.056, 8, 0.0175
    height = floors * storey + 0.02
    box(PAVING, (0.08, 0.075, 0.003), (0, 0, 0.0015))
    box(STONE_DARK, (width, depth, 0.02), (0, 0, 0.01), round_=0.001)
    box(GLASS, (width * 0.86, 0.003, 0.013), (0, -depth / 2 - 0.0005, 0.009))
    box(STONE, (width + 0.006, 0.014, 0.002), (0, -depth / 2 - 0.004, 0.019))
    box(STUCCO_WARM, (width, depth, height - 0.02), (0, 0, 0.02 + (height - 0.02) / 2), round_=0.0012, jitter=0.02)
    for floor in range(floors):
        z = 0.026 + floor * storey
        for x in (-0.02, 0.0, 0.02):
            box(GLASS, (0.014, 0.003, 0.01), (x, -depth / 2 - 0.0005, z + 0.004))
            box(GLASS, (0.014, 0.003, 0.01), (x, depth / 2 + 0.0005, z + 0.004))
        box(WHITE, (width * 0.9, 0.009, 0.0016), (0, -depth / 2 - 0.0045, z - 0.001))
        box(GLASS_RAIL, (width * 0.9, 0.0012, 0.005), (0, -depth / 2 - 0.0085, z + 0.0015))
        for y in (-0.014, 0.014):
            box(GLASS, (0.003, 0.012, 0.01), (width / 2 + 0.0005, y, z + 0.004))
            box(GLASS, (0.003, 0.012, 0.01), (-width / 2 - 0.0005, y, z + 0.004))
    box(STONE_DARK, (width + 0.002, depth + 0.002, 0.004), (0, 0, height + 0.002), round_=0.0008)
    box(STUCCO, (0.024, 0.02, 0.014), (0.012, 0.01, height + 0.011), round_=0.001)
    for x in (-0.018, -0.006):
        cylinder(STEEL, 0.005, 0.01, (x, -0.01, height + 0.009), vertices=14, round_=0.0008)
    finish("apartment")


def pine():
    cylinder(TRUNK, 0.011, 0.07, (0, 0, 0.035), vertices=8, radius2=0.007)
    layers = ((0.078, 0.065), (0.066, 0.1), (0.052, 0.135), (0.036, 0.168), (0.02, 0.196))
    for i, (radius, z) in enumerate(layers):
        tier = cylinder(LEAF if i % 2 else LEAF_LIGHT, radius, 0.07 - i * 0.006, (0, 0, z), vertices=14, radius2=0.0)
        roughen(tier, 0.006, size=0.02)
        paint(tier, LEAF if i % 2 else LEAF_LIGHT, 0.12)
    finish("pine", smooth_angle=60)


def broadleaf():
    """Deciduous tree: forked trunk and a lumpy crown of many overlapping leaf clusters."""
    cylinder(TRUNK, 0.011, 0.085, (0, 0, 0.0425), vertices=10, radius2=0.007)
    for angle in (0.5, 2.6, 4.4):
        cylinder(TRUNK, 0.004, 0.05, (math.cos(angle) * 0.012, math.sin(angle) * 0.012, 0.095), vertices=6,
                 rotation=(math.sin(angle) * 0.7, -math.cos(angle) * 0.7, 0), radius2=0.002)
    clusters = [(0, 0, 0.135, 0.05)]
    for i in range(9):
        angle = i * 2.399963
        ring = 0.026 + (i % 3) * 0.007
        clusters.append((math.cos(angle) * ring, math.sin(angle) * ring, 0.11 + (i % 4) * 0.014, 0.026 + (i % 2) * 0.008))
    shades = (BROADLEAF, LEAF_LIGHT, LEAF)
    for i, (x, y, z, r) in enumerate(clusters):
        sphere(shades[i % 3], r, (x, y, z), scale=(1, 1, 0.82), subdivisions=2, rough=r * 0.3, jitter=0.14)
    finish("broadleaf", smooth_angle=70)


def hull_mesh():
    """Lofted hull: U-shaped sections from a square stern to a pointed bow."""
    sections = [(-0.065, 0.024, 0.028), (-0.04, 0.027, 0.03), (0.0, 0.027, 0.03), (0.035, 0.022, 0.028),
                (0.062, 0.012, 0.026), (0.085, 0.001, 0.024)]
    profile = [(-1.0, 1.0), (-0.95, 0.45), (-0.6, 0.08), (0.0, 0.0), (0.6, 0.08), (0.95, 0.45), (1.0, 1.0)]
    verts = []
    for y, half, height in sections:
        keel = 0.004 if y < 0.08 else 0.012
        for u, v in profile:
            verts.append((u * half, y, keel + v * (height - keel)))
    n = len(profile)
    faces = []
    for s in range(len(sections) - 1):
        for p in range(n - 1):
            a, b = s * n + p, s * n + p + 1
            faces.append((a, b, b + n, a + n))
    faces.append(tuple(range(n - 1, -1, -1)))
    last_ring = (len(sections) - 1) * n
    faces.append(tuple(range(last_ring, last_ring + n)))
    return verts, faces


def ship():
    """Container ship: lofted hull, stacked containers, aft bridge house and funnel."""
    verts, faces = hull_mesh()
    hull = mesh_object("hull", verts, faces, HULL_PAINT)
    modify(hull, "SOLIDIFY", thickness=0.002)
    modify(hull, "SUBSURF", levels=1, render_levels=1)
    paint(hull, HULL_PAINT, 0.04)
    box(FLAG_RED, (0.054, 0.15, 0.006), (0, 0.008, 0.006))
    box(STEEL, (0.046, 0.14, 0.003), (0, 0.005, 0.027))
    for row in range(5):
        for col in (-1, 0, 1):
            for level in range(1 + (row + col) % 3):
                color = CONTAINERS[(row * 3 + col + level * 2) % len(CONTAINERS)]
                box(color, (0.013, 0.021, 0.008), (col * 0.0135, -0.02 + row * 0.022, 0.033 + level * 0.0085),
                    round_=0.0006, jitter=0.05)
    box(WHITE, (0.04, 0.022, 0.026), (0, -0.05, 0.041), round_=0.0012)
    box(WHITE, (0.046, 0.014, 0.01), (0, -0.05, 0.058), round_=0.001)
    box(GLASS, (0.044, 0.003, 0.004), (0, -0.0565, 0.059))
    box(PUMP, (0.012, 0.01, 0.02), (0, -0.064, 0.058), round_=0.001)
    box(FLAG_RED, (0.0125, 0.0105, 0.004), (0, -0.064, 0.066))
    cylinder(STEEL, 0.0008, 0.02, (0, -0.048, 0.073), vertices=6)
    finish("ship", ground=False)


def figure(uniform, helmet, skin, kit, boots, rifle, height=1.0):
    s = height
    for side in (-1, 1):
        cylinder(boots, 0.0055 * s, 0.012 * s, (side * 0.008 * s, 0, 0.006 * s), vertices=10, round_=0.0008)
        cylinder(uniform, 0.0058 * s, 0.03 * s, (side * 0.008 * s, 0, 0.026 * s), vertices=10, radius2=0.0068 * s)
    box(uniform, (0.03 * s, 0.018 * s, 0.032 * s), (0, 0, 0.056 * s), round_=0.004 * s, jitter=0.02)
    box(kit, (0.031 * s, 0.019 * s, 0.004 * s), (0, 0, 0.042 * s), round_=0.001)
    box(kit, (0.022 * s, 0.012 * s, 0.026 * s), (0, 0.014 * s, 0.058 * s), round_=0.003 * s)
    for side in (-1, 1):
        cylinder(uniform, 0.0048 * s, 0.03 * s, (side * 0.019 * s, -0.002 * s, 0.056 * s), vertices=10,
                 rotation=(0.25, side * 0.12, 0), radius2=0.0042 * s)
        sphere(skin, 0.0042 * s, (side * 0.021 * s, -0.006 * s, 0.04 * s), subdivisions=1)
    cylinder(skin, 0.004 * s, 0.006 * s, (0, 0, 0.074 * s), vertices=8)
    sphere(skin, 0.0105 * s, (0, 0, 0.085 * s), scale=(0.92, 1, 1.05))
    sphere(helmet, 0.0125 * s, (0, 0, 0.09 * s), scale=(1, 1.05, 0.7))
    cylinder(helmet, 0.015 * s, 0.0015 * s, (0, 0, 0.088 * s), vertices=16)
    cylinder(rifle, 0.0016 * s, 0.075 * s, (0.024 * s, -0.008 * s, 0.07 * s), vertices=6, rotation=(0.22, 0, 0))
    box(rifle, (0.004 * s, 0.006 * s, 0.018 * s), (0.024 * s, -0.003 * s, 0.04 * s), rotation=(0.22, 0, 0),
        round_=0.001)


def soldier():
    figure(UNIFORM, HELMET, SKIN, LEATHER, BOOTS, LEATHER)
    finish("soldier")


def infantry():
    """Troop pawn: light greys so the force colour tints it per instance."""
    figure(TINT, TINT_DARK, SKIN, TINT_DARK, BOOTS, LEATHER, height=1.75)
    finish("infantry")


def obelisk():
    cylinder(GRASS, 0.08, 0.006, (0, 0, 0.003), vertices=32)
    cylinder(PAVING, 0.042, 0.008, (0, 0, 0.007), vertices=32, round_=0.001)
    for angle in range(4):
        a = angle * math.pi / 2
        box(PAVING, (0.012, 0.05, 0.002), (math.cos(a) * 0.055, math.sin(a) * 0.055, 0.006),
            rotation=(0, 0, a + math.pi / 2))
    box(OBELISK, (0.032, 0.032, 0.012), (0, 0, 0.017), round_=0.001)
    b, t, h = 0.012, 0.0088, 0.3
    verts = [(-b, -b, 0.023), (b, -b, 0.023), (b, b, 0.023), (-b, b, 0.023)]
    verts += [(-t, -t, h), (t, -t, h), (t, t, h), (-t, t, h), (0, 0, h + 0.026)]
    faces = [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    faces += [(4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)]
    mesh_object("shaft", verts, faces, OBELISK)
    box(DOOR, (0.006, 0.001, 0.011), (0, -0.0122, 0.034))
    for z in (0.12, 0.2):
        box(GLASS, (0.003, 0.001, 0.004), (0, -0.0112, z))
    finish("obelisk")


def windmill():
    """Molino pampeano: tapered lattice tower, wheel of curved blades, tail vane and a round tank."""
    top, bottom = 0.006, 0.022
    for x in (-1, 1):
        for y in (-1, 1):
            lean = math.atan((bottom - top) / 0.2)
            cylinder(STEEL, 0.0016, 0.205, (x * (top + bottom) / 2, y * (top + bottom) / 2, 0.1), vertices=6,
                     rotation=(-y * lean, x * lean, 0))
    for z in (0.04, 0.08, 0.12, 0.16):
        half = bottom - (bottom - top) * z / 0.2
        for side in (-1, 1):
            box(STEEL, (half * 2, 0.0015, 0.0015), (0, side * half, z))
            box(STEEL, (0.0015, half * 2, 0.0015), (side * half, 0, z))
    cylinder(STEEL, 0.004, 0.012, (0, -0.002, 0.208), vertices=12, rotation=(math.pi / 2, 0, 0))
    box(STEEL, (0.003, 0.05, 0.003), (0, 0.02, 0.208))
    box(STEEL, (0.0015, 0.028, 0.022), (0, 0.046, 0.21), round_=0.0005)
    cylinder(WATER, 0.03, 0.002, (0.055, 0, 0.022), vertices=32)
    cylinder(STEEL, 0.031, 0.024, (0.055, 0, 0.012), vertices=32, round_=0.001)
    cylinder(STEEL, 0.0015, 0.02, (0.03, 0, 0.034), vertices=6, rotation=(0, 1.1, 0))
    finish("windmill")


def windmill_rotor():
    """The windmill wheel on its own, centred on the hub so the map can spin it about its axis."""
    cylinder(STEEL, 0.005, 0.012, (0, 0.006, 0), vertices=12, rotation=(math.pi / 2, 0, 0))
    torus(STEEL, 0.03, 0.0012, (0, 0, 0), rotation=(math.pi / 2, 0, 0))
    for i in range(18):
        angle = i * math.pi / 9
        box(STEEL, (0.009, 0.0012, 0.026), (math.sin(angle) * 0.019, 0, math.cos(angle) * 0.019),
            rotation=(0, angle, 0.35))
    finish("windmill_rotor", ground=False)


def crane():
    """Harbour crane: portal legs on rails, slewing cab, lattice boom and counterweight."""
    for x in (-0.03, 0.03):
        box(STONE_DARK, (0.006, 0.09, 0.004), (x, 0, 0.002))
        for y in (-0.03, 0.03):
            box(PUMP_HEAD, (0.007, 0.007, 0.07), (x, y, 0.037), round_=0.001)
        box(PUMP_HEAD, (0.007, 0.07, 0.007), (x, 0, 0.068), round_=0.001)
    for y in (-0.03, 0.03):
        box(PUMP_HEAD, (0.067, 0.007, 0.007), (0, y, 0.068), round_=0.001)
    box(FLAG_RED, (0.04, 0.04, 0.03), (0, 0, 0.088), round_=0.002)
    box(GLASS, (0.02, 0.003, 0.012), (0, -0.0205, 0.092))
    cylinder(PUMP_HEAD, 0.008, 0.06, (0, 0, 0.13), vertices=12)
    boom_length, lift = 0.16, 0.6
    for side in (-1, 1):
        box(PUMP_HEAD, (0.003, boom_length, 0.003), (side * 0.006, -boom_length / 2 * math.cos(lift), 0.16 + boom_length / 2 * math.sin(lift)),
            rotation=(-lift, 0, 0))
    for i in range(8):
        t = (i + 0.5) / 8
        box(PUMP_HEAD, (0.012, 0.002, 0.002), (0, -boom_length * t * math.cos(lift), 0.16 + boom_length * t * math.sin(lift)),
            rotation=(-lift, 0, 0))
    tip = (0, -boom_length * math.cos(lift), 0.16 + boom_length * math.sin(lift))
    cylinder(STEEL, 0.0007, tip[2] - 0.05, (0, tip[1], (tip[2] + 0.05) / 2), vertices=4)
    box(STEEL, (0.008, 0.008, 0.008), (0, tip[1], 0.048), round_=0.001)
    box(STONE_DARK, (0.024, 0.026, 0.022), (0, 0.03, 0.16), round_=0.002)
    finish("crane")


def facade(color, trim, width, depth, height, location, floors, bays):
    """A block with a cornice and a regular grid of tall windows on its front and back."""
    x0, y0, z0 = location
    box(color, (width, depth, height), (x0, y0, z0 + height / 2), round_=0.001, jitter=0.02)
    box(trim, (width * 1.04, depth * 1.06, 0.004), (x0, y0, z0 + height + 0.002), round_=0.001)
    for floor in range(floors):
        z = z0 + height * (floor + 0.55) / floors
        for bay in range(bays):
            x = x0 - width / 2 + width * (bay + 0.5) / bays
            for side in (-1, 1):
                box(GLASS, (width / bays * 0.42, 0.003, height / floors * 0.5), (x, y0 + side * depth / 2, z))


def casa_rosada():
    """Casa Rosada: pink palace with a central arch, wings, balustrade and the flag."""
    box(PAVING, (0.2, 0.12, 0.004), (0, 0, 0.002))
    facade(PINK, PINK_DARK, 0.17, 0.06, 0.05, (0, 0.01, 0.004), floors=3, bays=9)
    for x in (-0.085, 0.085):
        facade(PINK, PINK_DARK, 0.03, 0.08, 0.058, (x, 0.0, 0.004), floors=3, bays=2)
    box(PINK_DARK, (0.034, 0.064, 0.07), (0, 0.01, 0.039), round_=0.001)
    cylinder(DOOR, 0.009, 0.004, (0, -0.0225, 0.022), vertices=16, rotation=(math.pi / 2, 0, 0))
    box(DOOR, (0.018, 0.004, 0.02), (0, -0.0225, 0.013))
    for i in range(18):
        box(FRAME, (0.003, 0.003, 0.006), (-0.085 + i * 0.01, -0.0215, 0.06))
    cylinder(STEEL, 0.0012, 0.06, (0, 0.03, 0.1), vertices=6)
    box(SKY, (0.002, 0.022, 0.005), (0, 0.042, 0.124))
    box(FRAME, (0.002, 0.022, 0.005), (0, 0.042, 0.119))
    box(SKY, (0.002, 0.022, 0.005), (0, 0.042, 0.114))
    finish("casa_rosada")


def congreso():
    """Congreso de la Nación: columned front, side wings and a green copper dome on a drum."""
    box(PAVING, (0.2, 0.14, 0.006), (0, 0, 0.003))
    facade(PLASTER, STONE, 0.18, 0.09, 0.06, (0, 0.01, 0.006), floors=2, bays=10)
    box(PLASTER, (0.07, 0.03, 0.068), (0, -0.045, 0.04), round_=0.001)
    for i in range(6):
        cylinder(FRAME, 0.0035, 0.055, (-0.025 + i * 0.01, -0.062, 0.034), vertices=10)
    mesh_object("pediment", [(-0.038, -0.064, 0.062), (0.038, -0.064, 0.062), (0, -0.064, 0.082),
                             (-0.038, -0.03, 0.062), (0.038, -0.03, 0.062), (0, -0.03, 0.082)],
                [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], PLASTER)
    for z in (0.006, 0.012, 0.018):
        box(STONE, (0.08, 0.012 + z * 0.6, 0.006), (0, -0.07 - z * 0.3, z - 0.003), round_=0.0008)
    cylinder(PLASTER, 0.034, 0.04, (0, 0.012, 0.086), vertices=32, round_=0.001)
    for i in range(16):
        a = i * math.pi / 8
        cylinder(FRAME, 0.0025, 0.034, (math.cos(a) * 0.035, 0.012 + math.sin(a) * 0.035, 0.086), vertices=8)
    sphere(COPPER, 0.036, (0, 0.012, 0.106), scale=(1, 1, 1.25), subdivisions=3)
    cylinder(PLASTER, 0.008, 0.016, (0, 0.012, 0.155), vertices=16)
    sphere(COPPER, 0.009, (0, 0.012, 0.166), scale=(1, 1, 1.3), subdivisions=2)
    finish("congreso", smooth_angle=50)


def wheels(color, xs, ys, radius, width, z=None):
    for x in xs:
        for y in ys:
            cylinder(color, radius, width, (x, y, radius if z is None else z), vertices=14,
                     rotation=(0, math.pi / 2, 0))


def apc():
    """Six-wheeled armoured personnel carrier (tanqueta): angled hull, small turret, hatches."""
    wheels(TIRE, (-0.021, 0.021), (-0.032, 0.0, 0.032), 0.009, 0.007)
    box(OLIVE, (0.04, 0.1, 0.02), (0, 0, 0.026), round_=0.003, jitter=0.03)
    box(OLIVE, (0.04, 0.026, 0.014), (0, -0.054, 0.024), rotation=(0.7, 0, 0), round_=0.002)
    box(OLIVE, (0.034, 0.06, 0.008), (0, 0.012, 0.04), round_=0.002)
    cylinder(OLIVE_DARK, 0.009, 0.01, (0, -0.006, 0.049), vertices=14, round_=0.001)
    cylinder(OLIVE_DARK, 0.0014, 0.03, (0, -0.026, 0.05), vertices=8, rotation=(math.pi / 2, 0, 0))
    for y in (0.022, 0.038):
        box(OLIVE_DARK, (0.012, 0.01, 0.002), (0, y, 0.045), round_=0.0008)
    box(GLASS, (0.024, 0.002, 0.004), (0, -0.046, 0.034), rotation=(0.7, 0, 0))
    cylinder(STEEL, 0.0005, 0.026, (0.014, 0.04, 0.056), vertices=4)
    finish("apc")


def police_car():
    """Argentine police patrol car: white and blue sedan with light bar."""
    wheels(TIRE, (-0.0165, 0.0165), (-0.026, 0.026), 0.0065, 0.005)
    box(WHITE, (0.034, 0.088, 0.014), (0, 0, 0.014), round_=0.004, jitter=0.01)
    box(SKY, (0.0345, 0.05, 0.005), (0, 0.004, 0.012))
    box(WHITE, (0.03, 0.044, 0.012), (0, 0.004, 0.027), round_=0.004, jitter=0.01)
    box(GLASS, (0.031, 0.036, 0.008), (0, 0.004, 0.028))
    box(GLASS, (0.026, 0.002, 0.008), (0, -0.0185, 0.027), rotation=(0.6, 0, 0))
    box(PUMP, (0.018, 0.005, 0.0035), (0, 0.004, 0.0345), round_=0.001)
    box(FLAG_RED, (0.008, 0.0052, 0.004), (-0.005, 0.004, 0.0368))
    box(SKY, (0.008, 0.0052, 0.004), (0.005, 0.004, 0.0368))
    for x in (-0.012, 0.012):
        box(FRAME, (0.006, 0.002, 0.003), (x, -0.0442, 0.016))
    finish("police_car")


def wind_turbine():
    """Modern wind turbine tower and nacelle; the rotor is a separate model so the map can spin it."""
    cylinder(WHITE, 0.006, 0.26, (0, 0, 0.13), vertices=16, radius2=0.0035)
    cylinder(STONE, 0.012, 0.004, (0, 0, 0.002), vertices=16)
    box(WHITE, (0.012, 0.028, 0.01), (0, 0.004, 0.264), round_=0.004)
    finish("wind_turbine")


def wind_rotor():
    """Three tapered blades on a nose cone, centred on the hub."""
    sphere(WHITE, 0.006, (0, -0.002, 0), scale=(1, 1.4, 1), subdivisions=2)
    for i in range(3):
        a = i * 2 * math.pi / 3
        blade = cylinder(WHITE, 0.004, 0.11, (math.sin(a) * 0.058, 0, math.cos(a) * 0.058), vertices=8,
                         rotation=(0, a, 0), radius2=0.0012)
        blade.scale.y = 0.35
    finish("wind_rotor", ground=False)


def silo():
    """Grain silos: three corrugated steel bins with conical roofs, an elevator leg and a truck bay."""
    box(PAVING, (0.12, 0.08, 0.003), (0, 0, 0.0015))
    for i, x in enumerate((-0.035, 0.0, 0.035)):
        bin_ = cylinder(STEEL, 0.016, 0.07, (x, 0.008, 0.038), vertices=28)
        roughen(bin_, 0.0006, size=0.004)
        paint(bin_, STEEL, 0.06)
        cylinder(STEEL, 0.017, 0.016, (x, 0.008, 0.081), vertices=28, radius2=0.002)
    box(STUCCO, (0.008, 0.008, 0.11), (0.058, -0.012, 0.056), round_=0.001)
    box(STEEL, (0.07, 0.002, 0.003), (0.024, -0.004, 0.1), rotation=(0, 0.25, 0))
    box(FLAG_RED, (0.028, 0.02, 0.016), (-0.035, -0.03, 0.009), round_=0.0015)
    finish("silo")


def oil_pump():
    """Pumpjack (cigüeña): skid, A-frame, walking beam, horse head, crank and counterweights."""
    box(PUMP, (0.034, 0.12, 0.008), (0, 0, 0.004), round_=0.0015)
    for x in (-0.011, 0.011):
        for y in (-0.014, 0.014):
            cylinder(PUMP, 0.0025, 0.072, (x, y * 0.7, 0.042), vertices=8, rotation=(-y * 3, 0, 0))
    box(PUMP_HEAD, (0.01, 0.11, 0.009), (0, 0.002, 0.08), rotation=(0.12, 0, 0), round_=0.0015)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.02, depth=0.01, location=(0, 0.05, 0.072),
                                        rotation=(0, math.pi / 2, 0))
    head = last()
    for vertex in head.data.vertices:
        if vertex.co.y < 0:
            vertex.co.y *= 0.2
    paint(head, PUMP_HEAD)
    box(PUMP, (0.026, 0.03, 0.03), (0, -0.045, 0.036), round_=0.002)
    for side in (-1, 1):
        cylinder(PUMP, 0.012, 0.004, (side * 0.016, -0.045, 0.036), vertices=16, rotation=(0, math.pi / 2, 0))
        box(PUMP_HEAD, (0.003, 0.004, 0.05), (side * 0.016, -0.04, 0.056), rotation=(0.3, 0, 0))
    cylinder(STEEL, 0.0012, 0.06, (0, 0.066, 0.034), vertices=6)
    cylinder(STEEL, 0.008, 0.012, (0, 0.066, 0.006), vertices=12, round_=0.001)
    finish("oil_pump")


def tank():
    """Main battle tank: tracked hull with road wheels, sloped glacis, turret, gun barrel and hatch."""
    for x in (-0.022, 0.022):
        box(OLIVE_DARK, (0.012, 0.11, 0.018), (x, 0, 0.011), round_=0.004)
        for i in range(6):
            cylinder(PUMP, 0.007, 0.004, (x * 1.28, -0.045 + i * 0.018, 0.009), vertices=14,
                     rotation=(0, math.pi / 2, 0))
    box(OLIVE, (0.046, 0.1, 0.016), (0, 0, 0.026), round_=0.002, jitter=0.03)
    box(OLIVE, (0.046, 0.02, 0.012), (0, -0.056, 0.024), rotation=(0.6, 0, 0), round_=0.0015)
    box(OLIVE, (0.036, 0.044, 0.014), (0, 0.006, 0.041), round_=0.003, jitter=0.03)
    cylinder(OLIVE_DARK, 0.0022, 0.07, (0, -0.048, 0.042), vertices=10, rotation=(math.pi / 2, 0, 0))
    cylinder(OLIVE_DARK, 0.0035, 0.008, (0, -0.02, 0.042), vertices=10, rotation=(math.pi / 2, 0, 0))
    cylinder(OLIVE_DARK, 0.006, 0.004, (0.008, 0.014, 0.05), vertices=14)
    box(OLIVE_DARK, (0.02, 0.012, 0.006), (0, 0.034, 0.04), round_=0.001)
    cylinder(STEEL, 0.0006, 0.03, (-0.012, 0.028, 0.062), vertices=4)
    finish("tank")


def barricade():
    for i, (x, z) in enumerate(((-0.03, 0.006), (0.0, 0.006), (0.03, 0.006), (-0.015, 0.018), (0.015, 0.018), (0.0, 0.03))):
        torus(TIRE, 0.016, 0.0065, (x, 0, z + 0.0005 * i))
    for i in range(5):
        sphere(SANDBAG, 0.014, (-0.045 + i * 0.022, 0.028, 0.008), scale=(1.4, 0.8, 0.55), subdivisions=2, rough=0.002)
    for i in range(3):
        sphere(SANDBAG, 0.014, (-0.034 + i * 0.022, 0.028, 0.02), scale=(1.4, 0.8, 0.55), subdivisions=2, rough=0.002)
    box(PLANK, (0.11, 0.008, 0.026), (0, -0.022, 0.024), rotation=(-0.45, 0, -0.12), round_=0.0015)
    box(PLANK, (0.08, 0.007, 0.022), (0.02, 0.012, 0.04), rotation=(0.35, 0, 0.18), round_=0.0015)
    box(STONE_DARK, (0.02, 0.018, 0.014), (0.058, -0.012, 0.007), round_=0.003)
    sphere(STONE, 0.008, (-0.058, -0.015, 0.006), subdivisions=1, rough=0.002)
    finish("barricade")


BUILDERS = (
    house, chalet, apartment, tower, keep, pine, broadleaf, ship, soldier, infantry, obelisk,
    windmill, windmill_rotor, crane, oil_pump, tank, barricade, casa_rosada, congreso,
    wind_turbine, wind_rotor, silo, apc, police_car,
)

reset()
for build in BUILDERS:
    if not ONLY or build.__name__ in ONLY:
        build()
print("MODELS_OK")
