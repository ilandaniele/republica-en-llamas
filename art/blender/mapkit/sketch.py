"""Collects coloured parts into one model. Blender axes: Z up, and -Y faces the default camera.

Parts drawn inside `detail()` only show close to the camera; `at()` moves, turns and scales what is inside.
"""
import math
import random
from contextlib import contextmanager

import bmesh
from mathutils import Euler, Matrix, Vector

FLAT = 0
ROUNDED = 50
SMOOTH = 80


class Part:
    def __init__(self, verts, faces, normals, colours, detail):
        self.verts, self.faces, self.normals, self.colours, self.detail = verts, faces, normals, colours, detail


class Sketch:
    def __init__(self):
        self.clear()

    def clear(self):
        self.parts = []
        self.matrix = Matrix()
        self.is_detail = False
        self.rng = random.Random(7)


sketch = Sketch()


@contextmanager
def at(x=0, y=0, z=0, turn=0, scale=1):
    before = sketch.matrix
    size = scale if isinstance(scale, tuple) else (scale,) * 3
    sketch.matrix = before @ Matrix.LocRotScale((x, y, z), Euler((0, 0, turn)), size)
    try:
        yield
    finally:
        sketch.matrix = before


@contextmanager
def detail():
    before, sketch.is_detail = sketch.is_detail, True
    try:
        yield
    finally:
        sketch.is_detail = before


def corner_normals(verts, faces, smooth):
    """Area-weighted normals over the neighbouring faces that bend less than `smooth` degrees."""
    areas = []
    around = {}
    for index, face in enumerate(faces):
        total = Vector()
        for a, b in zip(face, face[1:] + face[:1]):
            total += verts[a].cross(verts[b])
        areas.append(total)
        for vertex in face:
            around.setdefault(vertex, []).append(index)
    units = [area.normalized() for area in areas]
    if not smooth:
        return [[unit] * len(face) for unit, face in zip(units, faces)]
    limit = math.cos(math.radians(smooth))
    return [
        [
            sum((areas[g] for g in around[vertex] if units[g].dot(units[f]) > limit), Vector()).normalized()
            for vertex in face
        ]
        for f, face in enumerate(faces)
    ]


def vary(colour, jitter):
    shift = 1 + sketch.rng.uniform(-jitter, jitter)
    return tuple(min(1.0, channel * shift) for channel in colour)


def planar(verts, face):
    """The face itself, or its two triangles when it is a bent quad."""
    if len(face) != 4:
        return [face]
    a, b, c, d = (verts[v] for v in face)
    bend = (b - a).cross(c - a).normalized().dot(d - a)
    return [face] if abs(bend) < 1e-6 else [(face[0], face[1], face[2]), (face[0], face[2], face[3])]


def emit(verts, faces, colour, smooth=FLAT, jitter=0.03, shades=None):
    """Adds a mesh. Flat faces vary a little in colour; `shades` brightens or darkens each vertex."""
    verts = [sketch.matrix @ Vector(v) for v in verts]
    faces = [flat for face in faces for flat in planar(verts, tuple(face))]
    if sketch.matrix.determinant() < 0:
        faces = [face[::-1] for face in faces]
    whole = vary(colour, jitter)
    colours = []
    for face in faces:
        tone = whole if smooth else vary(colour, jitter)
        colours.append([
            tuple(min(1.0, c * (shades[v] if shades else 1)) for c in tone) for v in face
        ])
    sketch.parts.append(Part(verts, faces, corner_normals(verts, faces, smooth), colours, sketch.is_detail))


def emit_bmesh(bm, matrix, colour, smooth, jitter):
    bm.verts.index_update()
    verts = [matrix @ v.co for v in bm.verts]
    faces = [tuple(v.index for v in face.verts) for face in bm.faces]
    bm.free()
    emit(verts, faces, colour, smooth, jitter)


def pose(location, rotation=(0, 0, 0)):
    return Matrix.LocRotScale(location, Euler(rotation), (1, 1, 1))


def box(colour, size, location, rotation=(0, 0, 0), round_=0.0, jitter=0.03):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*size, 1)))
    if round_:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=round_, segments=1, affect="EDGES", profile=0.5)
    emit_bmesh(bm, pose(location, rotation), colour, ROUNDED if round_ else FLAT, jitter)


def block(colour, width, depth, height, x=0, y=0, z=0, round_=0.0, jitter=0.03):
    """A box standing on `z`."""
    box(colour, (width, depth, height), (x, y, z + height / 2), round_=round_, jitter=jitter)


def ring(radius, sides, phase=0.0):
    return [
        (math.cos(phase + i * math.tau / sides) * radius, math.sin(phase + i * math.tau / sides) * radius)
        for i in range(sides)
    ]


def loft(colour, rings, smooth=FLAT, caps=(True, True), jitter=0.03, closed=True, shades=None):
    """Skins equal-sized rings of points, each counter-clockwise seen from the last one."""
    n = len(rings[0])
    verts = [point for points in rings for point in points]
    faces = []
    for r in range(len(rings) - 1):
        for i in range(n if closed else n - 1):
            a, b = r * n + i, r * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    if caps[0]:
        faces.append(tuple(range(n - 1, -1, -1)))
    if caps[1]:
        faces.append(tuple(range(len(verts) - n, len(verts))))
    emit(verts, faces, colour, smooth, jitter, shades and [s for s in shades for _ in range(n)])


