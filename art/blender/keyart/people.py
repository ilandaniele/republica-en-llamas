"""Crowds: a few bodies grown from a skeleton, repeated with their own clothes."""

import math
import random

import bmesh
import bpy
from mathutils import Matrix, Vector

from . import shapes
from .shading import clothing, solid

SHIRTS = ("#23262D", "#3E4A5C", "#8C2F2B", "#8E8A80", "#2F4F6F", "#6B705C", "#101216", "#6F8296", "#74604D", "#4A2E3A")
TROUSERS = ("#1B1E25", "#2C3646", "#3A3732", "#15171B")
SKINS = ("#C68F6D", "#A56F4E", "#D9A585", "#8A5A3E")
HAIR = ("#15100D", "#2B1D14", "#0E0C0B", "#4A3322")

#: Joints of a person 1.74 m tall that looks towards -Y: position and body thickness.
BODY = {
    "hip": ((0, 0, 0.93), (0.155, 0.115)),
    "belly": ((0, 0, 1.1), (0.14, 0.105)),
    "chest": ((0, 0.01, 1.32), (0.17, 0.115)),
    "neck": ((0, 0.005, 1.47), (0.062, 0.062)),
    "nape": ((0, -0.005, 1.56), (0.056, 0.056)),
}
TORSO, LEGS, SKIN, HAIR_SLOT = range(4)


def _limb(side, points, radii, label):
    return [((side * x, y, z), (r, r), label) for (x, y, z), r in zip(points, radii)]


def body(pose="stand", stride=0.06, long_hair=False):
    """Mesh with four material slots: shirt, trousers, skin and hair."""
    verts, radii, edges, labels = [], [], [], []

    def chain(joints, start=None):
        previous = start
        for position, radius, label in joints:
            verts.append(position)
            radii.append(radius)
            if previous is not None:
                edges.append((previous, len(verts) - 1))
                labels.append(label)
            previous = len(verts) - 1
        return previous

    spine = [(*BODY[name], TORSO) for name in ("hip", "belly", "chest")]
    chain(spine)
    chain([(*BODY["neck"], TORSO), (*BODY["nape"], SKIN)], start=2)
    for side in (-1, 1):
        step = side * stride
        leg = [(0.095, 0, 0.86), (0.105, step * 0.6, 0.48), (0.11, step, 0.09), (0.115, step - 0.13, 0.04)]
        chain(_limb(side, leg, (0.088, 0.062, 0.046, 0.04), LEGS), start=0)
        raised = pose == "cheer" or (pose == "wave" and side == 1)
        if raised:
            arm = [(0.19, 0, 1.41), (0.3, -0.05, 1.63), (0.27, -0.1, 1.88), (0.26, -0.11, 1.98)]
        elif pose == "phone":
            arm = [(0.19, 0, 1.41), (0.24, -0.1, 1.2), (0.1, -0.3, 1.42), (0.08, -0.32, 1.5)]
        else:
            arm = [(0.19, 0, 1.41), (0.25, 0.02, 1.14), (0.24, -0.05, 0.9), (0.235, -0.07, 0.82)]
        shoulder, elbow, wrist, hand = _limb(side, arm, (0.062, 0.046, 0.035, 0.038), TORSO)
        chain([shoulder, elbow, wrist, (*hand[:2], SKIN)], start=2)

    mesh = bpy.data.meshes.new("skeleton")
    mesh.from_pydata(verts, edges, [])
    obj = bpy.data.objects.new("body", mesh)
    bpy.context.collection.objects.link(obj)
    obj.modifiers.new("skin", "SKIN").use_smooth_shade = True
    for datum, radius in zip(mesh.skin_vertices[0].data, radii):
        datum.radius = radius
    mesh.skin_vertices[0].data[0].use_root = True
    subdivide = obj.modifiers.new("round", "SUBSURF")
    subdivide.levels = subdivide.render_levels = 2
    grown = bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(obj)

    segments = [(Vector(verts[a]), Vector(verts[b]), label) for (a, b), label in zip(edges, labels)]
    grown.materials.clear()
    for material in (clothing(SHIRTS), clothing(TROUSERS, salt=3.7), clothing(SKINS, 0.55, 7.3), clothing(HAIR, 0.6, 11.9)):
        grown.materials.append(material)
    for polygon in grown.polygons:
        polygon.material_index = _label(polygon.center, segments)
    _add_head(grown, long_hair)
    return grown


