"""The covers of the years when an old president starts to rule."""

import math

from .. import people, shapes, stage, street
from ..shading import flag_cloth, solid, wet_paving
from . import eras, extras, folk, props


def yrigoyen_1930():
    """The cadets ride down the avenue towards the pink house while people in hats look on."""
    stage.sky(props.GOLDEN, 0.8, clouds=0.6, cloud_colour="#FFE2C4", sun_side=-40)
    props.sun("#FFD9A6", 3.8, (0.7, 0.7, -0.6))
    shapes.ground(wet_paving("#8E847A", 0.3, 0.42), 300)
    eras.pink_house(0, 74)
    eras.avenue(12.5, (13, 24, 35, 46))
    for side in (-1, 1):
        shapes.slab(solid("#A89E90", 0.8, grime=0.3, bump=0.3), 6.5, 70, 0.14, side * 9.2, 36, 0, bevel=0.03)
        for y in (14, 24, 34):
            street.lamp_post(side * 6.6, y, 4.4, 1, strength=1.5)
            shapes.banner_cloth(flag_cloth(), 2.6, 1.6, (side * 12.2, y + 3, 8.6), (0, 0, 90 + side * 90), 0.08, int(y), 0.25)
    coats = ("#7A4A2A", "#5A3420", "#8E6A48", "#4A3026", "#9A5E34")
    for rank in range(6):
        for file in (-1, 0, 1):
            eras.rider(1.5 + file * 1.75 - rank * 0.5, 7.0 + rank * 3.7 + abs(file) * 0.3, 190, 3 + rank * 3 + file, coats[(rank * 2 + file) % 5])
    eras.rider(-2.5, 7.6, 146, 5, "#D8CDBC", lance=False, sabre=True)
    for i, (x, y, turn, stance, woman) in enumerate(((-4.0, 5.0, 74, "point", False), (-4.9, 6.2, 66, "hold", True), (-5.4, 7.6, 60, "stand", False), (-5.9, 9.4, 60, "crossed", False), (-6.2, 11.2, 60, "rest", True), (4.7, 5.6, -60, "crossed", False), (5.6, 6.9, -58, "gaze", False), (5.9, 8.6, -60, "hold", True), (6.3, 10.6, -60, "stand", False))):
        eras.citizen(x, y, turn, stance, i + 1, woman, mood=("worried", "scared", "calm")[i % 3])
    folk.put(-3.2, 4.2, 104, folk.child(0, top="shirt", colour="#F2ECDC", trousers="#5A5248", gear=("flat_cap",), mood="scared"), "stand")
    extras.fill("#FFE0C0", 300, 5)
    stage.camera((-0.4, -1.9, 1.9), (-0.1, 9, 2.75), 27)
    return 0.2


def _fountain(x, y, radius=1.9):
    """A round basin that is low enough to sit on."""
    stone = solid("#D5CCBA", 0.8, grime=0.35, bump=0.3)
    shapes.lathe(stone, [(radius + 0.1, 0), (radius + 0.12, 0.4), (radius + 0.24, 0.46), (radius + 0.24, 0.56), (radius - 0.1, 0.56), (radius - 0.12, 0.2)], (x, y, 0), 44, 35, caps=False)
    shapes.lathe(solid("#5FA3B8", 0.06), [(0.01, 0.4), (radius, 0.4)], (x, y, 0), 44, caps=False)
    shapes.lathe(stone, [(0.34, 0.2), (0.2, 0.6), (0.16, 1.1), (0.62, 1.3), (0.66, 1.4), (0.12, 1.36), (0.1, 1.7), (0.02, 1.85)], (x, y, 0), 28, 40)


def peron_1946():
    """Workers in shirtsleeves fill the square at dusk; some cool their feet in the fountain."""
    stage.sky(props.DUSK, 0.6, clouds=0.7, cloud_colour="#D8806A", sun_side=-24)
    shapes.ground(wet_paving("#8A8078", 0.9, 0.42), 300)
    eras.pink_house(0, 62, lit=True)
    for x, y, height, seed in ((-15, 30, 10, 1), (16, 32, 10.5, 2), (-26, 46, 10, 3), (27, 46, 10, 4)):
        street.palm(x, y, height, seed)
    eras.crowd(people.scattered(1300, (-34, 34), (10.5, 52), 5, 0.62), 5, 180, ("stand", "cheer", "wave", "stand"), eras.SHIRTS + ("#A8B8C8", "#C8A888"))
    eras.flags(16, (-20, 20), (12, 34), 8)
    for x, y in ((-6.4, 12.0), (-2.4, 14.5), (3.2, 12.6), (7.2, 13.5), (0.6, 19), (-9.5, 18), (10.5, 20)):
        eras.torch(x, y, 2.75, 130)
    centre = (0.0, 6.2)
    _fountain(*centre)
    for i, degrees in enumerate((168, 132, 104, 62, 14)):
        a = math.radians(degrees)
        x, y = centre[0] + math.cos(a) * 2.02, centre[1] + math.sin(a) * 2.02
        eras.labourer(x, y, math.degrees(math.atan2(-math.cos(a), math.sin(a))), "seat", i + 3, 0.12, mood="glad", shoes="#D79B72")
    eras.labourer(-0.75, 6.0, 14, "wave", 9, 0.3, mood="glad", shoes="#D79B72")
    for x, y, turn, stance, seed in ((-3.5, 4.6, 44, "cheer", 1), (-4.6, 5.8, 38, eras.FIST_UP, 2), (3.4, 4.5, -40, eras.FIST_UP, 5), (4.6, 5.7, -40, "cheer", 4), (-5.6, 7.4, 30, "clap", 6), (5.8, 7.3, -34, "wave", 7)):
        eras.labourer(x, y, turn, stance, seed, mood="glad")
    people.carried_flag(flag_cloth(), -3.4, 6.2, 4, 3.0, 1.7)
    people.carried_flag(flag_cloth(), 4.1, 6.3, 7, 3.2, 2.0)
    stage.light("AREA", (-4, -2, 6), "#FFC890", 520, (0, 6, 1), 4, visible=False)
    extras.fill("#FFD0A0", 240, 5)
    stage.camera((0.0, -1.6, 2.15), (0.0, 9, 2.6), 27)
    return 0.45


