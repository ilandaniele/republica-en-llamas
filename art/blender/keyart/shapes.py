"""Mesh building blocks. Everything returns an object that is already in the scene."""

import math
import random

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon


def place(mesh, material, location=(0, 0, 0), rotation=(0, 0, 0), scale=(1, 1, 1), name="part"):
    obj = bpy.data.objects.new(name, mesh)
    obj.location, obj.scale = location, scale
    obj.rotation_euler = [math.radians(angle) for angle in rotation]
    materials = material if isinstance(material, (list, tuple)) else [material]
    if not mesh.materials:
        for each in materials:
            mesh.materials.append(each)
    bpy.context.collection.objects.link(obj)
    return obj


def copy(obj, location=(0, 0, 0), rotation=None, scale=None):
    """Another object with the same mesh, which costs almost no memory."""
    twin = obj.copy()
    twin.location = location
    if rotation is not None:
        twin.rotation_euler = [math.radians(angle) for angle in rotation]
    if scale is not None:
        twin.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    bpy.context.collection.objects.link(twin)
    return twin


def mesh_from(verts, faces, smooth=None, name="mesh"):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    if smooth:
        mesh.shade_smooth()
        mesh.set_sharp_from_angle(angle=math.radians(smooth))
    return mesh


def box(material, size, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((*size, 1.0)))
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect="EDGES", profile=0.6)
    mesh = bpy.data.meshes.new("box")
    bm.to_mesh(mesh)
    bm.free()
    return place(mesh, material, location, rotation)


def slab(material, width, depth, height, x=0.0, y=0.0, z=0.0, bevel=0.0):
    """A box that stands on `z`."""
    return box(material, (width, depth, height), (x, y, z + height / 2), bevel=bevel)


