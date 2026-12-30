"""Lifelike people for the map, made with MPFB (the MakeHuman add-on for Blender) and its CC0 clothes and skins.

They have real proportions, a posed skeleton and the colours of their textures baked into the vertices, so the game
draws them with the same material as every other model. See ../human_models.py for how to run it.
"""
import importlib
import math
import os
from dataclasses import dataclass, field

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from .people import FIGHTER
from .sketch import SMOOTH, Part, at, corner_normals, detail, sketch

HERO = FIGHTER * 1.6
MPFB = "bl_ext.user_default.mpfb.services"
#: The textures are shrunk to this many pixels before they are read, so a vertex takes the colour around it.
TEXTURE = 512
#: Faces of hair more see-through than this are left out.
SEE_THROUGH = 0.4
#: The sun of the map asks for lighter colours than the textures have.
LIGHTEN = 0.8
TORSO = ("spine", "pelvis", "clavicle", "thigh")


@dataclass
class Garment:
    """One piece of clothing or hair: its folder, the triangles to keep and how to change its colours."""

    folder: str
    triangles: int
    tint: tuple = (1, 1, 1)
    is_detail: bool = False
    kind: str = "Clothes"


@dataclass
class Human:
    skin: str
    garments: tuple
    body: dict
    pose: dict
    eyes: str = "brown"
    skin_tint: tuple = (1, 1, 1)
    curl: dict = field(default_factory=dict)
    #: The skin that shows: head, neck and hands.
    triangles: int = 2800


def service(name, cls):
    return getattr(importlib.import_module(f"{MPFB}.{name}"), cls)


class Picture:
    """A texture that is asked for its colour at a point."""

    def __init__(self, path):
        image = bpy.data.images.load(path)
        image.scale(TEXTURE, TEXTURE)
        pixels = np.empty(TEXTURE * TEXTURE * 4, dtype=np.float32)
        image.pixels.foreach_get(pixels)
        self.pixels = pixels.reshape(TEXTURE, TEXTURE, 4)
        bpy.data.images.remove(image)

    def at(self, uv):
        x, y = (min(TEXTURE - 1, int((value % 1) * TEXTURE)) for value in uv)
        return self.pixels[y, x]


def colour_map(folder):
    """The picture of a garment's colours, leaving out the ones for bumps and shine."""
    pictures = [name for name in sorted(os.listdir(folder)) if name.endswith(".png")]
    others = ("norm", "spec", "bump", "_ao")
    return os.path.join(folder, next(n for n in pictures if not any(word in n for word in others)))


def aim(rig, bone, direction):
    """Turns a bone, and what hangs from it, to point somewhere. The person faces -Y and their left is +X."""
    posed = rig.pose.bones[bone]
    turn = (posed.tail - posed.head).rotation_difference(Vector(direction)).to_matrix().to_4x4()
    pivot = Matrix.Translation(posed.head)
    posed.matrix = pivot @ turn @ pivot.inverted() @ posed.matrix
    bpy.context.view_layer.update()


def curl(rig, side, degrees):
    for finger in ("index", "middle", "ring", "pinky"):
        for joint in ("01", "02", "03"):
            bone = rig.pose.bones[f"{finger}_{joint}_{side}"]
            bone.rotation_mode = "XYZ"
            bone.rotation_euler.x += math.radians(degrees)
    bpy.context.view_layer.update()


def slimmed(obj, triangles):
    """The object as it is posed, with about that many triangles, in the space of the world."""
    graph = bpy.context.evaluated_depsgraph_get()
    count = sum(len(face.vertices) - 2 for face in obj.evaluated_get(graph).to_mesh().polygons)
    if count > triangles:
        cut = obj.modifiers.new("cut", "DECIMATE")
        cut.ratio = triangles / count
        graph = bpy.context.evaluated_depsgraph_get()
    return obj.evaluated_get(graph).to_mesh()


def draw(obj, picture, triangles, tint=(1, 1, 1), is_detail=False):
    mesh = slimmed(obj, triangles)
    uvs = mesh.uv_layers.active.data
    verts = [sketch.matrix @ obj.matrix_world @ v.co for v in mesh.vertices]
    faces, colours = [], []
    for polygon in mesh.polygons:
        samples = [picture.at(uvs[loop].uv) for loop in polygon.loop_indices]
        if sum(sample[3] for sample in samples) / len(samples) < SEE_THROUGH:
            continue
        faces.append(tuple(polygon.vertices))
        colours.append([tuple(min(1.0, float(c) ** LIGHTEN * t) for c, t in zip(s, tint)) for s in samples])
    sketch.parts.append(Part(verts, faces, corner_normals(verts, faces, SMOOTH), colours, is_detail))


