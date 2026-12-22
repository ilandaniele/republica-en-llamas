"""Turns a sketch into a GLB: drops the faces no player can see and bakes ambient occlusion into the colours."""
import math

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

from .glb import write_glb
from .sketch import sketch

RAYS = 48
NUDGE = 2e-5
#: The camera never looks from lower than this sine above the horizon.
LOWEST_VIEW = 0.06
CORNER_STEPS = (0.0, 0.5, 0.86, 0.97)
AO_REACH = 0.12
AO_SAMPLES = 96


def ray_directions(from_anywhere):
    """Evenly spread directions toward every place a camera can be."""
    lowest = -1.0 if from_anywhere else LOWEST_VIEW
    directions = []
    for i in range(RAYS):
        z = lowest + (1 - lowest) * (i + 0.5) / RAYS
        flat = math.sqrt(1 - z * z)
        directions.append(Vector((math.cos(i * 2.399963) * flat, math.sin(i * 2.399963) * flat, z)))
    return directions


def flatten():
    """Every part's faces over one vertex list, as (vertices, normals, colours, is_detail) per face."""
    verts, faces = [], []
    for part in sketch.parts:
        first = len(verts)
        verts += part.verts
        for face, normals, colours in zip(part.faces, part.normals, part.colours):
            faces.append(([first + v for v in face], normals, colours, part.detail))
    return verts, faces


def seen_faces(verts, faces, from_anywhere):
    tree = BVHTree.FromPolygons(verts, [face for face, *_ in faces])
    directions = ray_directions(from_anywhere)

    def is_seen(face):
        corners = [verts[v] for v in face]
        normal = Vector()
        for a, b in zip(corners, corners[1:] + corners[:1]):
            normal += a.cross(b)
        if normal.length < 1e-12:
            return False
        normal.normalize()
        facing = [d for d in directions if d.dot(normal) > 0.02]
        centre = sum(corners, Vector()) / len(corners)
        for step in CORNER_STEPS:
            for corner in corners if step else corners[:1]:
                start = centre.lerp(corner, step) + normal * NUDGE
                if any(tree.ray_cast(start, direction)[0] is None for direction in facing):
                    return True
        return False

    return [is_seen(face) for face, *_ in faces]


def bake_occlusion(verts, faces, ground):
    """Cycles ambient occlusion at every face corner, 0 to 1; the ground darkens the foot of the model."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = AO_SAMPLES
    scene.cycles.device = "CPU"
    scene.render.bake.target = "VERTEX_COLORS"
    scene.world = scene.world or bpy.data.worlds.new("world")
    scene.world.light_settings.distance = AO_REACH
    mesh = bpy.data.meshes.new("model")
    mesh.from_pydata(verts, [], [face for face, *_ in faces])
    mesh.materials.append(bpy.data.materials.new("bake"))
    mesh.color_attributes.active_color = mesh.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
    model = bpy.data.objects.new("model", mesh)
    bpy.context.collection.objects.link(model)
    if ground:
        bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, -0.0005))
    bpy.ops.object.select_all(action="DESELECT")
    model.select_set(True)
    bpy.context.view_layer.objects.active = model
    bpy.ops.object.bake(type="AO")
    light = [corner.color[0] for corner in mesh.color_attributes["AO"].data]
    if len(light) != sum(len(face) for face, *_ in faces):
        raise ValueError("Blender dropped some faces: a part repeats a vertex or a face")
    return light


def even_out(faces, light):
    """One occlusion value per vertex and normal, so smooth surfaces have no bake noise between faces."""
    sums, keys = {}, []
    corner = 0
    for face, normals, *_ in faces:
        for vertex, normal in zip(face, normals):
            key = (vertex, *(round(n, 2) for n in normal))
            keys.append(key)
            total, count = sums.get(key, (0, 0))
            sums[key] = (total + light[corner], count + 1)
            corner += 1
    return [sums[key][0] / sums[key][1] for key in keys]


def to_linear(channel):
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def finish(path, ground=True, from_anywhere=False, occlusion=0.6):
    verts, faces = flatten()
    light = even_out(faces, bake_occlusion(verts, faces, ground))
    seen = seen_faces(verts, faces, from_anywhere)
    core, extra = [], []
    first = 0
    for (face, normals, colours, is_detail), is_seen in zip(faces, seen):
        shade = [1 - occlusion + occlusion * value for value in light[first : first + len(face)]]
        first += len(face)
        if not is_seen:
            continue
        corners = [
            (verts[v], normal, tuple(to_linear(c) * s for c in colour))
            for v, normal, colour, s in zip(face, normals, colours, shade)
        ]
        order = [(0, i, i + 1) for i in range(1, len(face) - 1)] if len(face) < 5 else tessellate_polygon(
            [[verts[v] for v in face]]
        )
        outward = sum(normals, Vector())
        for a, b, c in order:
            pa, pb, pc = (verts[face[i]] for i in (a, b, c))
            cross = (pb - pa).cross(pc - pa)
            if cross.length < 1e-14:
                continue
            triangle = [corners[a], corners[b], corners[c]] if cross.dot(outward) > 0 else [
                corners[a], corners[c], corners[b]
            ]
            (extra if is_detail else core).append(triangle)
    vertices, size = write_glb(path, core, extra)
    reset()
    return len(core), len(core) + len(extra), vertices, size


def reset():
    sketch.clear()
    for collection in (bpy.data.objects, bpy.data.meshes, bpy.data.materials):
        for item in list(collection):
            collection.remove(item)
