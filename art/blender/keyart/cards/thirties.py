"""The thirties: shacks by the docks, rigged elections and the meat of the cold-storage plants."""

import math
import random

import bpy

from .. import desk, shapes, stage
from ..cast.clay import Clay, fabric
from ..shading import flag_cloth, solid
from . import eras, extras, props


def _shack(tone, sack):
    """A hut of tin and sackcloth, open towards -Y, standing on the origin."""
    eras.tin_wall(-0.95, 0, 0, 1.0, 2.0, tone, 0, -2)
    eras.tin_wall(1.0, 0, 0, 0.9, 1.9, "#A07050", 0, 2)
    for side in (-1, 1):
        eras.tin_wall(side * 1.45, 1.2, 0, 2.4, 1.95, tone, 90)
    shapes.slab(solid("#1A1410", 1.0), 2.8, 0.05, 1.9, 0, 2.0)
    shapes.banner_cloth(solid(sack, 0.95, bump=0.5), 1.1, 1.75, (-0.5, -0.1, 0.12), (0, 0, 6), 0.05, 4)
    roof = shapes.slab(solid("#6E6660", 0.7, 0.3, grime=0.5), 3.4, 2.9, 0.06, 0, 0.9, 2.06)
    roof.rotation_euler = (math.radians(5), math.radians(3), 0)
    for x, y in ((-1.1, 0.2), (0.4, 1.0), (1.2, 0.0)):
        shapes.box(solid("#9A948A", 0.95, bump=0.5), (0.36, 0.26, 0.16), (x, y, 2.22), (0, 0, x * 40), 0.05)
    shapes.lathe(solid("#3A3634", 0.7), [(0.08, 0), (0.08, 0.9)], (0.9, 1.4, 2.1), 12)


def unemployed_camp():
    """Men without work round a fire, in front of shacks of tin and sackcloth by the docks."""
    stage.sky(props.DUSK, 0.5, clouds=0.8, cloud_colour="#A86A70", sun_side=-30)
    shapes.ground(props.earth("#5E5040", "#7E6C50", 0.4, 0.8), 400)
    shapes.slab(solid("#4E7288", 0.08), 300, 60, 0.02, 0, 52)
    props.group(lambda: (extras.hull("#8A4E48", 44, 4, 6.5), shapes.slab(solid("#E8DCC4", 0.7), 12, 6, 4, 4, 0, 6.5), *(shapes.lathe(solid("#C8452E", 0.6), [(1.1, 0), (1.0, 6)], (px, 0, 10), 18) for px in (1.5, 6.5))), (13, 34, 0), 6)
    for x, y in ((-19, 30), (-8, 33)):
        props.group(_dock_crane, (x, y, 0), 12)
    for x, y, turn, tone, sack in ((-4.7, 8.2, 22, "#8E8A84", "#B8965E"), (-0.9, 11.0, 4, "#9A6A4A", "#A88A62"), (3.0, 10.4, -10, "#7E8A8E", "#C0A06A"), (6.6, 8.6, -26, "#A08468", "#B08E5A")):
        props.group(lambda: _shack(tone, sack), (x, y, 0), turn)
    fire = (0.1, 5.2)
    props.campfire(*fire, 620, 1.0)
    for x, y, turn, stance, seed in ((-1.55, 5.2, 78, "warm", 2), (-0.95, 6.5, 24, "warm", 7), (1.2, 6.4, -30, "warm", 5), (1.75, 5.0, -80, "warm", 1)):
        props.crate(x, y + 0.08, 0, (0.5, 0.45, 0.42), turn, "#7A5A3A")
        eras.citizen(x, y, turn, stance, seed, mood="worried", old=seed == 7)
    eras.citizen(-2.9, 4.9, 50, "crossed", 9, mood="worried", gear=("flat_cap", "scarf"))
    eras.citizen(2.95, 5.4, -50, "hold", 6, mood="calm", gear=("flat_cap", "mate"))
    eras.citizen(3.6, 8.2, -20, "mourn", 4, True, mood="worried", gear=("blanket",))
    props.dog(-2.1, 4.2, 0, 50)
    extras.fill("#D8B0B0", 260, 5)
    stage.camera((0.0, -1.2, 1.65), (0.1, 8, 1.95), 28)
    return 0.85