def lathe(material, profile, location=(0, 0, 0), sides=24, smooth=40, rotation=(0, 0, 0), scale=(1, 1, 1), caps=True):
    """Turns a profile of (radius, height) points round the vertical axis."""
    verts, faces = [], []
    for radius, z in profile:
        for i in range(sides):
            angle = math.tau * i / sides
            verts.append((radius * math.cos(angle), radius * math.sin(angle), z))
    for ring in range(len(profile) - 1):
        for i in range(sides):
            a, b = ring * sides + i, ring * sides + (i + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    if caps:
        faces += [tuple(reversed(range(sides))), tuple(range(len(verts) - sides, len(verts)))]
    return place(mesh_from(verts, faces, smooth), material, location, rotation, scale)


def tube(material, points, radius, sides=10, taper=1.0):
    """A bent rod through the points."""
    verts, faces = [], []
    points = [Vector(point) for point in points]
    for index, point in enumerate(points):
        ahead = points[min(index + 1, len(points) - 1)] - points[max(index - 1, 0)]
        side = ahead.orthogonal().normalized() if index == 0 else (side - side.project(ahead)).normalized()
        up = ahead.normalized().cross(side)
        size = radius * (1 + (taper - 1) * index / max(len(points) - 1, 1))
        for i in range(sides):
            angle = math.tau * i / sides
            verts.append(point + (side * math.cos(angle) + up * math.sin(angle)) * size)
    for ring in range(len(points) - 1):
        for i in range(sides):
            a, b = ring * sides + i, ring * sides + (i + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    faces += [tuple(reversed(range(sides))), tuple(range(len(verts) - sides, len(verts)))]
    return place(mesh_from(verts, faces, 50), material)


def run(material, profile, start, end):
    """Pulls a moulding profile of (out, up) points along the front from `start` to `end`."""
    start, end = Vector(start), Vector(end)
    along = (end - start).normalized()
    out = along.cross(Vector((0, 0, 1)))
    verts = [origin + out * o + Vector((0, 0, u)) for origin in (start, end) for o, u in profile]
    count = len(profile)
    faces = [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)]
    faces += [tuple(reversed(range(count))), tuple(range(count, 2 * count))]
    return place(mesh_from(verts, faces), material)


def arch_outline(width, height, arched, steps=14):
    """Opening seen from the front, from the bottom left anticlockwise."""
    half = width / 2
    if not arched:
        return [(-half, 0), (half, 0), (half, height), (-half, height)]
    spring = height - half
    curve = [(half * math.cos(math.pi * i / steps), spring + half * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
    return [(-half, 0), (half, 0), *curve]


def pierced_wall(material, width, height, opening, sill=0.0, depth=0.5, location=(0, 0, 0)):
    """A piece of wall facing -Y with one hole and the thickness of the wall round it."""
    outer = [(-width / 2, 0), (width / 2, 0), (width / 2, height), (-width / 2, height)]
    hole = [(x, z + sill) for x, z in opening]
    loops = [[Vector((x, z, 0)) for x, z in outer], [Vector((x, z, 0)) for x, z in reversed(hole)]]
    flat = [*outer, *reversed(hole)]
    verts = [(x, 0, z) for x, z in flat]
    faces = [tuple(triangle) for triangle in tessellate_polygon(loops)]
    base = len(verts)
    verts += [(x, 0, z) for x, z in hole] + [(x, depth, z) for x, z in hole]
    count = len(hole)
    faces += [(base + i, base + (i + 1) % count, base + count + (i + 1) % count, base + count + i) for i in range(count)]
    return place(mesh_from(verts, faces), material, location)


def panel(material, outline, y=0.0, location=(0, 0, 0)):
    """A flat sheet with the given outline, facing -Y."""
    return place(mesh_from([(x, y, z) for x, z in outline], [tuple(range(len(outline)))]), material, location)


def band(material, outline, thickness, depth, location=(0, 0, 0), closed=False):
    """A raised frame that follows an outline: architraves and arch mouldings."""
    points = [Vector((x, z)) for x, z in outline]
    count = len(points)
    outside = []
    for i, point in enumerate(points):
        before = points[(i - 1) % count] if closed or i else points[i]
        after = points[(i + 1) % count] if closed or i < count - 1 else points[i]
        along = (after - before).normalized()
        outside.append(point + Vector((along.y, -along.x)) * thickness)
    verts = [(p.x, y, p.y) for y in (0.0, -depth) for ring in (points, outside) for p in ring]
    faces = []
    for i in range(count if closed else count - 1):
        j = (i + 1) % count
        faces += [
            (2 * count + i, 2 * count + j, 3 * count + j, 3 * count + i),
            (count + i, count + j, 3 * count + j, 3 * count + i),
            (i, j, 2 * count + j, 2 * count + i),
        ]
    return place(mesh_from(verts, faces), material, location)


def ground(material, size=400.0, z=0.0):
    half = size / 2
    corners = [(-half, -half, z), (half, -half, z), (half, half, z), (-half, half, z)]
    return place(mesh_from(corners, [(0, 1, 2, 3)]), material)


def banner_cloth(material, width, height, location, rotation=(0, 0, 0), ripple=0.12, seed=0, hang=0.0):
    """Cloth held by its left edge, waving more towards the free end."""
    rng = random.Random(seed)
    phase, columns, rows = rng.random() * 6, 40, 16
    verts, faces, uvs = [], [], []
    for r in range(rows + 1):
        for c in range(columns + 1):
            u, v = c / columns, r / rows
            wave = math.sin(u * 7.5 + phase + v * 1.6) + 0.45 * math.sin(u * 15 + phase * 2 - v * 2.2)
            droop = hang * u * u * width
            verts.append((u * width * (1 - 0.25 * hang), wave * ripple * width * (0.15 + u), v * height - droop))
            uvs.append((u, v))
    for r in range(rows):
        for c in range(columns):
            a = r * (columns + 1) + c
            faces.append((a, a + 1, a + columns + 2, a + columns + 1))
    mesh = mesh_from(verts, faces, 180)
    layer = mesh.uv_layers.new()
    for loop in mesh.loops:
        layer.data[loop.index].uv = uvs[loop.vertex_index]
    return place(mesh, material, location, rotation)


def sheet(material, width, depth, location, rotation=(0, 0, 0), thickness=0.0):
    """A flat rectangle with a UV map, lying face up: paper, maps, screens."""
    w, d = width / 2, depth / 2
    mesh = mesh_from([(-w, -d, 0), (w, -d, 0), (w, d, 0), (-w, d, 0)], [(0, 1, 2, 3)])
    layer = mesh.uv_layers.new()
    for loop, uv in zip(mesh.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        layer.data[loop.index].uv = uv
    obj = place(mesh, material, location, rotation)
    if thickness:
        obj.modifiers.new("thick", "SOLIDIFY").thickness = thickness
    return obj