def _label(point, segments):
    def distance(segment):
        start, end, _ = segment
        along = end - start
        t = max(0.0, min(1.0, (point - start).dot(along) / along.length_squared))
        return (point - (start + along * t)).length

    return min(segments, key=distance)[2]


def _add_head(mesh, long_hair):
    """Skull, ears and nose in skin, with a cap of hair that leaves the face free."""
    bm = bmesh.new()
    bm.from_mesh(mesh)

    def ball(centre, size, slot, cut=None, detail=3):
        matrix = Matrix.Translation(centre) @ Matrix.Diagonal((*size, 1.0))
        made = bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=1.0, matrix=matrix)["verts"]
        faces = {face for vert in made for face in vert.link_faces}
        for face in faces:
            face.material_index, face.smooth = slot, True
        if cut:
            bmesh.ops.delete(bm, geom=[face for face in faces if cut(face.calc_center_median())], context="FACES")

    ball((0, -0.012, 1.655), (0.076, 0.094, 0.115), SKIN)
    ball((0, -0.105, 1.645), (0.013, 0.02, 0.02), SKIN, detail=1)
    for side in (-1, 1):
        ball((side * 0.078, 0.0, 1.645), (0.013, 0.022, 0.032), SKIN, detail=1)
    ball((0, 0.004, 1.672), (0.086, 0.1, 0.116), HAIR_SLOT, lambda p: p.y < -0.045 and p.z < 1.735 or p.z < 1.61)
    if long_hair:
        ball((0, 0.045, 1.56), (0.085, 0.062, 0.17), HAIR_SLOT)
    bm.to_mesh(mesh)
    bm.free()


def crowd(spots, seed=1, facing=0.0, poses=("stand", "stand", "cheer", "wave", "phone")):
    """One person on each (x, y) spot, turned roughly to `facing` degrees (0 looks at -Y)."""
    rng = random.Random(seed)
    bodies = [body(pose, stride, stride > 0.1) for pose in dict.fromkeys(poses) for stride in (0.03, 0.12)]
    names = [pose for pose in dict.fromkeys(poses) for _ in range(2)]
    weights = [poses.count(name) for name in names]
    people = []
    for x, y in spots:
        mesh = rng.choices(bodies, weights)[0]
        size = rng.uniform(0.9, 1.05)
        turn = facing + rng.gauss(0, 18)
        people.append(shapes.place(mesh, None, (x, y, 0), (0, 0, turn), (size * rng.uniform(0.95, 1.12), size, size)))
    return people


def scattered(count, xs, ys, seed=1, gap=0.62, keep=lambda x, y: True):
    """Random standing spots that do not overlap."""
    rng = random.Random(seed)
    spots, cells = [], {}
    for _ in range(count * 30):
        if len(spots) >= count:
            break
        x, y = rng.uniform(*xs), rng.uniform(*ys)
        cell = (math.floor(x / gap), math.floor(y / gap))
        near = (cells.get((cell[0] + i, cell[1] + j)) for i in (-1, 0, 1) for j in (-1, 0, 1))
        if not keep(x, y) or any(o and math.hypot(o[0] - x, o[1] - y) < gap for o in near):
            continue
        cells[cell] = (x, y)
        spots.append((x, y))
    return spots


def carried_flag(material, x, y, seed, height=4.2, width=2.6):
    """A flag on a pole held up from the crowd."""
    rng = random.Random(seed)
    lean, turn = rng.uniform(-9, 9), rng.uniform(-35, 35)
    top = Vector((x + math.sin(math.radians(lean)) * height, y, 1.2 + height * 0.86))
    shapes.tube(solid("#C9CDD2", 0.35, 0.8), [(x, y, 1.2), tuple(top)], 0.018, 6)
    drop = Vector((-math.sin(math.radians(lean)) * width * 0.62, 0, -width * 0.62))
    shapes.banner_cloth(material, width, width * 0.62, tuple(top + drop), (0, 0, turn), 0.13, seed, rng.uniform(0.15, 0.6))