def _car_factory():
    """A long shed with a saw-tooth roof, tall windows and two chimneys, facing -Y; its left corner is on the origin."""
    wall, glass, roof = solid("#E4D8C0", 0.9, grime=0.25), solid("#5E90A8", 0.15, coat=0.4), solid("#B8573A", 0.8, grime=0.3)
    for i in range(6):
        x = i * 6
        shapes.slab(wall, 5.96, 22, 6, x + 3, 11)
        verts = [(x, py, z) for py in (0, 22) for z in (6, 9)] + [(x + 6, 0, 6), (x + 6, 22, 6)]
        shapes.place(shapes.mesh_from(verts, [(0, 4, 1), (2, 3, 5), (1, 4, 5, 3)]), roof)
        shapes.place(shapes.mesh_from([(x - 0.01, 1, 6.2), (x - 0.01, 21, 6.2), (x - 0.01, 21, 8.7), (x - 0.01, 1, 8.7)], [(0, 1, 2, 3)]), glass)
        for k in range(2):
            shapes.slab(glass, 2.2, 0.1, 3.0, x + 1.6 + k * 2.8, -0.04, 1.8)
            for bar in range(3):
                shapes.slab(wall, 2.2, 0.12, 0.08, x + 1.6 + k * 2.8, -0.06, 2.5 + bar * 0.75)
    for x in (26, 31):
        shapes.lathe(solid("#A8553C", 0.9, grime=0.3), [(1.0, 0), (0.7, 17), (0.85, 17.1), (0.85, 17.8)], (x, 14, 0), 20)
        eras.puffs(x, 14, 18.4, 16, 7, 1.0, 1.5, "#E4E0D8", 7, x)


def _blueprint(width=1.05, height=0.7):
    blue, line = solid("#2E62A8", 0.8), solid("#EAF2F8", 0.8)
    shapes.slab(blue, width, 0.012, height)
    strokes = (((-0.36, 0.1), (-0.24, 0.56)), ((-0.12, 0.1), (-0.24, 0.56)), ((-0.33, 0.22), (-0.15, 0.22)), ((-0.3, 0.36), (-0.18, 0.36)), ((-0.42, 0.1), (-0.04, 0.1)), ((0.06, 0.2), (0.44, 0.2)), ((0.06, 0.2), (0.06, 0.33)), ((0.06, 0.33), (0.16, 0.35)), ((0.16, 0.35), (0.22, 0.46)), ((0.22, 0.46), (0.34, 0.46)), ((0.34, 0.46), (0.44, 0.33)), ((0.44, 0.33), (0.44, 0.2)))
    for start, end in strokes:
        shapes.tube(line, [(start[0], -0.012, start[1]), (end[0], -0.012, end[1])], 0.009, 5).pass_index = 1
    for x in (0.14, 0.36):
        shapes.lathe(line, [(0.03, 0), (0.05, 0), (0.05, 0.01), (0.03, 0.01)], (x, -0.01, 0.18), 16, rotation=(90, 0, 0), caps=False).pass_index = 1