def _dock_crane():
    """A harbour crane of iron with its long jib."""
    iron = solid("#3E4650", 0.5, 0.5, grime=0.3)
    for px in (-1.6, 1.6):
        for py in (-1.6, 1.6):
            shapes.tube(iron, [(px, py, 0), (px * 0.6, py * 0.6, 7)], 0.16, 6)
    shapes.slab(solid("#7A5240", 0.7, grime=0.3), 3.4, 3.0, 2.6, 0, 0, 7)
    for py in (-0.6, 0.6):
        shapes.tube(iron, [(1.2, py, 8), (10, py * 0.3, 17)], 0.13, 6)
    for i in range(6):
        t = i / 6
        shapes.tube(iron, [(1.2 + 8.8 * t, -0.6 + 0.42 * t, 8 + 9 * t), (1.2 + 8.8 * (t + 0.16), 0.6 - 0.42 * t, 8 + 9 * (t + 0.16))], 0.06, 5)
    shapes.tube(iron, [(-1.4, 0, 9.6), (-0.6, 0, 13), (10, 0, 17)], 0.05, 5)
    shapes.tube(iron, [(10, 0, 17), (10, 0, 9)], 0.04, 5)


def rigged_ballot():
    """A thug leans on the ballot box while another one sends a voter home."""
    stage.sky(props.DAY, 0.7)
    extras.room(12, 8.0, 4.4, "#B8A67E", desk.wood("#4A2E1C", "#7E5232", 0.5), "#6A5C46", (-3.4, 1.7, 2.9, 0.0))
    shapes.slab(solid("#6E8A74", 0.9, grime=0.3), 12, 0.04, 1.1, 1.5, 7.94, 0)
    shapes.ground(props.earth("#A89468", "#C0AC7C"), 200, -0.12)
    shapes.banner_cloth(flag_cloth(), 2.4, 1.5, (0.4, 7.85, 2.2), (0, 0, 0), 0.02, 3)
    extras.table(0.75, 4.1, 3.0, 1.0, "#7A4A28")
    eras.ballot_box(0.55, 3.95, 0.78, 6, (0.62, 0.46, 0.52))
    desk.pile(1.85, 4.1, 0.78, 3, 6, 4)
    for i in range(5):
        shapes.box(solid("#F6F0DE", 0.9), (0.26, 0.16, 0.006), (-0.45 + 0.03 * i, 3.85 + 0.02 * i, 0.785 + i * 0.006), (0, 0, i * 11 - 20))
    at = (-0.12, 4.0)
    thug = dict(top="jacket", colour="#3A4664", lining="#C8322C", trousers="#2A2E3C", gear=("black_fedora",), mood="angry")
    eras.citizen(*at, 10, "stand", 4, **thug, height=1.05, sway=-9, head=(-6, 4, 8), hands={1: extras.reach(*at, 10, (0.42, 3.85, 1.36), 0, 1.05), -1: (-0.2, -0.1, 1.0)}, elbows={1: (0.7, 0.2, -0.8), -1: (-1, 0.5, -0.2)}, grip={1: "fist", -1: "fist"}, feet={-1: (-0.16, 0.0, 0.08), 1: (0.02, -0.24, 0.08)})
    eras.citizen(1.75, 4.95, -8, "crossed", 5, mood="worried", glasses=True, gear=("tie",), old=True)
    bully, voter = (-1.75, 4.6), (-2.75, 4.05)
    eras.citizen(*bully, -62, "halt", 2, mood="shout", colour="#7A3E34", trousers="#3A3230", gear=("brown_fedora",), height=1.04)
    eras.labourer(*voter, 62, "surrender", 7, mood="scared", colour="#C8DCEC", gear=("flat_cap",), lean=-8, head=(-14, 0, 0), hands={-1: (-0.4, -0.3, 1.36), 1: (0.4, -0.26, 1.4)})
    eras.labourer(-3.6, 7.0, 20, "mourn", 3, mood="worried", gear=("flat_cap",))
    eras.labourer(-4.1, 9.6, 14, "crossed", 5, mood="angry")
    eras.citizen(3.4, 5.3, -36, "hips", 7, mood="angry", colour="#5E4A6E", gear=("fedora",))
    extras.ceiling_lamp(0.6, 4.1, 3.0, power=330)
    extras.fill("#FFE4C4", 210)
    stage.camera((-0.4, -0.9, 1.7), (-0.35, 6, 1.6), 29)
    return 0.4


