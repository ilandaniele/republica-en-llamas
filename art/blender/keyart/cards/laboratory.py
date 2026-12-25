"""The programme: laboratories with no sign, inspectors, uranium towns and the people who say no."""

import math
import random

from .. import city, desk, shapes, stage, wheels
from ..shading import flag_cloth, glow, solid, wet_paving
from . import folk, props
from .streets import houses, pavement
from .danger import PALE_ROW

SCIENTIST = dict(top="coat", colour="#F2F2EC", lining="#8FB4D8", beard=False)


def scientist(x, y, turn, pose, seed, **change):
    return folk.person(x, y, turn, pose, seed, **{**SCIENTIST, **change})


def _corridor(wall="#B9C4C0", floor="#7E8A86", depth=20.0, lit="#EAF6FF", power=5.0):
    """A long laboratory room, clean and without windows."""
    shapes.slab(solid(floor, 0.3, grime=0.2), 11, depth + 6, 0.1, 0, depth / 2 - 2, -0.1)
    face = solid(wall, 0.6, grime=0.15)
    shapes.slab(face, 11, 0.3, 4.6, 0, depth)
    shapes.slab(solid("#5C6664", 0.9), 11, depth + 6, 0.2, 0, depth / 2 - 2, 4.6)
    for side in (-1, 1):
        shapes.slab(face, 0.3, depth + 6, 4.6, side * 5.2, depth / 2 - 2)
        shapes.slab(solid("#E0A92E", 0.6), 0.34, depth + 6, 0.16, side * 5.18, depth / 2 - 2, 1.3)
        for k, z in enumerate((3.5, 3.85, 4.15)):
            shapes.tube(solid(("#8E979A", "#B8443A", "#3E7A9C")[k], 0.4, 0.4), [(side * 4.85, -4, z), (side * 4.85, depth, z)], 0.1, 12)
    for i in range(int(depth // 4)):
        shapes.slab(glow(lit, power), 2.6, 0.35, 0.06, 0, 2.5 + i * 4, 4.5)
        stage.light("AREA", (0, 2.5 + i * 4, 4.35), lit, 34 * power, (0, 2.5 + i * 4, 0), 2.2, visible=False)


def _case(x, y, turn, colour="#A9B0B4"):
    def build():
        shapes.slab(solid(colour, 0.35, 0.6), 0.52, 0.17, 0.38, bevel=0.03)
        shapes.tube(solid("#202428", 0.6), [(-0.1, 0, 0.38), (-0.1, 0, 0.45), (0.1, 0, 0.45), (0.1, 0, 0.38)], 0.015, 6)

    props.group(build, (x, y, 0), turn)


def inspectors():
    """Six people with grey cases at a door that has no name."""
    stage.sky(props.DAY, 0.75, clouds=0.8, cloud_colour="#E8ECEE", sun_side=-20)
    props.sun("#FFE9CC", 3.0, (-0.5, 0.8, -0.6))
    shapes.ground(solid("#8C8A84", 0.85, grime=0.3, bump=0.2), 300)
    wall = solid("#C4C8C2", 0.85, grime=0.35, bump=0.2)
    shapes.slab(wall, 34, 0.6, 7.5, 0, 12)
    for i in range(12):
        shapes.slab(solid("#A4AAA6", 0.85, grime=0.3), 0.14, 0.66, 7.5, -16 + i * 2.9, 11.98)
    door = solid("#4E6A72", 0.45, 0.4, grime=0.25)
    shapes.slab(solid("#3A4448", 0.6), 5.2, 0.3, 4.6, 0, 11.6)
    for side in (-1, 1):
        shapes.slab(door, 2.35, 0.14, 4.2, side * 1.22, 11.4, bevel=0.03)
        shapes.slab(solid("#E0A92E", 0.6), 2.35, 0.02, 0.3, side * 1.22, 11.3, 1.2)
    shapes.lathe(glow("#FF4A34", 8), [(0.14, 0), (0.12, 0.2), (0.001, 0.26)], (0, 11.4, 4.7), 16).pass_index = 1
    for x in (-3.6, 3.6):
        shapes.box(solid("#E8E8E4", 0.4), (0.18, 0.5, 0.18), (x, 11.3, 5.2), (0, 0, 20 if x < 0 else -20))
    colours = ("#3A4458", "#5A5248", "#44545A", "#3E3A4C", "#58504A", "#364A50")
    team = ((-2.9, 5.6, 150, "stand"), (-1.9, 4.6, 164, "rest"), (-0.8, 5.4, 172, "hold"), (0.5, 4.7, 186, "stand"), (1.6, 5.6, 196, "point"), (2.8, 4.9, 206, "rest"))
    for i, (x, y, turn, pose) in enumerate(team):
        folk.put(x, y, turn - (70 if i % 2 else -60) * (i in (1, 4)), folk.neighbour(i + 12, **{**folk.SUIT, "colour": colours[i], "gear": ("folder",) if pose == "hold" else ()}, mood="calm", old=i == 2), pose)
        _case(x + 0.42, y - 0.12, i * 23)
    scientist(-0.9, 9.4, 14, "surrender", 5, mood="scared", hands={-1: (-0.45, -0.4, 1.2), 1: (0.45, -0.4, 1.2)})
    folk.officer(0.9, 9.6, -10, "army", True, 6, mood="angry")
    for x, y, turn in ((-7.2, 7.6, 64), (7.4, 8.0, -58)):
        props.group(lambda: wheels.sedan("#F0F2F2"), (x, y, 0), turn)
    stage.camera((0.0, -1.0, 1.75), (0.1, 9, 2.4), 28)
    return 0.05


def red_valve():
    """A red light, a hiss, and two technicians that will not go back in."""
    stage.sky([(0.0, "#080606"), (1.0, "#140C0C")], 0.3)
    _corridor("#A8A49C", "#6A6A66", 18, "#FF8A70", 0.8)
    steel, hot = solid("#8E979A", 0.35, 0.7, grime=0.25), solid("#C83A2C", 0.4, 0.2)
    for x in (-1.9, 0.9, 3.1):
        shapes.lathe(steel, [(0.001, 0), (0.95, 0), (0.95, 2.6), (0.7, 3.1), (0.001, 3.25)], (x, 11.6, 0), 32)
        for z in (0.7, 1.9):
            shapes.lathe(solid("#5A6266", 0.5, 0.6), [(0.96, 0), (1.02, 0.02), (1.02, 0.12), (0.96, 0.14)], (x, 11.6, z), 32)
    shapes.tube(steel, [(-1.9, 10.6, 1.5), (-1.9, 9.4, 1.5), (0.5, 9.4, 1.5), (0.5, 9.4, 3.9)], 0.17, 16)
    shapes.lathe(hot, [(0.34, 0), (0.42, 0.04), (0.42, 0.1), (0.34, 0.14)], (-0.7, 9.1, 1.5), 28, rotation=(90, 0, 0), caps=False)
    for turn in (0, 60, 120):
        a = math.radians(turn)
        shapes.tube(hot, [(-0.7 - math.cos(a) * 0.38, 9.0, 1.5 - math.sin(a) * 0.38), (-0.7 + math.cos(a) * 0.38, 9.0, 1.5 + math.sin(a) * 0.38)], 0.03, 8)
    rng = random.Random(2)
    for _ in range(46):
        t = rng.random()
        size = 0.1 + t * 0.42
        spot = (-0.2 + t * 1.5 + rng.gauss(0, 0.12 + t * 0.2), 8.9, 1.6 + t * 1.5 + rng.gauss(0, 0.1 + t * 0.2))
        shapes.lathe(solid("#E8DCD4", 0.95), [(0.001, -size), (size * 0.8, -size * 0.5), (size, 0), (size * 0.8, size * 0.5), (0.001, size)], spot, 12, 180).pass_index = 1
    for x in (-3.6, 3.6):
        shapes.lathe(glow("#FF3020", 12), [(0.2, 0), (0.18, 0.26), (0.001, 0.36)], (x, 10.4, 3.2), 18, 60).pass_index = 1
        props.lamp((x * 0.9, 9.2, 3.2), "#FF3A28", 520, 0.4)
    suit = dict(top="hoodie", colour="#E8C23A", lining="#2A2D33", trousers="#E8C23A", shoes="#2A2D33", gear=("hood", "mask", "gloves"), beard=False, hair="none")
    folk.person(-1.7, 3.7, 26, "walk", 4, mood="scared", **suit)
    folk.person(0.1, 4.5, 6, "halt", 6, mood="scared", **suit)
    scientist(1.9, 3.8, -30, "surrender", 1, mood="scared", hands={-1: (-0.13, -0.1, 1.83), 1: (0.14, -0.1, 1.83)})
    scientist(3.0, 5.4, -34, "phone", 7, mood="worried", glasses=True)
    stage.light("AREA", (0, -1.2, 3.6), "#FFD8C0", 260, (0, 4, 1.2), 2.4, visible=False)
    stage.camera((0.0, -1.3, 1.65), (0.1, 8, 1.95), 28)
    return 0.7


def copied_plans():
    """Plans on a table, a very small camera and one torch."""
    stage.sky([(0.0, "#04060A"), (1.0, "#0A1020")], 0.4)
    shapes.box(desk.wood("#241610", "#5A3A26"), (2.6, 1.6, 0.06), (0, 0.1, -0.03), bevel=0.01)
    blue, line = solid("#1F4E8E", 0.85), solid("#DCEBFA", 0.8)

    def plan():
        shapes.slab(blue, 0.62, 0.42, 0.002)
        for side in (-1, 1):
            shapes.lathe(blue, [(0.001, 0), (0.016, 0), (0.016, 0.42), (0.001, 0.42)], (side * 0.31, 0.21, 0.014), 16, rotation=(90, 0, 0))
        for radius in (0.15, 0.115, 0.07, 0.025):
            ring = [(-0.08 + math.cos(a) * radius, math.sin(a) * radius, 0.0032) for a in (i * math.tau / 48 for i in range(49))]
            shapes.tube(line, ring, 0.0012, 5)
        for k in range(4):
            a = k * math.pi / 4
            shapes.tube(line, [(-0.08 - math.cos(a) * 0.17, -math.sin(a) * 0.17, 0.0032), (-0.08 + math.cos(a) * 0.17, math.sin(a) * 0.17, 0.0032)], 0.0008, 4)
        for k in range(7):
            shapes.slab(line, 0.05 + (k * 7 % 5) * 0.018, 0.005, 0.001, 0.19, 0.13 - k * 0.032, 0.0025)
        for y in (-0.19, 0.19):
            shapes.slab(line, 0.56, 0.0025, 0.001, 0, y, 0.0025)

    props.group(plan, (0.0, 0.02, 0.002), -8)
    props.group(plan, (0.46, 0.34, 0.0), 24)
    desk.paper(-0.52, 0.24, 0.001, 18, 7)
    body = solid("#1A1C20", 0.35, 0.3)

    def camera():
        shapes.box(body, (0.085, 0.032, 0.05), (0, 0, 0.026), bevel=0.006)
        shapes.lathe(solid("#C9CDD2", 0.25, 0.9), [(0.02, 0), (0.021, 0.02), (0.015, 0.022), (0.014, 0.004)], (0.008, -0.016, 0.028), 24, rotation=(90, 0, 0), caps=False)
        shapes.lathe(solid("#23406A", 0.05, coat=1.0), [(0.001, 0), (0.014, 0), (0.001, 0.005)], (0.008, -0.02, 0.028), 20, rotation=(90, 0, 0))
        shapes.box(solid("#C83A2C", 0.4), (0.014, 0.014, 0.006), (-0.028, 0, 0.054), bevel=0.002)

    props.group(camera, (0.25, -0.13, 0.004), 24)

    def torch():
        shapes.lathe(solid("#30363C", 0.35, 0.6), [(0.001, 0), (0.017, 0), (0.017, 0.12), (0.027, 0.15), (0.027, 0.18), (0.022, 0.18)], (0, 0, 0.028), 24, rotation=(90, 0, 0))
        shapes.lathe(glow("#FFF2C8", 16), [(0.001, 0), (0.022, 0), (0.001, 0.003)], (0, -0.179, 0.028), 20, rotation=(90, 0, 0)).pass_index = 1

    props.group(torch, (-0.36, 0.16, 0), 62)
    stage.light("SPOT", (-0.2, 0.08, 0.06), "#FFEFC0", 5, (0.2, -0.06, 0.0), 0.01, 70, 0.6, visible=False)
    desk.pen(0.1, -0.21, 0.001, 12)
    desk.mate(-0.42, -0.14, 0, 60)
    stage.light("AREA", (-0.9, 0.7, 0.9), "#FFD9A0", 16, (0, 0, 0), 0.4, visible=False)
    stage.light("AREA", (1.4, 0.6, 1.1), "#5E86E0", 13, (0, 0, 0), 0.8, visible=False)
    stage.camera((0.03, -0.66, 0.5), (0.02, 0.04, 0.0), 37, 0.8, 7)
    return 0.55


def the_sphere():
    """Something the size of a fridge, and nobody speaks loudly near it."""
    stage.sky([(0.0, "#06080C"), (1.0, "#101822")], 0.3)
    _corridor("#8E9A9C", "#5A6468", 18, "#CFE6FF", 1.7)
    steel, brass = solid("#D8DDE0", 0.12, 0.95), solid("#C9A24A", 0.3, 0.9)
    shapes.lathe(solid("#2C3438", 0.5, 0.4), [(0.001, 0), (1.7, 0), (1.7, 0.28), (1.2, 0.4), (0.001, 0.4)], (0, 7.6, 0), 48)
    shapes.lathe(solid("#E0A92E", 0.5), [(1.71, 0.08), (1.73, 0.1), (1.73, 0.18), (1.71, 0.2)], (0, 7.6, 0), 48, caps=False)
    for i in range(4):
        a = math.radians(45 + i * 90)
        shapes.tube(solid("#4A5458", 0.4, 0.6), [(math.cos(a) * 1.25, 7.6 + math.sin(a) * 1.25, 0.3), (math.cos(a) * 0.72, 7.6 + math.sin(a) * 0.72, 1.08)], 0.08, 12)
    ball = [(0.98 * math.sin(math.pi * i / 28) + 0.001, -0.98 * math.cos(math.pi * i / 28)) for i in range(29)]
    shapes.lathe(steel, ball, (0, 7.6, 1.68), 56, 60)
    for turn in (0, 60, 120):
        ring = [(math.cos(t) * 0.995 * math.cos(math.radians(turn)), 7.6 + math.cos(t) * 0.995 * math.sin(math.radians(turn)), 1.68 + math.sin(t) * 0.995) for t in (i * math.tau / 60 for i in range(61))]
        shapes.tube(brass, ring, 0.028, 8)
    shapes.tube(brass, [(math.cos(t) * 0.995, 7.6 + math.sin(t) * 0.995, 1.68) for t in (i * math.tau / 60 for i in range(61))], 0.03, 8)
    for i in range(4):
        shapes.tube(solid(("#B8443A", "#2A2E34", "#3E6EA8", "#2A2E34")[i], 0.6), [(-0.6 + i * 0.4, 7.6, 2.5), (-1.4 + i * 0.9, 9.4, 3.6), (-2.4 + i * 1.6, 12.4, 4.2)], 0.05, 8)
    for x in (-1, 1):
        stage.light("SPOT", (x * 3.2, 4.6, 4.3), "#FFF4DC", 900, (0, 7.6, 1.6), 0.25, 42, 0.5, visible=False)
    for i in range(3):
        for side in (-1, 1):
            shapes.slab(solid("#3C484C", 0.5, 0.3), 0.8, 1.5, 1.9, side * 4.4, 6 + i * 3, bevel=0.03)
            for k in range(6):
                shapes.slab(glow(("#5AE08A", "#F0A83C")[k % 2], 4), 0.02, 0.09, 0.07, side * 3.98, 5.6 + i * 3 + (k % 3) * 0.3, 1.1 + (k // 3) * 0.3)
    scientist(-1.95, 4.5, 154, "crossed", 5, mood="calm")
    scientist(-3.0, 5.6, 128, "hold", 1, mood="worried", gear=("folder",))
    scientist(2.05, 4.3, 204, "mourn", 7, mood="worried", hair_colour="#E2DED6", old=True)
    folk.put(3.05, 5.4, 222, folk.neighbour(32, **folk.SUIT, mood="calm", beard=False), "rest")
    scientist(0.3, 10.6, 0, "stand", 9, mood="worried", glasses=True)
    stage.camera((0.0, -0.8, 1.7), (0.0, 8, 1.95), 29)
    return 0.6


def nine_chairs():
    """The nine that already have it, and an empty chair."""
    stage.sky([(0.0, "#0C1018"), (1.0, "#22304A")], 0.6)
    shapes.slab(solid("#7A2E30", 0.9, grime=0.15), 18, 24, 0.1, 0, 8, -0.1)
    panel = desk.wood("#3A2216", "#7E5232", 0.4)
    shapes.slab(panel, 18, 0.3, 6.5, 0, 14)
    for i in range(9):
        shapes.slab(solid("#4A2E1C", 0.5), 0.12, 0.36, 6.5, -8 + i * 2, 13.95)
    for side in (-1, 1):
        shapes.slab(panel, 0.3, 24, 6.5, side * 8.4, 8)
    flags = (("#B8443A", "#F0EDE2", "#3E6EA8"), ("#F0EDE2", "#3E6EA8", "#B8443A"), ("#4E8A5E", "#F0EDE2", "#D9A02E"), ("#2A3A6E", "#D9A02E", "#2A3A6E"), ("#D9A02E", "#B8443A", "#D9A02E"), ("#74ACDF", "#F4F1E8", "#74ACDF"))
    for i, stripes in enumerate(flags):
        props.flagpole(flag_cloth(stripes), -5.2 + i * 2.05, 13.2, 4.4, 1.5, 78, i + 2, 0.7)
    wood = desk.wood("#4A2A18", "#A06A3E", 0.22, 1.0, 0.6)
    shapes.lathe(wood, [(0.001, 0.72), (3.5, 0.72), (3.55, 0.78), (3.5, 0.84), (0.001, 0.84)], (0, 8.2, 0), 80, scale=(1.25, 0.82, 1))
    shapes.lathe(solid("#3A2216", 0.5), [(0.001, 0), (1.6, 0), (1.3, 0.72), (0.001, 0.72)], (0, 8.2, 0), 48, scale=(1.25, 0.82, 1))
    suits = ("#2E3448", "#4A3A34", "#3A4A44", "#5A2E3E", "#33405A", "#3E3A4C", "#2E3A34", "#54483E", "#2A3040")
    for i in range(10):
        a = math.radians(-90 + i * 36)
        x, y = math.cos(a) * 4.75, 8.2 + math.sin(a) * 3.2
        turn = math.degrees(math.atan2(y - 8.2, x)) - 90 if i else 0
        leather = solid("#C83A2C" if i == 0 else "#2A2220", 0.4, coat=0.3)
        props.group(_armchair(leather), (x, y, 0), turn)
        if i:
            look = folk.neighbour(40 + i, **{**folk.SUIT, "colour": suits[i - 1]}, mood=("calm", "angry", "worried")[i % 3], beard=i in (3, 7), gear=("tie",) if i % 3 else ())
            folk.put(x, y, turn, look, "seat")
    desk_things = [(math.cos(math.radians(-90 + i * 36)) * 3.4, 8.2 + math.sin(math.radians(-90 + i * 36)) * 2.2) for i in range(10)]
    for i, (x, y) in enumerate(desk_things):
        shapes.slab(solid("#F4F0E4", 0.8), 0.42, 0.3, 0.012, x, y, 0.845)
        shapes.lathe(solid("#CFE4EE", 0.1), [(0.05, 0), (0.055, 0.14), (0.05, 0.14)], (x + 0.4, y, 0.845), 14)
    shapes.lathe(glow("#FFE9C4", 4), [(0.001, 0), (2.6, 0), (2.6, 0.12), (0.001, 0.12)], (0, 8.2, 5.4), 60, scale=(1.25, 0.82, 1))
    stage.light("AREA", (0, 8.2, 5.2), "#FFE6C0", 900, (0, 8.2, 0), 4, visible=False)
    stage.light("AREA", (0, -1, 4.6), "#D8E2FF", 300, (0, 6, 1), 3, visible=False)
    stage.camera((0.0, -1.0, 2.75), (0.0, 8.4, 1.05), 28)
    return 0.4


def _armchair(leather):
    def build():
        shapes.box(leather, (0.74, 0.68, 0.16), (0, 0.05, 0.44), bevel=0.05)
        shapes.box(leather, (0.74, 0.14, 1.0), (0, 0.42, 0.88), (-6, 0, 0), 0.06)
        for side in (-1, 1):
            shapes.box(leather, (0.1, 0.6, 0.1), (side * 0.42, 0.05, 0.68), bevel=0.04)
            shapes.box(leather, (0.07, 0.07, 0.3), (side * 0.42, -0.12, 0.52))
        shapes.lathe(solid("#8E979A", 0.3, 0.8), [(0.3, 0), (0.28, 0.05), (0.05, 0.1), (0.05, 0.4)], (0, 0.05, 0), 18)

    return build


def three_physicists():
    """Three people in white, one folder with no title."""
    stage.sky([(0.0, "#0E1018"), (1.0, "#2A3A58")], 0.6)
    shapes.slab(desk.wood("#4A2A18", "#8A5A38", 0.35), 14, 16, 0.1, 0, 6, -0.1)
    wall = solid("#54706A", 0.85, grime=0.15)
    shapes.pierced_wall(wall, 14, 5.4, shapes.arch_outline(2.3, 3.4, True), 0.9, 0.5, (0, 10.5, 0))
    for side in (-1, 1):
        shapes.slab(wall, 0.3, 16, 5.4, side * 5.8, 6)
        shapes.slab(solid("#C9A24A", 0.4, 0.6), 0.5, 0.08, 3.9, side * 1.5, 10.2, 0.6)
        shapes.box(solid("#8A2E30", 0.9, bump=0.3), (0.9, 0.2, 4.3), (side * 1.75, 10.1, 2.5), bevel=0.08)
    city.obelisk(-1.0, 120, 40)
    stage.light("AREA", (0, 10.9, 2.8), "#FFB878", 700, (0, 3, 1), 2.4, visible=False)
    rng = random.Random(3)
    for shelf in range(4):
        shapes.slab(solid("#4A2E1C", 0.5), 2.6, 0.4, 0.06, 4.2, 10.1, 0.7 + shelf * 0.95)
        x = 3.0
        while x < 5.3:
            wide = rng.uniform(0.06, 0.14)
            shapes.slab(solid(rng.choice(("#7A4B2A", "#8A2F2A", "#2E4A66", "#B9A273", "#3E5A44")), 0.7), wide, 0.26, rng.uniform(0.5, 0.74), x, 10.05, 0.76 + shelf * 0.95)
            x += wide + 0.012
    shapes.slab(desk.wood("#3A2014", "#7A4E2E", 0.25, 1.0, 0.5), 3.6, 1.1, 0.09, 0, 3.6, 0.74, bevel=0.02)
    for x in (-1.4, 1.4):
        shapes.slab(solid("#3A2014", 0.5), 0.7, 0.9, 0.74, x, 3.6)
    shapes.slab(solid("#B8342A", 0.7), 0.5, 0.36, 0.035, -0.1, 3.5, 0.835, bevel=0.006)
    desk.paper(0.72, 3.45, 0.835, -16, 4)
    desk.lamp_shade(1.35, 3.8, 1.35, 0.26, 0.2, "#2E5A44", 26)
    desk.mate(-0.95, 3.45, 0.835, 30)
    scientist(-1.35, 5.3, 12, "point", 5, mood="calm", glasses=True)
    scientist(0.05, 5.6, 0, "crossed", 1, mood="calm", colour="#F2F2EC", hair="bun")
    scientist(1.5, 5.4, 46, "mourn", 7, mood="worried", old=True, hair="bald", hair_colour="#E2DED6")
    stage.light("AREA", (-1, -1, 3.8), "#FFE0B8", 230, (0, 5, 1.2), 2.4, visible=False)
    stage.camera((0.0, -0.7, 1.7), (0.0, 7, 1.7), 30)
    return 0.55


def chalk_march():
    """Hundreds lie down on the asphalt inside outlines drawn in chalk."""
    stage.sky(props.DAY, 0.8, clouds=0.6, cloud_colour="#FFFFFF", sun_side=25)
    props.sun("#FFE8C4", 4.0, (0.5, 0.7, -0.8))
    shapes.ground(solid("#6A6A6C", 0.9, grime=0.3, bump=0.25), 300)
    for x in (-16, 16):
        for i in range(4):
            city.tree(x, 14 + i * 9, 7, i + abs(int(x)) + (x > 0) * 4)
    city.government_house(0.0, 54)
    chalk = solid("#F6F4EA", 0.95)
    rng = random.Random(5)
    people = 0
    for row in range(6):
        for column in range(6):
            x = -5.4 + column * 2.15 + (row % 2) * 1.0 + rng.uniform(-0.15, 0.15)
            y = 4.6 + row * 2.5
            turn = rng.choice((82, 96, -84, -98))
            if row == 0 and column in (2, 3):
                continue
            _outline(chalk, x, y, turn)
            if (row + column) % 5:
                look = folk.neighbour(people + 3, mood="calm")
                body = folk.put(0, 0, 0, look, "stand", hands={-1: (-0.42, -0.04, 1.0), 1: (0.42, -0.04, 1.0)}) if row < 2 else folk.put(0, 9, 0, look, "stand")
                body.rotation_euler = (math.radians(-90), 0, math.radians(turn))
                body.location = (x - math.sin(math.radians(turn)) * 0.85, y + math.cos(math.radians(turn)) * 0.85 * -1, 0.13)
            people += 1
    folk.person(-0.6, 4.1, 20, "point", 1, mood="calm", top="coat", colour="#F6F6F2")
    for i, (x, y, turn) in enumerate(((0.5, 3.7, 60), (1.1, 4.4, 84), (0.2, 5.0, 130))):
        folk.put(x, y, turn + 180, folk.child(i, mood="worried", colour=("#B8443A", "#74ACDF", "#F2C230")[i]), "stand")
    stage.camera((0.0, -2.4, 3.6), (0.0, 7.2, 0.3), 27)
    return 0.0


def _outline(chalk, x, y, turn):
    """The outline of somebody that is not there."""
    half = [(0, 1.0), (0.17, 0.92), (0.16, 0.7), (0.3, 0.62), (0.62, 0.05), (0.48, -0.02), (0.24, 0.34), (0.26, -0.9), (0.08, -0.92), (0, -0.2)]
    path = [(px, py, 0) for px, py in half] + [(-px, py, 0) for px, py in reversed(half)]

    def build():
        shapes.tube(chalk, path, 0.025, 5)

    props.group(build, (x, y, 0.02), turn)


def scrap_glow():
    """A cylinder that is warm, and blue at night."""
    stage.sky(props.NIGHT, 0.8, clouds=0.5, cloud_colour="#2E3A64")
    shapes.ground(props.earth("#3E342C", "#5C4E3E", 0.6, 0.8), 200)
    houses(-22, 15, PALE_ROW)
    rust, zinc = solid("#8A4A2A", 0.85, 0.3, grime=0.6, bump=0.4), solid("#8E9698", 0.5, 0.6, grime=0.5)
    rng = random.Random(11)
    for side in (-1, 1):
        for _ in range(70):
            x, y = side * rng.uniform(2.5, 7.5), rng.uniform(5.0, 11.5)
            z = max(0.1, 2.4 - abs(abs(x) - 5) * 0.8) * rng.random()
            size = (rng.uniform(0.2, 1.1), rng.uniform(0.1, 0.8), rng.uniform(0.05, 0.6))
            tone = rng.choice((rust, rust, zinc, solid(rng.choice(("#3E6EA8", "#C8703A", "#4E8A5E", "#D9D4C8")), 0.6, grime=0.5)))
            shapes.box(tone, size, (x, y, z + 0.2), (rng.uniform(-40, 40), rng.uniform(-40, 40), rng.uniform(0, 180)), 0.02)
    for x, y, z in ((-3.2, 5.6, 0.31), (3.5, 5.3, 0.31), (4.2, 6.2, 1.0)):
        props.wheel(x, y, z, 0.32, turn=x * 20)
    shapes.box(solid("#D8DCD8", 0.5, grime=0.4), (1.3, 0.8, 1.0), (1.55, 6.3, 0.5), (0, 0, -14), 0.05)
    shapes.lathe(zinc, [(0.001, 0), (0.17, 0), (0.17, 0.3), (0.12, 0.36), (0.001, 0.36)], (0.12, 4.3, 0.02), 28, rotation=(0, 0, 0))
    shapes.lathe(glow("#49B8FF", 16), [(0.174, 0.1), (0.18, 0.12), (0.18, 0.2), (0.174, 0.22)], (0.12, 4.3, 0.02), 28, caps=False).pass_index = 1
    shapes.lathe(glow("#7CD0FF", 14), [(0.001, 0), (0.1, 0), (0.001, 0.03)], (0.12, 4.3, 0.385), 24).pass_index = 1
    props.lamp((0.12, 4.0, 0.75), "#3EA8FF", 260, 0.15)
    folk.person(-0.85, 4.5, 52, "kneel", 4, mood="worried", colour="#C8703A", gear=("flat_cap",))
    folk.person(1.2, 4.9, -34, "stretch", 7, mood="worried", colour="#4E8A5E")
    folk.put(-1.75, 5.4, 32, folk.child(2, colour="#D9A02E", mood="glad"), "stand")
    props.dog(-2.2, 4.0, 0, 38)
    stage.light("AREA", (-3, -1, 4), "#FFB878", 120, (0, 4, 0.8), 1.6, visible=False)
    stage.camera((0.0, -0.9, 1.45), (0.05, 6, 1.05), 30)
    return 0.8


def no_sign_job():
    """A company with no sign hires welders, drivers and cooks for the south."""
    stage.sky(props.GOLDEN, 0.7, clouds=0.6, cloud_colour="#F0C8A8", sun_side=30)
    props.sun("#FFC890", 2.6, (0.7, 0.6, -0.4))
    shapes.ground(wet_paving("#6E6A66", 0.15, 0.5), 200)
    pavement(6.4, 5)
    houses(-22, 9.0, PALE_ROW)
    shapes.slab(solid("#D8D4C8", 0.85, grime=0.2), 6.4, 0.3, 4.6, 0.6, 8.7)
    shapes.slab(solid("#F2F0E8", 0.7), 5.0, 0.14, 0.8, 0.6, 8.5, 3.3)
    shapes.slab(solid("#23282C", 0.4), 1.4, 0.1, 2.7, 0.6, 8.5)
    for x in (-1.4, 2.6):
        shapes.slab(solid("#3A4650", 0.2), 1.5, 0.1, 1.4, x, 8.5, 1.1)
        for k in range(6):
            shapes.slab(solid("#C9CDD2", 0.6), 1.5, 0.03, 0.05, x, 8.42, 1.2 + k * 0.22)
    trades = (("hard_hat", "gloves"), ("flat_cap",), (), ("beanie",), ("backpack",), ("hard_hat",), ("scarf",))
    for i in range(7):
        x = -4.7 + i * 0.86
        folk.person(x, 6.9 - (i % 2) * 0.18, 62 + (i % 3) * 14, ("rest", "crossed", "stand", "phone")[i % 4], i + 14, z=0.12, mood=("calm", "worried")[i % 2], gear=trades[i])
    folk.put(1.75, 6.9, -58, folk.neighbour(33, **folk.SUIT, mood="calm", beard=False, hair="short", gear=("tie", "shades", "folder")), "carry", z=0.12)
    def van():
        wheels.lorry("#B8BCC0", "#8E979A")
    props.group(van, (6.9, 7.6, 0), -60)
    folk.person(-0.9, 3.7, 28, "hold", 5, mood="worried", colour="#3E70AE", gear=("folder",))
    folk.person(0.5, 3.9, -28, "crossed", 1, mood="worried", colour="#B8506A")
    stage.camera((0.0, -1.6, 1.65), (0.2, 7, 1.95), 28)
    return 0.1


def yellow_mine():
    """The yellow stone gave work to half the town; the other half brings bottles."""
    stage.sky(props.DAY, 0.8, clouds=0.4, cloud_colour="#FFF4DC", sun_side=20)
    props.sun("#FFE0AC", 4.4, (0.6, 0.7, -0.7))
    shapes.ground(props.earth("#B08A3E", "#D9B44E", 0.3, 0.8), 500)
    for i, (y, size) in enumerate(((60, 34), (48, 27), (38, 21), (30, 16))):
        step = (4 - i) * 3.4
        tone = ("#C9A03A", "#DDB848", "#B88E34", "#E6C65A")[i]
        shapes.lathe(solid(tone, 0.95, grime=0.4, bump=0.8), [(0.01, 0), (size, 0), (size * 0.94, step - 0.4), (size * 0.8, step), (0.01, step)], (14 - i * 3, y + 18, -0.2), 60, 40, scale=(1.6, 0.6, 1))
    props.hills(230, 38, "#A8845C", 3)
    for x, y, turn in ((9, 26, 70), (-12, 34, -80), (3, 41, 95)):
        props.group(lambda: wheels.lorry("#E8C23A", "#D88A2A"), (x, y, 0), turn, 1.3)
    shapes.slab(solid("#8A6238", 0.8, grime=0.3, bump=0.3), 4.6, 0.7, 0.07, 0.2, 3.4, 0.82, bevel=0.01)
    for x in (-1.8, 2.2):
        shapes.slab(solid("#6B4A30", 0.8), 0.1, 0.6, 0.82, x, 3.4)
    tones = ("#D8B040", "#B8883A", "#E0C060", "#9C7A3C", "#CFA83C", "#E8D078", "#A8803A", "#D8B850", "#C09038")
    for i, tone in enumerate(tones):
        x = -1.8 + i * 0.48
        shapes.lathe(solid(tone, 0.12, coat=0.6), [(0.001, 0), (0.075, 0), (0.08, 0.2), (0.03, 0.28), (0.03, 0.33), (0.001, 0.33)], (x, 3.35 + 0.05 * (i % 2), 0.89), 18)
        shapes.lathe(solid("#3E6EA8", 0.5), [(0.034, 0), (0.034, 0.04), (0.001, 0.04)], (x, 3.35 + 0.05 * (i % 2), 1.21), 14)
    folk.person(-1.7, 5.0, 14, "crossed", 1, mood="angry", colour="#B8443A")
    folk.person(-0.6, 5.2, 6, "point", 6, mood="worried", colour="#4E9AA8", hands={-1: (-0.25, -0.55, 1.05), 1: (0.2, -0.14, 1.0)})
    folk.put(0.4, 5.0, 0, folk.child(1, mood="worried", colour="#F0EDE2"), "stand")
    folk.officer(1.6, 5.1, -12, "worker", False, 7, "crossed", mood="calm")
    folk.officer(2.6, 5.6, -20, "worker", False, 8, "hips", mood="angry")
    stage.camera((0.1, -1.0, 1.75), (0.3, 9, 2.0), 29)
    return -0.05


def no_sign_fence():
    """In the middle of nowhere the track ends at a gate with nothing written on it."""
    stage.sky(props.GOLDEN, 0.8, clouds=0.4, cloud_colour="#F8D0A8", sun_side=-30)
    props.sun("#FFBE80", 3.8, (-0.8, 0.5, -0.4))
    shapes.ground(props.earth("#A8805A", "#C9A070", 0.25, 0.7), 500)
    props.hills(180, 26, "#8A6A5A", 8)
    shapes.slab(props.earth("#C0966A", "#D8B488", 0.8, 0.6), 5.0, 120, 0.03, 0, 50)
    post, wire = solid("#8E979A", 0.5, 0.5, grime=0.3), solid("#B8BEC2", 0.4, 0.7)
    for side in (-1, 1):
        for i in range(11):
            x = side * (3.0 + i * 2.6)
            shapes.tube(post, [(x, 10, 0), (x, 10, 3.0), (x + side * 0.1, 9.6, 3.5)], 0.055, 8)
        for z in [0.2 + k * 0.28 for k in range(11)]:
            shapes.tube(wire, [(side * 3.0, 10, z), (side * 29, 10, z)], 0.013, 4)
        for i in range(60):
            x = side * (3.0 + i * 0.42)
            shapes.tube(wire, [(x, 10, 0.1), (x, 10, 3.0)], 0.008, 4)
        coil = [(side * (3.0 + i * 0.07), 9.7 + math.cos(i * 0.8) * 0.22, 3.45 + math.sin(i * 0.8) * 0.22) for i in range(330)]
        shapes.tube(wire, coil, 0.012, 4)
        shapes.slab(solid("#5A6466", 0.6, 0.3, grime=0.3), 2.7, 0.1, 2.8, side * 1.45, 9.9, 0.15)
    shapes.slab(solid("#EDE8DA", 0.7, grime=0.2), 1.6, 0.04, 0.9, 0.0, 9.8, 1.5)
    for x, y in ((-10, 30), (4, 36), (15, 32)):
        shapes.slab(solid("#A8A090", 0.9, grime=0.3), 9, 7, 4.5, x, y)
        shapes.lathe(solid("#C4BCA8", 0.8, grime=0.2), [(2.6, 0), (2.2, 5), (1.7, 9.5), (1.9, 12)], (x + 7, y + 4, 0), 36, caps=False)
    props.group(lambda: wheels.lorry("#8A8468", "#6E6A50"), (-4.7, 7.0, 0), 24)
    for x, y in ((-6.2, 9.2), (6.2, 9.2)):
        shapes.slab(solid("#6E7A72", 0.7, grime=0.2), 1.4, 1.4, 2.5, x, y)
        shapes.slab(solid("#1A2024", 0.2), 0.9, 0.04, 0.8, x, y - 0.72, 1.3)
    folk.officer(2.2, 8.4, -18, "army", True, 5, mood="angry")
    folk.officer(-1.3, 8.9, 14, "army", True, 8, mood="calm")
    folk.person(1.75, 3.6, 168, "crossed", 3, mood="worried", colour="#B8443A", gear=("backpack",))
    stage.camera((0.2, -1.3, 1.75), (0.0, 9, 2.2), 28)
    return 0.05


SCENES = {
    "inspectors": inspectors, "red_valve": red_valve, "copied_plans": copied_plans, "the_sphere": the_sphere, "nine_chairs": nine_chairs,
    "three_physicists": three_physicists, "chalk_march": chalk_march, "scrap_glow": scrap_glow, "no_sign_job": no_sign_job,
    "yellow_mine": yellow_mine, "no_sign_fence": no_sign_fence,
}
