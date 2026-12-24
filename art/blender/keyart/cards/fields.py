"""Open country: rivers, salt flats, schools and forests."""

import math
import random

from .. import buildings, shapes, stage, street
from ..shading import flag_cloth, solid
from . import props

WHIPALA = ("#D8372C", "#E98A2B", "#F2CE3C", "#F4F1E8", "#4C8C4A", "#3E78B5", "#6B4A92")


def dry_river():
    """A riverbed without water, a stranded boat and the bridge that nobody had seen whole."""
    stage.sky(props.DAY, 0.8, clouds=0.35, cloud_colour="#FFF6E4", sun_side=30)
    props.sun("#FFE2B0", 4.8, (0.6, 0.8, -0.7))
    shapes.ground(props.cracked("#8F6E4C", "#BE9C70", 0.75), 400)
    props.hills(120, 24, "#9A7A5C", 4)
    bank = props.earth("#8A6B48", "#8C8A50", 0.3, 0.9)
    for side in (-1, 1):
        verts = []
        for i in range(30):
            y, edge = -6 + i * 4.0, side * (11.5 + 1.6 * math.sin(i * 0.9 + side))
            verts += [(edge, y, -0.05), (edge + side * 4, y, 3.4), (edge + side * 60, y, 3.8)]
        faces = [(i * 3 + k, i * 3 + k + 1, i * 3 + k + 4, i * 3 + k + 3) for i in range(29) for k in range(2)]
        shapes.place(shapes.mesh_from(verts, faces, 40), bank)
    stone = solid("#C2B08E", 0.9, grime=0.5, bump=0.7)
    for i in range(6):
        shapes.pierced_wall(stone, 4.8, 5.4, shapes.arch_outline(3.5, 4.1, True), 0, 2.6, (-12 + i * 4.8, 25, 0))
        shapes.slab(solid("#7F7358", 0.95, grime=0.5), 1.4, 3.0, 1.1, -14.4 + i * 4.8, 26.2)
    shapes.slab(stone, 32, 3.2, 0.35, 0, 26.3, 5.35)
    shapes.slab(stone, 32, 0.3, 0.75, 0, 24.9, 5.6)
    props.group(lambda: _boat(), (2.7, 6.6, 0.12), 32)
    rng = random.Random(6)
    for _ in range(46):
        x, y = rng.uniform(-10, 10), rng.uniform(3, 24)
        size = rng.uniform(0.1, 0.42)
        shapes.lathe(solid("#A39885", 0.95, bump=0.5), [(0.01, 0), (size, size * 0.25), (size * 0.7, size * 0.7), (0.01, size * 0.8)], (x, y, -0.02), 9, 80, (0, 0, x * 40), (1.3, 1, 1))
    props.standing([(-3.8, 7.4, 150), (-3.0, 7.0, 165), (-4.7, 8.4, 170), (5.6, 13, 160)], ("phone", "stand", "phone"))
    stage.camera((-1.2, -1.6, 1.7), (0.4, 12, 2.0), 28)
    return 0.0


def _boat():
    hull, inside = solid("#3E78A8", 0.7, grime=0.5, bump=0.3), solid("#8A6238", 0.9, grime=0.4)
    steps, verts, faces = 16, [], []
    for i in range(steps + 1):
        t = i / steps
        half = 0.85 * math.sin(math.pi * min(1, 0.12 + t * 0.88)) ** 0.6
        lift = 0.25 * (2 * t - 1) ** 2
        verts += [(-half, t * 4.4 - 2.2, 0.75 + lift), (-half * 0.6, t * 4.4 - 2.2, 0.1 + lift), (half * 0.6, t * 4.4 - 2.2, 0.1 + lift), (half, t * 4.4 - 2.2, 0.75 + lift)]
    for i in range(steps):
        faces += [(i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4) for k in range(3)]
    obj = shapes.place(shapes.mesh_from(verts, faces, 60), hull, rotation=(0, 13, 0))
    obj.modifiers.new("thick", "SOLIDIFY").thickness = 0.06
    for y in (-0.8, 0.5):
        shapes.slab(inside, 1.5, 0.28, 0.05, 0.1, y, 0.62)
    shapes.tube(inside, [(-0.9, -1.9, 0.02), (1.0, 1.5, 0.95)], 0.03)