def frondizi_1958():
    """Derricks and a brand new car factory in the steppe, and the engineer who drew them."""
    stage.sky(props.DAY, 0.8, clouds=0.7, cloud_colour="#FFFFFF", sun_side=40)
    props.sun("#FFE4BC", 4.2, (0.7, 0.8, -0.65))
    shapes.ground(props.earth("#A08450", "#C8AC72", 0.25, 0.8), 600)
    props.hills(230, 20, "#8E7C78", 6)
    for x, y, height in ((-9.0, 19, 15), (-18, 34, 16), (-7.5, 48, 17), (-27, 56, 17)):
        props.group(lambda: eras.derrick(height), (x, y, 0), 14)
    props.map_model("oil_pump", (-4.6, 12.5, 0), 4.4, 60)
    props.group(_car_factory, (5.0, 30, 0), -8)
    shapes.slab(solid("#8A8078", 0.9, grime=0.3), 26, 7, 0.04, 14.4, 13.4)
    for i, tone in enumerate(("#4EA0B8", "#E8DCC0", "#C8452E", "#7AA86A", "#E0A93A")):
        props.group(lambda: eras.old_car(tone, 1958), (3.7 + i * 2.7, 11.6 + i * 0.7, 0.04), -24)
    at = (0.0, 4.1)
    props.group(_blueprint, (0, 3.6, 0.72), 0)
    engineer = dict(top="shirt", colour="#F4F1E8", lining="#C8452E", trousers="#6A5840", hair="short", glasses=True, beard=False, old=False, gear=("hard_hat", "tie"))
    folk.person(*at, 0, "stand", 3, mood="glad", height=1.0, **engineer, hands={side: extras.reach(*at, 0, (side * 0.5, 3.66, 1.33)) for side in (-1, 1)}, grip={-1: "fist", 1: "fist"}, elbows={-1: (-1, 0.2, -0.8), 1: (1, 0.2, -0.8)})
    folk.officer(-1.65, 4.6, 24, "worker", False, 5, "point", mood="glad", gear=("hard_hat",), hands={-1: (-0.5, -0.3, 1.62), 1: (0.2, -0.14, 1.0)})
    eras.citizen(1.7, 4.8, -24, "crossed", 7, mood="calm")
    folk.officer(-3.4, 7.6, 30, "worker", False, 8, "carry", mood="calm", gear=("hard_hat", "box"))
    extras.fill("#FFE8CC", 240)
    stage.camera((0.0, -1.5, 1.7), (0.0, 9, 2.7), 27)
    return 0.1


def _control_tower():
    white, glass = solid("#EDE6D6", 0.7, grime=0.2), solid("#2A4A5E", 0.1, coat=0.5)
    shapes.lathe(white, [(2.2, 0), (1.7, 14), (3.0, 15.2), (3.0, 15.8)], sides=24)
    shapes.lathe(glass, [(3.0, 15.8), (3.6, 18.2)], sides=16, caps=False)
    shapes.lathe(white, [(3.9, 18.2), (3.9, 18.7), (0.2, 19.4), (0.1, 24)], sides=24)
    shapes.slab(white, 40, 10, 6, 21, 4)
    for i in range(12):
        shapes.slab(glass, 2.4, 0.1, 2.6, 4 + i * 3.1, -1.05, 2.2)


def peron_1973():
    """Drums and flags beside the runway, and a jet that comes in to land."""
    stage.sky(props.GOLDEN, 0.8, clouds=0.7, cloud_colour="#FFDDB8", sun_side=26)
    props.sun("#FFD09A", 3.4, (-0.5, 0.7, -0.5))
    shapes.ground(props.earth("#7E7A44", "#9C9254", 0.2, 0.8), 700)
    shapes.slab(solid("#6E6A68", 0.85, grime=0.3), 400, 15, 0.05, 0, 40)
    for i in range(24):
        shapes.slab(solid("#F4F1E8", 0.7), 4, 0.5, 0.02, -110 + i * 9, 40, 0.05)
    props.group(_control_tower, (-30, 78, 0), 0)
    plane = props.group(lambda: extras.jet("#F4F4F0", "#6AAEDC", 11, 1.5), (5.0, 40, 12.5), 38, 1.75)
    plane.rotation_euler.y = math.radians(7)
    eras.crowd(people.scattered(620, (-30, 30), (10, 27), 6, 0.72), 6, 180, ("cheer", "wave", "stand", "cheer"), eras.WARM + ("#F4F1E8",))
    eras.flags(20, (-18, 18), (10.5, 24), 12)
    for x, y, wide, turn in ((-8.0, 13.5, 6, 6), (8.5, 15, 6, -6)):
        eras.sheet_banner(x, y, wide, 1.3, 2.3, turn)
    for x, y, turn, seed in ((-2.0, 4.7, 24, 2), (0.15, 4.3, 0, 4), (2.2, 4.9, -22, 6)):
        eras.militant(x, y, turn, eras.DRUMMING, seed, mood="shout" if seed == 4 else "glad", gear=("bombo",))
    for x, y, turn, stance, seed in ((-3.5, 5.3, 34, "cheer", 3), (3.7, 5.4, -36, eras.FIST_UP, 5), (-1.0, 6.3, 10, "wave", 7), (1.15, 6.4, -8, "cheer", 1), (-4.8, 6.6, 30, "clap", 9), (4.9, 6.6, -30, "wave", 8)):
        eras.militant(x, y, turn, stance, seed, mood="glad")
    people.carried_flag(flag_cloth(), -2.9, 6.0, 5, 3.4, 2.3)
    people.carried_flag(flag_cloth(), 3.0, 6.2, 9, 3.3, 2.1)
    extras.fill("#FFE0B8", 320, 4.5)
    stage.camera((0.0, -1.7, 1.75), (0.0, 9, 3.05), 27)
    return 0.2


SCENES = {"scenario_yrigoyen_1930": yrigoyen_1930, "scenario_peron_1946": peron_1946, "scenario_frondizi_1958": frondizi_1958, "scenario_peron_1973": peron_1973}