def torso_of(obj, rig):
    """The surface of the clothes that belongs to the trunk, without the arms."""
    names = {group.index: group.name for group in obj.vertex_groups if group.name in rig.data.bones}
    mesh = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()

    def is_trunk(vertex):
        weights = [(g.weight, names[g.group]) for g in vertex.groups if g.group in names]
        return bool(weights) and max(weights)[1].startswith(TORSO)

    trunk = [is_trunk(vertex) for vertex in mesh.vertices]
    faces = [tuple(p.vertices) for p in mesh.polygons if all(trunk[v] for v in p.vertices)]
    return BVHTree.FromPolygons([obj.matrix_world @ v.co for v in mesh.vertices], faces)


def bridged(values):
    """A closed row of numbers with its gaps filled in from their neighbours."""
    known = [i for i, value in enumerate(values) if value is not None]
    return list(np.interp(range(len(values)), known, [values[i] for i in known], period=len(values)))


def ribbon(surface, start, end, width, colours, lift=0.014, steps=40):
    """A sash of parallel stripes that hugs the trunk, from a shoulder to the opposite hip and back behind."""
    start, end = Vector(start), Vector(end)
    middle, along = (start + end) / 2, (end - start).normalized()
    longest = (end - start).length / 2
    across = along.cross(Vector((0, -1, 0))).normalized()
    if across.z < 0:
        across = -across
    edges = []
    for i in range(len(colours) + 1):
        centre = middle + across * width * (i / len(colours) - 0.5)
        outs, reach = [], []
        for step in range(steps):
            angle = step / steps * math.tau
            outs.append(along * math.cos(angle) + Vector((0, -1, 0)) * math.sin(angle))
            hit = surface.ray_cast(centre + outs[-1], -outs[-1])[0]
            reach.append(min((hit - centre).length, longest) if hit else None)
        reach = bridged(reach)
        smooth = [max(reach[k], sum(reach[(k + d) % steps] for d in range(-2, 3)) / 5) for k in range(steps)]
        edges.append([centre + out * (length + lift) for out, length in zip(outs, smooth)])
    verts = [sketch.matrix @ point for edge in edges for point in edge]
    for i, colour in enumerate(colours):
        faces = []
        for step in range(steps):
            a, b = i * steps + step, i * steps + (step + 1) % steps
            faces.append((a, b, b + steps, a + steps))
        used = [[verts[v] for v in face] for face in faces]
        flat = [point for face in used for point in face]
        quads = [tuple(range(n * 4, n * 4 + 4)) for n in range(steps)]
        centre = sketch.matrix @ middle
        first = (flat[1] - flat[0]).cross(flat[2] - flat[0])
        if first.dot(flat[0] - centre) < 0:
            quads = [quad[::-1] for quad in quads]
        normals = [[(flat[v] - centre).normalized() for v in quad] for quad in quads]
        sketch.parts.append(Part(flat, quads, normals, [[colour] * 4 for _ in quads], False))


def human(spec, assets, extra=None):
    """Draws a person one HERO tall."""
    people, targets = service("humanservice", "HumanService"), service("targetservice", "TargetService")
    shape = targets.get_default_macro_info_dict()
    shape.update(spec.body)
    body = people.create_human(macro_detail_dict=shape)
    rig = people.add_builtin_rig(body, "game_engine")
    eyes = people.add_mhclo_asset(f"{assets}/eyes/low-poly/low-poly.mhclo", body, "Eyes", 0)
    worn = []
    for garment in spec.garments:
        folder = f"{assets}/{garment.folder}"
        name = next(n for n in os.listdir(folder) if n.endswith(".mhclo"))
        worn.append(people.add_mhclo_asset(f"{folder}/{name}", body, garment.kind, 0))
    for bone, direction in spec.pose.items():
        aim(rig, bone, direction)
    for side, degrees in spec.curl.items():
        curl(rig, side, degrees)
    tallest = max((body.matrix_world @ v.co).z for v in body.data.vertices)
    with at(scale=HERO / tallest):
        draw(body, Picture(colour_map(f"{assets}/skins/{spec.skin}")), spec.triangles, spec.skin_tint)
        draw(eyes, Picture(f"{assets}/eyes/materials/{spec.eyes}_eye.png"), 200, is_detail=True)
        for garment, obj in zip(spec.garments, worn):
            picture = Picture(colour_map(f"{assets}/{garment.folder}"))
            draw(obj, picture, garment.triangles, garment.tint, garment.is_detail)
        if extra:
            extra(rig, worn)


#: Standing at ease; every bone that is not named keeps the pose of the skeleton.
ARM_DOWN = {"upperarm_{s}": (0.2, 0.02, -1), "lowerarm_{s}": (0.1, -0.22, -1), "hand_{s}": (0.02, -0.2, -1)}