def salt_blockade():
    """Stones and wiphalas across the road of the lithium lorries."""
    stage.sky(props.DAY, 0.75, clouds=0.3, cloud_colour="#FFFFFF", sun_side=20)
    props.sun("#FFF0D6", 4.2, (0.5, 0.8, -0.6))
    shapes.ground(props.cracked("#D9D6CC", "#F4F2EA", 0.42, "#B7AFA2"), 600)
    props.hills(170, 46, "#8A6A58", 9, snow="#F4F4F2")
    props.hills(130, 20, "#A07A60", 3)
    shapes.slab(solid("#C4B79E", 0.95, grime=0.2, bump=0.4), 7, 160, 0.04, 0, 74)
    rng = random.Random(2)
    rock = solid("#7C685A", 0.95, grime=0.4, bump=0.7)
    for i in range(44):
        size = rng.uniform(0.2, 0.55)
        spot = (rng.uniform(-6.4, 6.4), 7.6 + rng.uniform(-0.6, 0.6), 0)
        shapes.lathe(rock, [(0.01, 0), (size, size * 0.2), (size * 0.8, size * 0.8), (0.01, size)], spot, 8, 30, (0, 0, i * 50), (1.25, 1, 1))
    for x, y, turn, seed in ((-4.6, 7.9, 0, 3), (0.2, 8.1, 6, 5), (4.6, 7.9, -5, 8)):
        cloth = flag_cloth(WHIPALA)
        props.flagpole(cloth, x, y, 4.4, 1.9, turn, seed, 0.1)
    for i, (x, y) in enumerate(((-1.2, 17), (-0.6, 27), (-0.2, 38))):
        props.map_model("grain_truck", (x + 1.6, y, 0), 8, 95 if i else 84)
    spots = [(-5.6, 7.0, 160), (-3.5, 6.8, 175), (-2.7, 6.6, 180), (-1.6, 6.9, 170), (1.4, 6.7, 190), (2.3, 6.5, 185), (3.3, 6.9, 200), (5.5, 6.9, 200)]
    props.standing(spots, ("stand", "stand", "wave"))
    stage.camera((-1.6, -1.8, 1.8), (0.3, 12, 2.2), 29)
    return -0.15


def rural_school():
    """Two new classrooms, the flag and the school dog."""
    stage.sky(props.DAY, 0.85, clouds=0.7, cloud_colour="#FFFFFF", sun_side=-40)
    props.sun("#FFE6BE", 4.4, (-0.6, 0.8, -0.65))
    shapes.ground(props.earth("#9A7E50", "#7E9048", 0.25), 400)
    props.hills(170, 22, "#7F8E68", 6)
    for x, colour in ((-7.5, "#F1ECDC"), (1.1, "#F1ECDC")):
        buildings.house(x, 13, 8.6, colour, 3.9, 21 if x < 0 else 23)
    fresh = solid("#4E9BC8", 0.8)
    shapes.slab(fresh, 17.3, 0.06, 1.0, 1.1, 12.94)
    for i in range(12):
        shapes.slab(solid(("#D8372C", "#F2CE3C", "#4C8C4A", "#3E78B5")[i % 4], 0.8), 0.34, 0.01, 0.34, -6.6 + i * 1.32, 12.6, 3.0 - 0.12 * (i % 2))
    props.flagpole(flag_cloth(), -3.0, 9.0, 6.4, 2.4, -6, 6, 0.16)
    for i, (x, y, turn, pose) in enumerate(((-1.6, 7.4, 30, "wave"), (-0.7, 7.9, -20, "cheer"), (0.3, 7.2, 10, "cheer"), (2.4, 8.2, -40, "wave"), (3.2, 7.7, 200, "stand"))):
        child = props.person(x, y, turn, pose, i * 9 + 2, size=0.68)
        child.data.materials[0] = solid("#F4F4F0", 0.9)
    props.person(4.3, 8.3, -60, "stand", 77)
    props.dog(1.5, 6.4, 60)
    for x, y in ((-12, 20), (14, 22), (18, 30)):
        props.map_model("broadleaf", (x, y, 0), 8, x * 20)
    stage.camera((-0.6, -1.2, 1.55), (0.6, 10, 1.9), 29)
    return 0.0