def _side_of_beef(seed):
    """Half an animal on its hook, clean and pale, hanging from z = 0 down."""
    rng = random.Random(seed)
    root = bpy.data.objects.new("beef", None)
    bpy.context.collection.objects.link(root)
    meat = Clay(root, fabric("#B8453E", 0.6, 0.3, 4.0), 0.02, 3)
    meat.path([(0, 0, -0.35), (0.03, 0, -0.8), (0, 0, -1.3), (0.04, 0, -1.75), (0.1, 0, -2.1)], [0.09, 0.25, 0.22, 0.27, 0.13]).done()
    fat = Clay(root, fabric("#F0DCC0", 0.7, 0.2, 4.0), 0.02, 2)
    fat.path([(-0.13, -0.04, -0.6), (-0.2, -0.05, -1.1), (-0.19, -0.05, -1.8)], [0.09, 0.09, 0.08])
    for i in range(6):
        z = -1.12 - i * 0.13
        fat.path([(-0.14, -0.19, z), (0.05, -0.25, z - 0.03), (0.2, -0.17, z - 0.02)], [0.022, 0.026, 0.02])
    fat.done()
    shapes.tube(solid("#C9CDD2", 0.3, 0.9), [(0, 0, 0.06), (0, 0, -0.2), (0.06, 0, -0.32), (0, 0, -0.4)], 0.022, 6)
    root.rotation_euler.z = math.radians(rng.uniform(-24, 24))


def meat_pact():
    """In the cold-storage plant, a man in a suit counts papers between hanging sides of beef."""
    stage.sky([(0.0, "#1A2838"), (1.0, "#2A3E54")], 0.6)
    extras.room(13, 19, 4.8, "#C8D8DC", solid("#7E8E94", 0.25, grime=0.25), "#8A9CA4")
    for z in (0.0, 1.4):
        shapes.slab(solid("#8AB0B4", 0.4), 12.8, 0.04, 0.12, 0, 18.95, z + 0.1)
    rail = solid("#5E6A72", 0.4, 0.7)
    for x in (-4.4, -2.6, 2.7, 4.5):
        shapes.slab(rail, 0.09, 20, 0.14, x, 9, 3.55)
        for i in range(8):
            y = 4.9 + i * 1.7 + (0.5 if abs(x) > 3 else 0)
            props.group(lambda: _side_of_beef(int(x * 10) + i), (x, y, 3.5), 0, 1.12)
    for i in range(5):
        shapes.slab(rail, 12.6, 0.12, 0.16, 0, 4 + i * 3.4, 3.7)
    extras.table(0.05, 3.15, 2.0, 0.8, "#8A5A34")
    extras.banknotes(-0.65, 3.05, 0.78, 14, 6, (0.24, 0.12, 0.032))
    desk.pile(0.72, 3.15, 0.78, 3, -8, 5)
    boss = (0.05, 3.95)
    eras.citizen(*boss, 0, "stand", 4, mood="glad", height=1.0, colour="#4A5A80", trousers="#2E3854", gear=("black_fedora", "tie"), head=(0, 12, 0), hands={-1: (-0.2, -0.42, 1.18), 1: (0.14, -0.46, 1.24)}, grip={-1: "open", 1: "fist"}, elbows={-1: (-1, 0.1, -0.7), 1: (1, 0.1, -0.7)})
    for i in range(5):
        shapes.box(solid("#F8F4E8", 0.9), (0.24, 0.008, 0.33), (-0.1 + i * 0.045, 3.44 - i * 0.012, 1.26 + i * 0.008), (-16, i * 7 - 14, 0))
    for i in range(5):
        extras.lines(solid("#5A5E68", 0.8), 0.0, 3.375, 1.35, (0.13, 0.1, 0.14, 0.08), 0.05, 0.014)
    eras.citizen(-1.35, 4.6, 30, "phone", 6, mood="calm", colour="#8A7658", gear=("brown_fedora", "folder"))
    for x, y, turn, stance, seed in ((1.5, 5.4, -20, "crossed", 3), (-1.0, 8.4, 0, "carry", 5), (1.2, 10.5, -8, "walk", 7)):
        eras.labourer(x, y, turn, stance, seed, mood="worried", colour="#F4F1E8", trousers="#E4E0D4", gear=("apron", "flat_cap"))
    for y in (5.5, 11.5):
        extras.ceiling_lamp(0, y, 3.4, "#E0F0FF", 520, "#3E5A62")
    stage.light("AREA", (0, 14, 4.4), "#BFE0F4", 420, (0, 12, 0), 5, visible=False)
    extras.fill("#FFEBD8", 230, 3.8)
    stage.camera((0.0, -1.0, 1.7), (0.0, 6, 1.75), 29)
    return 0.3


SCENES = {"era_unemployed_camp": unemployed_camp, "era_rigged_ballot": rigged_ballot, "era_meat_pact": meat_pact}
