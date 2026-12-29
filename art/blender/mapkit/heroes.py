"""The player's own figure on the map: the people of the illustrations, slimmed down and half as tall again as the squads. It faces -Y."""
import bpy
from mathutils import Vector

from keyart import shading, shapes
from keyart.cast import Look, clay, figure
from keyart.cast.clay import part
from keyart.shading import solid

from .people import FIGHTER
from .sketch import at, detail, emit

HERO = FIGHTER * 1.6
#: How tall the people of the illustrations stand, in metres.
STATURE = 1.84
#: Faces left on the biggest garment; the rest keep the same density.
BODY_FACES = 1700
#: Anything smaller than this, in metres, only shows up close: eyes, zips, buttons.
SMALL = 0.16
SMOOTH = 70
LIGHTEN = 0.72


def hex_colour(material):
    """The materials of the illustrations carry their colour in their name; the sun of the map asks for a lighter one."""
    value = material.name.split("#")[1][:6]
    return tuple((int(value[i : i + 2], 16) / 255) ** LIGHTEN for i in (0, 2, 4))


def slim(obj, density):
    """The object with fewer faces, in the space of the person; tiny parts keep theirs."""
    whole = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    area, count = sum(face.area for face in whole.polygons), len(whole.polygons)
    cut = obj.modifiers.new("cut", "DECIMATE")
    cut.ratio = min(1.0, max(24, area * density) / (count * 2))
    graph = bpy.context.evaluated_depsgraph_get()
    mesh = obj.evaluated_get(graph).to_mesh()
    verts = [obj.matrix_world @ v.co for v in mesh.vertices]
    faces = [tuple(face.vertices) for face in mesh.polygons]
    return verts, faces


def person(look, pose, extra=None, **changes):
    """Draws somebody of the cast as one coloured model."""
    shading._cache.clear()
    clay.reset()
    root = figure(0, 0, 0, look, pose, voxel=0.012, **changes)
    if extra:
        extra(root)
    bpy.context.view_layer.update()
    pieces = [obj for obj in root.children_recursive if obj.type in ("MESH", "CURVE")]
    with at(scale=HERO / STATURE):
        for obj in pieces:
            verts, faces = slim(obj, BODY_FACES)
            size = max((max(v[i] for v in verts) - min(v[i] for v in verts)) for i in range(3))
            colour = hex_colour(obj.data.materials[0])
            if size < SMALL:
                with detail():
                    emit(verts, faces, colour, SMOOTH, 0)
            else:
                emit(verts, faces, colour, SMOOTH, 0)
    for obj in [*pieces, root]:
        bpy.data.objects.remove(obj)


def hero():
    """A citizen on the road: open jacket, jeans, trainers and a backpack."""
    person(
        Look(hair="messy", hair_colour="#3A2417", colour="#2F8F8B", lining="#F4F1E8", trousers="#34508A", shoes="#E8E4DA", mood="glad", skull=1.42, gear=("backpack",)),
        "walk",
    )


def sash(root):
    """Sky blue, white and sky blue, from the right shoulder to the left hip."""
    for i, tone in enumerate(("#74B8EA", "#FFFFFF", "#74B8EA")):
        drop = (i - 1) * 0.042
        line = [(-0.15, -0.06, 1.47), (-0.1, -0.135, 1.36), (0, -0.165, 1.2), (0.1, -0.155, 1.06), (0.165, -0.09, 0.97)]
        band = [(x - drop * 0.7, y, z - drop * 0.75) for x, y, z in line]
        part(root, shapes.tube(solid(tone, 0.6), band, 0.024, 6))


def hero_president():
    """The head of state: dark suit, tie and the presidential sash."""
    person(
        Look(hair="short", hair_colour="#4A3A30", colour="#26304E", lining="#F4F1E8", trousers="#26304E", shoes="#17130F", mood="calm", skull=1.42, gear=("tie",)),
        "wave",
        sash,
    )


def hero_rebel():
    """A rebel leader off duty: worn field jacket, red neckerchief, flat cap and boots."""
    person(
        Look(hair="short", hair_colour="#1D1512", beard=True, skin="#B97F58", colour="#7A6A45", lining="#3A3C40", trousers="#3E4433", shoes="#3A2418", mood="angry", skull=1.42, gear=("flat_cap", "bandana", "army_belt")),
        "hips",
    )


MODELS = (hero, hero_president, hero_rebel)