def from_above():
    """What the satellite saw: tents, a fire and a lorry under branches."""
    stage.sky(props.DAY, 0.7)
    props.sun("#FFE9C6", 4.6, (0.6, 0.35, -1.0))
    shapes.ground(props.earth("#4F4A2C", "#6E7A3C", 0.16, 0.8), 400)
    rng = random.Random(12)
    path = solid("#A98A5C", 0.95, bump=0.3)
    for i in range(46):
        t = i / 45
        shapes.lathe(path, [(1.3, 0.02), (0.01, 0.05)], (-30 + 34 * t, -9 + 8.5 * t + 1.6 * math.sin(t * 6), 0), 12, caps=False)
    for _ in range(190):
        x, y = rng.uniform(-32, 32), rng.uniform(-19, 19)
        if math.hypot((x - 1.5) / 9.5, y / 7.5) < 1 or abs(y - (-9 + 8.5 * (x + 30) / 34)) < 2.2 and x < 4:
            continue
        props_tree = "pine" if rng.random() < 0.6 else "broadleaf"
        _tree(props_tree, x, y, rng)
    for x, y, turn in ((-3.4, 3.4, 20), (1.4, 4.6, -10), (5.8, 3.0, -50), (6.8, -1.8, -95), (-3.8, -1.4, 80)):
        props.group(lambda: props.tent("#8F8A5C"), (x, y, 0), turn, 1.0)
    props.campfire(1.5, 0.3, 300, 1.5)
    from .streets import _truck

    _truck(2.4, -4.6, 12)
    leaves = solid("#4E6B30", 0.9)
    for _ in range(34):
        x, y = 2.4 + rng.uniform(-2.8, 2.8), -4.6 + rng.uniform(-1.2, 1.2)
        shapes.lathe(leaves, [(0.01, 0), (0.55, 0.12), (0.01, 0.3)], (x, y, 2.75), 6, 20, (rng.uniform(-20, 20), 0, x * 70), (0.9, 0.42, 1))
    for i in range(9):
        angle = i * 0.7
        props.person(1.5 + math.cos(angle) * 2.1, 0.3 + math.sin(angle) * 1.9, math.degrees(angle) - 90, "stand", i + 5)
    stage.camera((1.6, -1.4, 30), (1.6, -0.4, 0), 42)
    return 0.75


_trees = {}


def _tree(name, x, y, rng):
    """A map tree; the first of its kind is loaded and the rest share its mesh."""
    import bpy

    root = _trees.get(name)
    try:
        alive = root is not None and root.name in bpy.data.objects
    except ReferenceError:
        alive = False
    if not alive:
        root = props.map_model(name, (0, 400, 0), 5.2)
        _trees[name] = root
    twin = root.copy()
    bpy.context.collection.objects.link(twin)
    twin.location = (x, y, 0)
    twin.rotation_euler.z = rng.uniform(0, 6)
    twin.scale = [side * rng.uniform(0.8, 1.25) for side in root.scale]
    for obj in root.children_recursive:
        part = obj.copy()
        bpy.context.collection.objects.link(part)
        part.parent = twin


SCENES = {"dry_river": dry_river, "salt_blockade": salt_blockade, "rural_school": rural_school, "from_above": from_above}