def lathe(colour, profile, x=0, y=0, z=0, sides=12, smooth=ROUNDED, phase=0.0, jitter=0.03):
    """Turns (radius, height) pairs, bottom to top, about a vertical axis."""
    rings = [
        [(x + px, y + py, z + height) for px, py in ring(max(radius, 1e-5), sides, phase)]
        for radius, height in profile
    ]
    loft(colour, rings, smooth, jitter=jitter)


def cylinder(colour, radius, depth, location, sides=12, rotation=(0, 0, 0), radius2=None, smooth=65, jitter=0.03):
    """Centred on `location`; `radius2` is the far end's radius."""
    top = radius if radius2 is None else radius2
    matrix = pose(location, rotation)
    rings = [
        [matrix @ Vector((px, py, z)) for px, py in ring(max(r, 1e-5), sides, math.pi / sides)]
        for r, z in ((radius, -depth / 2), (top, depth / 2))
    ]
    loft(colour, rings, smooth, jitter=jitter)


def rod(colour, start, end, radius, sides=5, radius2=None):
    """A thin round bar between two points."""
    start, end = Vector(start), Vector(end)
    along = end - start
    rotation = along.to_track_quat("Z", "Y").to_euler()
    cylinder(colour, radius, along.length, (start + end) / 2, sides, rotation, radius2)


def beam(colour, start, end, width, height=None):
    """A square bar between two points."""
    start, end = Vector(start), Vector(end)
    along = end - start
    rotation = along.to_track_quat("Y", "Z").to_euler()
    box(colour, (width, along.length, height or width), (start + end) / 2, rotation)


def prism(colour, outline, height, location=(0, 0, 0), rotation=(0, 0, 0), smooth=FLAT, jitter=0.03):
    """Extrudes a counter-clockwise outline up from `location`; rotate it to extrude any other way."""
    matrix = pose(location, rotation)
    loft(
        colour, [[matrix @ Vector((px, py, z)) for px, py in outline] for z in (0, height)], smooth, jitter=jitter
    )


def side_profile(colour, outline, width, x=0, smooth=FLAT, jitter=0.03):
    """Extrudes a (y, z) outline sideways: vehicle hulls and cabins."""
    points = outline if area(outline) > 0 else outline[::-1]
    loft(colour, [[(x + side * width / 2, y, z) for y, z in points] for side in (-1, 1)], smooth, jitter=jitter)


def area(outline):
    return sum(ax * by - bx * ay for (ax, ay), (bx, by) in zip(outline, outline[1:] + outline[:1])) / 2


def ball(colour, radius, location, scale=(1, 1, 1), subdivisions=1, rough=0.0, jitter=0.04, smooth=SMOOTH):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=radius)
    if rough:
        for vertex in bm.verts:
            vertex.co *= 1 + sketch.rng.uniform(-rough, rough)
    matrix = pose(location) @ Matrix.Diagonal((*scale, 1))
    emit_bmesh(bm, matrix, colour, smooth, jitter)


def dome(colour, radius, height, x=0, y=0, z=0, sides=16, steps=4):
    profile = [
        (radius * math.cos(i / steps * math.pi / 2), height * math.sin(i / steps * math.pi / 2)) for i in range(steps + 1)
    ]
    lathe(colour, profile, x, y, z, sides, SMOOTH)


def torus(colour, major, minor, location, rotation=(0, 0, 0), segments=12, sides=6):
    matrix = pose(location, rotation)
    points = [
        matrix @ Vector((math.cos(a) * (major + dx), math.sin(a) * (major + dx), dz))
        for a in (i * math.tau / segments for i in range(segments))
        for dx, dz in ring(minor, sides)
    ]
    faces = [
        (
            s * sides + i,
            ((s + 1) % segments) * sides + i,
            ((s + 1) % segments) * sides + (i + 1) % sides,
            s * sides + (i + 1) % sides,
        )
        for s in range(segments)
        for i in range(sides)
    ]
    emit(points, faces, colour, SMOOTH)


def pane(colour, width, height, location, turn=0.0, jitter=0.1, sheen=0.35):
    """A flat rectangle facing -Y before `turn`: windows and doors, lighter at the top where the sky reflects."""
    matrix = pose(location, (0, 0, turn))
    corners = [(-width / 2, -height / 2), (width / 2, -height / 2), (width / 2, height / 2), (-width / 2, height / 2)]
    emit([matrix @ Vector((x, 0, z)) for x, z in corners], [(0, 1, 2, 3)], colour, FLAT, jitter,
         (1 - sheen / 2, 1 - sheen / 2, 1 + sheen, 1 + sheen))


def slab(colour, corners, jitter=0.03):
    """One flat polygon through 3D corners, counter-clockwise seen from its visible side."""
    emit(corners, [tuple(range(len(corners)))], colour, FLAT, jitter)
