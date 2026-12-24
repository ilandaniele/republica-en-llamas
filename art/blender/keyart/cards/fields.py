"""Open country: rivers, salt flats, schools and forests."""

import math
import random

from .. import buildings, city, shapes, stage, wheels
from ..shading import flag_cloth, solid
from . import folk, props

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
    folk.person(-1.7, 4.2, 26, "crossed", 7, mood="worried", gear=("flat_cap",))
    folk.person(-2.8, 5.0, 32, "phone", 1, mood="worried")
    folk.put(-0.8, 4.7, 16, folk.child(2, mood="worried", colour="#74ACDF"), "stand")
    folk.person(4.6, 9.5, -20, "hips", 4, mood="angry")
    stage.camera((0.0, -1.5, 1.65), (0.3, 12, 2.1), 28)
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
    for x, y, turn in ((-1.4, 15.5, 10), (-0.2, 27, 4), (0.4, 38, 0)):
        props.group(lambda: wheels.lorry("#E4E8EA", "#D8452E"), (x, y, 0), turn, 1.15)
    people = ((-3.6, 5.2, 24, "crossed", 7, ("flat_cap",)), (-2.4, 4.4, 14, "mourn", 1, ("scarf",)), (-1.2, 5.0, 8, "cheer", 3, ()), (0.2, 4.2, 0, "crossed", 4, ("beanie",)), (1.5, 4.9, -10, "hips", 5, ("scarf",)), (2.7, 4.3, -18, "wave", 9, ()), (3.9, 5.3, -26, "crossed", 15, ("flat_cap",)))
    for i, (x, y, turn, pose, seed, gear) in enumerate(people):
        folk.person(x, y, turn, pose, seed, mood=("angry", "calm", "shout")[i % 3], gear=gear, skin=("#A86C48", "#B07A54", "#9C6242")[i % 3])
    stage.camera((0.0, -1.6, 1.65), (0.1, 12, 2.5), 28)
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
    pupils = ((-2.5, 4.1, 28, "wave"), (-1.6, 4.9, 16, "cheer"), (-0.8, 3.9, 14, "clap"), (0.1, 4.8, 0, "cheer"), (1.6, 4.2, -14, "wave"), (-3.4, 5.2, 24, "stand"), (3.6, 5.6, -26, "cheer"))
    for i, (x, y, turn, pose) in enumerate(pupils):
        folk.put(x, y, turn, folk.child(i, top="coat", colour="#F6F6F2", mood="glad", gear=("backpack",) if i % 3 == 0 else ()), pose)
    folk.person(2.75, 4.7, -26, "wave", 1, mood="glad", top="coat", colour="#F6F6F2")
    props.dog(0.75, 3.1, 0, -16)
    for x, y in ((-12, 24), (13, 24), (18, 30)):
        city.tree(x, y, 8, int(x) + 20)
    stage.camera((0.1, -1.2, 1.4), (0.2, 10, 2.0), 28)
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
    props.group(wheels.lorry, (2.4, -4.6, 0), 102)
    leaves = solid("#4E6B30", 0.9)
    for _ in range(34):
        x, y = 2.4 + rng.uniform(-2.8, 2.8), -4.6 + rng.uniform(-1.2, 1.2)
        shapes.lathe(leaves, [(0.01, 0), (0.55, 0.12), (0.01, 0.3)], (x, y, 2.75), 6, 20, (rng.uniform(-20, 20), 0, x * 70), (0.9, 0.42, 1))
    for i in range(9):
        angle = i * 0.7
        folk.person(1.5 + math.cos(angle) * 2.1, 0.3 + math.sin(angle) * 1.9, math.degrees(angle) - 90, "stand", i + 5)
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