def arm(side, pose):
    """The same pose for either arm: +X points away from the body."""
    out = 1 if side == "l" else -1
    return {bone.format(s=side): (x * out, y, z) for bone, (x, y, z) in pose.items()}


SKY, WHITE = (0.5, 0.76, 0.95), (0.97, 0.97, 0.95)


def hero_president(assets):
    """The head of state: a dark suit, a tie and the presidential sash, greeting."""
    wave = {"upperarm_{s}": (0.75, -0.35, -0.25), "lowerarm_{s}": (0.3, -0.35, 1), "hand_{s}": (0.05, -0.12, 1)}

    def sash(rig, worn):
        ribbon(torso_of(worn[0], rig), (-0.13, 0, 1.5), (0.17, 0, 0.98), 0.1, (SKY, WHITE, SKY))

    human(
        Human(
            skin="middleage_caucasian_male",
            garments=(
                Garment("clothes/toigo_male_suit_3", 4400, (0.85, 0.9, 1.1)),
                Garment("clothes/shoes03", 500),
                Garment("hair/short04", 1050, (1.9, 1.6, 1.4), kind="Hair"),
                Garment("eyebrows/eyebrow001", 120, (0.5, 0.42, 0.36), True, "Eyebrows"),
            ),
            body={"gender": 1.0, "age": 0.62, "muscle": 0.6, "weight": 0.55, "height": 0.62, "race": EUROPEAN},
            pose={**arm("l", ARM_DOWN), **arm("r", wave), **STANCE},
            curl={"l": 18},
        ),
        assets,
        sash,
    )


EUROPEAN = {"asian": 0.05, "caucasian": 0.9, "african": 0.05}
STANCE = {"thigh_l": (0.03, -0.05, -1), "thigh_r": (-0.05, 0.02, -1), "calf_l": (0.02, 0.05, -1), "calf_r": (-0.03, 0.05, -1)}


def hero(assets):
    """Somebody from the street, on the way: a blue shirt, jeans and trainers."""
    forward = {"upperarm_{s}": (0.2, -0.35, -1), "lowerarm_{s}": (0.05, -0.8, -1), "hand_{s}": (0.0, -0.8, -1)}
    back = {"upperarm_{s}": (0.22, 0.4, -1), "lowerarm_{s}": (0.1, 0.05, -1), "hand_{s}": (0.02, -0.05, -1)}
    stride = {
        "thigh_l": (0.05, -0.36, -1), "calf_l": (0.02, -0.12, -1),
        "thigh_r": (-0.05, 0.3, -1), "calf_r": (-0.02, 0.62, -1), "foot_r": (-0.05, -0.55, -0.9),
    }
    human(
        Human(
            skin="young_caucasian_male",
            garments=(
                Garment("clothes/male_casualsuit01", 4200, (1.25, 1.3, 1.35)),
                Garment("clothes/shoes05", 700),
                Garment("hair/short01", 1500, (1.5, 1.15, 0.95), kind="Hair"),
                Garment("eyebrows/eyebrow001", 120, (0.4, 0.32, 0.28), True, "Eyebrows"),
            ),
            body={"gender": 1.0, "age": 0.5, "muscle": 0.6, "weight": 0.5, "height": 0.6, "race": EUROPEAN},
            pose={**arm("l", back), **arm("r", forward), **stride},
            curl={"l": 28, "r": 28},
        ),
        assets,
    )


def hero_rebel(assets):
    """A rebel leader off duty: a worn field jacket and a raised fist."""
    fist = {"upperarm_{s}": (0.55, -0.2, 0.75), "lowerarm_{s}": (0.06, -0.12, 1), "hand_{s}": (0.0, -0.02, 1)}
    human(
        Human(
            skin="middleage_caucasian_male",
            garments=(
                Garment("clothes/male_casualsuit05", 4300, (1.15, 1.05, 0.8)),
                Garment("clothes/shoes01", 600, (0.6, 0.55, 0.55)),
                Garment("hair/short01", 1300, (0.8, 0.62, 0.52), kind="Hair"),
                Garment("eyebrows/eyebrow003", 120, (0.3, 0.25, 0.22), True, "Eyebrows"),
            ),
            body={"gender": 1.0, "age": 0.55, "muscle": 0.75, "weight": 0.5, "height": 0.6, "race": EUROPEAN},
            pose={**arm("l", ARM_DOWN), **arm("r", fist), **STANCE},
            skin_tint=(0.88, 0.8, 0.74),
            curl={"l": 18, "r": 80},
        ),
        assets,
    )


MODELS = (hero, hero_president, hero_rebel)
