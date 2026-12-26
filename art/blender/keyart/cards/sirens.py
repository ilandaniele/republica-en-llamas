"""The hours before a bomb: radars, sirens, roads full of cars and two submarines that stopped answering."""

import math
import random

from .. import city, desk, shapes, stage, wheels
from ..scenes.barrio import hanging_lamp
from ..shading import glow, solid, wet_paving
from . import folk, props
from .danger import PALE_ROW
from .streets import ROW, houses, pavement
from .vivid import choppy_water

ALARM_DUSK = [(0.45, "#1A0E14"), (0.5, "#FF9A5C"), (0.53, "#D8564A"), (0.6, "#7E3A5C"), (0.75, "#3A2A58"), (1.0, "#141632")]

GREY_SEA = ("#141C24", "#22303A", "#33454F", "#4C6068", "#A8B4B4", "#D4DAD6")


def streak(start, end, colour="#FFE9B8", width=0.28, power=14):
    """What a missile draws in the sky."""
    points = [tuple(a + (b - a) * t for a, b in zip(start, end)) for t in (0, 0.25, 0.5, 0.75, 1)]
    shapes.tube(glow(colour, power), points, width, 8, 0.15).pass_index = 1


def _siren_pole(x, y, height=5.6):
    steel = solid("#8E949A", 0.45, 0.6, grime=0.3)
    shapes.lathe(steel, [(0.1, 0), (0.07, height), (0.001, height)], (x, y, 0), 14)
    horn = solid("#E8B52E", 0.45, grime=0.2)
    for turn in (0, 90, 180, 270):
        def build():
            shapes.lathe(horn, [(0.07, 0), (0.1, 0.25), (0.34, 0.62), (0.3, 0.6), (0.06, 0.2)], (0, 0, 0), 22, rotation=(90, 0, 0))

        props.group(build, (x, y, height - 0.35), turn + 20)
    shapes.lathe(glow("#FF3B2A", 6), [(0.13, 0), (0.12, 0.18), (0.001, 0.26)], (x, y, height), 16, 60).pass_index = 1
    props.lamp((x, y - 0.8, height), "#FF4A34", 260, 0.3)


def _radar(x, y, z, radius):
    """A round screen: rings, a sweep and one dot that nobody wanted to see."""
    green, dim = glow("#4CF0A0", 2.6), glow("#1C7A58", 1.2)
    shapes.lathe(solid("#0C1E1C", 0.3), [(0.001, 0), (radius, 0), (radius, 0.05), (0.001, 0.05)], (x, y, z), 60, rotation=(90, 0, 0))
    for share in (0.33, 0.66, 0.98):
        ring = [(x + math.cos(a) * radius * share, y - 0.08, z + math.sin(a) * radius * share) for a in (i * math.tau / 60 for i in range(61))]
        shapes.tube(green if share > 0.9 else dim, ring, 0.018, 6)
    for turn in (0, 45, 90, 135):
        a = math.radians(turn)
        shapes.tube(dim, [(x - math.cos(a) * radius, y - 0.07, z - math.sin(a) * radius), (x + math.cos(a) * radius, y - 0.07, z + math.sin(a) * radius)], 0.01, 5)
    for i in range(16):
        a = math.radians(62 + i * 2.4)
        shapes.tube(glow("#3CE090", 0.3 + i * 0.09), [(x, y - 0.09, z), (x + math.cos(a) * radius * 0.97, y - 0.09, z + math.sin(a) * radius * 0.97)], 0.034, 4)
    path = [(-0.86, 0.42), (-0.62, 0.4), (-0.38, 0.32), (-0.16, 0.2)]
    for i, (px, pz) in enumerate(path):
        size = 0.03 if i < 3 else 0.09
        shapes.lathe(glow("#FF5038", 9), [(0.001, 0), (size, 0.01), (0.001, 0.03)], (x + px * radius, y - 0.12, z + pz * radius), 14, rotation=(90, 0, 0)).pass_index = 1


def radar_room():
    """One dot on the big screen, and a red telephone with a dialling tone."""
    stage.sky([(0.0, "#04070A"), (1.0, "#0A1218")], 0.4)
    shapes.slab(solid("#1E262C", 0.25, 0.2, grime=0.2), 18, 26, 0.1, 0, 9, -0.1)
    wall = solid("#2A343A", 0.8, grime=0.2)
    shapes.slab(wall, 18, 0.3, 6.4, 0, 12.2)
    shapes.slab(solid("#12181C", 0.9), 18, 26, 0.2, 0, 9, 6.2)
    _radar(0, 11.9, 3.5, 2.35)
    for side in (-1, 1):
        shapes.slab(solid("#0E1518", 0.3), 3.4, 0.1, 2.3, side * 5.0, 11.95, 2.5)
        for i in range(9):
            shapes.slab(glow(("#E8A83C", "#4CC8F0", "#E8A83C", "#F05040")[i % 4], 1.8), 0.6 + (i * 37 % 19) / 10, 0.03, 0.09, side * 5.0 - 0.3 + (i % 3) * 0.2, 11.86, 2.7 + i * 0.22)
        shapes.slab(wall, 0.3, 26, 6.4, side * 8, 9)
    console, plate = solid("#4A565E", 0.5, 0.3, grime=0.2), solid("#20282E", 0.4, 0.3)
    for side in (-1, 1):
        for i in range(2):
            y = 6.4 + i * 2.4
            shapes.slab(console, 2.6, 0.9, 0.86, side * 2.9, y, bevel=0.04)
            for k in range(3):
                shapes.slab(plate, 0.7, 0.06, 0.5, side * 2.9 - 0.85 + k * 0.85, y + 0.2, 0.92)
                shapes.slab(glow("#58D8B0", 1.6), 0.6, 0.02, 0.4, side * 2.9 - 0.85 + k * 0.85, y + 0.24, 0.97)
            folk.officer(side * 2.9, y - 0.75, 180 + side * 8, "army", False, 20 + i + side, "seat", mood="worried", gear=("army_belt",), hair="short")
    table = solid("#5A3A24", 0.4, coat=0.4)
    shapes.slab(table, 2.7, 0.9, 0.08, 0.1, 3.3, 0.78, bevel=0.02)
    for x in (-1.1, 1.3):
        shapes.slab(table, 0.1, 0.8, 0.78, x, 3.3)
    _red_phone(0.15, 3.15, 0.86)
    desk.paper(-0.5, 3.2, 0.865, 12, 2)
    folk.put(-1.65, 3.9, 38, folk.neighbour(31, **folk.SUIT, mood="scared", hair="short", hair_colour="#C9C4BA", old=True, beard=False, glasses=True, gear=("tie",)), "point")
    folk.officer(1.95, 4.0, -40, "army", False, 9, "hold", mood="worried", gear=("medals", "army_belt"), hair="short", hair_colour="#8E8880")
    folk.put(0.95, 4.9, -8, folk.neighbour(3, **folk.SUIT, mood="scared", hair="bun", beard=False, old=False), "phone")
    stage.light("AREA", (0, 11, 3.6), "#5CF0B4", 420, (0, 3, 1), 4, visible=False)
    stage.light("AREA", (0.2, 0.2, 4.4), "#FFD2A0", 260, (0, 4, 1), 2.4, visible=False)
    props.lamp((0.2, 2.8, 1.5), "#FF5040", 34, 0.2)
    stage.camera((0.0, -1.5, 1.75), (0.0, 7, 2.05), 28)
    return 0.6


def _red_phone(x, y, z):
    red, dark = solid("#D4261C", 0.25, coat=0.7), solid("#F2EBDC", 0.5)

    def build():
        shapes.box(red, (0.34, 0.28, 0.11), (0, 0, 0.06), bevel=0.04)
        shapes.lathe(dark, [(0.001, 0), (0.075, 0), (0.075, 0.02), (0.001, 0.02)], (0, -0.04, 0.115), 24)
        shapes.tube(red, [(-0.2, 0.02, 0.19), (-0.1, 0.02, 0.23), (0.1, 0.02, 0.23), (0.2, 0.02, 0.19)], 0.035, 12)
        for side in (-1, 1):
            shapes.lathe(red, [(0.001, 0), (0.06, 0.01), (0.06, 0.06), (0.001, 0.07)], (side * 0.19, 0.02, 0.13), 18)

    props.group(build, (x, y, z), -12)


def siren_avenue():
    """An avenue that became a car park while something falls from the sky."""
    stage.sky(ALARM_DUSK, 0.8, clouds=0.7, cloud_colour="#8A3E54", sun_side=10)
    props.sun("#FF9A68", 1.6, (-0.2, -0.9, -0.35))
    shapes.ground(wet_paving("#4E4A52", 0.4, 0.5), 300)
    for side in (-1, 1):
        shapes.slab(solid("#8A8078", 0.85, grime=0.3), 4.4, 120, 0.16, side * 9.6, 46, 0, bevel=0.03)
        y = 3.0
        for i, bays in enumerate((4, 5, 4, 4, 5)):
            deep = bays * 2.7
            spot, turn = ((-10.6, y, 0), 90) if side < 0 else ((10.6, y + deep, 0), -90)
            props.group(lambda: city.front(bays, 5 + (i + side) % 3, 40 + i * 3 + side, 0.55), spot, turn)
            y += deep + 0.05
    rng = random.Random(4)
    paints = ("#B8443A", "#3E6EA8", "#D9D4C8", "#D9A02E", "#4E8A5E", "#3A3E46", "#8E949A", "#C8703A")
    for row in range(9):
        for lane in range(4):
            if row < 1 and lane in (1, 2):
                continue
            x, y = -5.4 + lane * 3.4 + rng.uniform(-0.3, 0.3), 6.2 + row * 5.0 + rng.uniform(-0.6, 0.6)
            props.group(lambda: wheels.sedan(rng.choice(paints), lights=2.2), (x, y, 0), rng.uniform(-9, 9))
    _siren_pole(4.3, 5.4)
    streak((-30, 150, 92), (2, 120, 40), "#FFF2D0", 0.5, 20)
    folk.put(-1.7, 3.6, 24, folk.neighbour(1, mood="scared", colour="#D9A02E", gear=("backpack",)), "walk")
    folk.put(-0.95, 3.4, 16, folk.child(2, mood="scared", colour="#74ACDF"), "walk")
    folk.person(0.6, 4.6, 160, "gaze", 4, mood="scared", colour="#B8443A", top="shirt")
    folk.person(1.7, 3.5, -28, "walk", 7, mood="scared", colour="#4E8A5E")
    folk.person(-3.3, 5.0, 30, "phone", 5, mood="scared")
    folk.person(3.0, 4.6, -20, "cheer", 9, mood="shout", colour="#8A5A9C")
    folk.person(0.1, 8.2, 10, "walk", 12, mood="scared")
    stage.light("AREA", (0, -1.4, 4.4), "#FFC8A0", 300, (0, 4, 1.2), 3, visible=False)
    stage.camera((0.0, -1.7, 1.7), (0.0, 8, 3.0), 26)
    return 0.55


def _mattress(x, y, z, colour):
    cloth = solid(colour, 0.95, bump=0.2)
    shapes.box(cloth, (1.3, 1.9, 0.2), (x, y, z), (0, 3, 0), 0.07)
    for i in range(3):
        shapes.box(solid("#7E92B8", 0.95), (1.31, 0.05, 0.205), (x, y - 0.6 + i * 0.6, z), (0, 3, 0), 0.02)
    for side in (-0.5, 0.5):
        shapes.tube(solid("#2A2420", 0.9), [(-0.86, y + side, z - 0.5), (-0.7, y + side, z + 0.13), (0.7, y + side, z + 0.13), (0.86, y + side, z - 0.5)], 0.018, 6)


def mattress_road():
    """Far away, the road already shows the first cars with mattresses on the roof."""
    stage.sky(props.GOLDEN, 0.75, clouds=0.6, cloud_colour="#F8D8B8", sun_side=-35)
    props.sun("#FFC890", 3.6, (-0.7, 0.6, -0.4))
    shapes.ground(props.earth("#A58A4E", "#8E9448", 0.2), 500)
    shapes.slab(solid("#5E5C5A", 0.85, grime=0.3, bump=0.2), 7.0, 220, 0.05, 1.2, 100)
    for i in range(28):
        shapes.slab(solid("#EDE6CC", 0.7), 0.14, 2.4, 0.012, 1.2, 2 + i * 6.4, 0.05)
    props.hills(220, 10, "#7E8E62", 5)
    for i in range(9):
        y = 9 + i * 14
        shapes.tube(solid("#6E5238", 0.9), [(-5.4, y, 0), (-5.4, y, 7)], 0.12, 8)
        shapes.slab(solid("#6E5238", 0.9), 1.9, 0.12, 0.12, -5.4, y, 6.3)
        for x in (-6.2, -4.6):
            shapes.tube(solid("#22201E", 0.7), [(x, y, 6.44), (x, y + 7, 5.9), (x, y + 14, 6.44)], 0.02, 5)
    paints = ("#3E6EA8", "#D9D4C8", "#B8443A", "#4E8A5E", "#D9A02E", "#8E949A")
    for i in range(6):
        def loaded():
            wheels.sedan(paints[i], lights=2.0)
            _mattress(0, 0.35, 1.6, ("#E8E2D2", "#D8C2A8")[i % 2])
        props.group(loaded, (2.9 + 0.1 * (i % 2), 7.6 + i * 8.2, 0), (i % 3 - 1) * 3)
    props.group(lambda: wheels.sedan("#C8703A"), (-3.2, 6.2, 0), 38)
    folk.person(-1.7, 3.5, 22, "phone", 3, mood="worried", colour="#3E70AE")
    folk.person(-0.55, 4.3, -10, "gaze", 8, mood="scared", colour="#D9A02E")
    folk.put(-2.6, 3.9, 30, folk.child(3, mood="worried", colour="#B8443A"), "stand")
    props.dog(0.2, 3.3, 0, -14)
    stage.camera((-0.3, -1.4, 1.6), (0.5, 10, 1.9), 28)
    return 0.0


def dead_channel():
    """Every television of the shop window shows the same still picture."""
    stage.sky(props.NIGHT, 0.8, clouds=0.5, cloud_colour="#3A4270")
    shapes.ground(wet_paving("#4A4C58", 0.35, 0.55), 200)
    pavement(6.2, 5)
    houses(-22, 9.0, ROW)
    shapes.slab(solid("#1E2A3A", 0.5), 9.4, 0.5, 4.4, 0.4, 8.2)
    shapes.slab(solid("#C83A2E", 0.5), 9.6, 0.7, 0.7, 0.4, 8.0, 3.5)
    for i, wide in enumerate((1.2, 0.7, 1.6, 0.9)):
        shapes.slab(glow("#FFF0D0", 2.2), wide, 0.03, 0.26, -2.6 + (0, 1.3, 2.7, 4.3)[i], 7.63, 3.72)
    shapes.slab(solid("#0C1016", 0.2), 8.6, 0.1, 2.7, 0.4, 7.9, 0.55)
    dark = solid("#0E1014", 0.4)
    bars = ("#E8E4DA", "#E8D44A", "#4CC8D8", "#5AC85A", "#C85AC8", "#D84A3E", "#3E5AC8")
    for column in range(4):
        for row in range(2):
            x, z = -2.75 + column * 2.1, 0.75 + row * 1.25
            shapes.slab(dark, 1.8, 0.14, 1.1, x, 7.8, z, bevel=0.03)
            for i, tone in enumerate(bars):
                shapes.slab(glow(tone, 1.5), 0.233, 0.02, 0.94, x - 0.7 + i * 0.233, 7.71, z + 0.08)
    stage.light("AREA", (0.4, 7.2, 1.9), "#CFE0FF", 420, (0.2, 3, 1), 4, visible=False)
    for i, (x, y, pose, seed) in enumerate(((-2.9, 5.6, "stand", 3), (-1.9, 5.9, "mourn", 1), (0.1, 6.0, "stand", 6), (1.4, 5.7, "crossed", 5), (3.3, 5.9, "stand", 10))):
        folk.person(x, y, 180 + (x * 4), pose, seed, mood="worried")
    folk.person(-0.95, 3.7, 14, "mourn", 9, mood="worried", colour="#4E9AA8")
    folk.person(1.0, 3.5, -30, "phone", 4, mood="worried", colour="#D9A02E")
    folk.put(2.2, 3.9, 160, folk.child(1, colour="#C8503A"), "stand")
    hanging_lamp(-4.8, 4.6, 5.2)
    stage.light("AREA", (-3, -1, 4.2), "#FFC890", 210, (0, 4, 1.2), 2.4, visible=False)
    stage.camera((0.1, -1.6, 1.65), (0.2, 6, 1.9), 29)
    return 0.75


def two_submarines():
    """Two black sails face each other in a grey sea; nobody answers the radio."""
    stage.sky([(0.45, "#1A2028"), (0.5, "#B8C0C0"), (0.55, "#7E8E98"), (0.7, "#4A5C6C"), (1.0, "#26343F")], 0.75, clouds=0.9, cloud_colour="#5C6872", sun_side=0, sun_glow="#E8D8A8")
    choppy_water(260.0, 520, GREY_SEA)
    for x, y, turn, tone in ((-7.6, 22, 72, "#22282E"), (7.6, 30, -72, "#2E2A2C")):
        def boat():
            hull = solid(tone, 0.4, 0.3, grime=0.4)
            shapes.lathe(hull, [(0.01, -11), (1.0, -9.6), (1.75, -6.5), (1.9, 0), (1.9, 7), (1.3, 10), (0.01, 11.6)], (0, 0, -0.75), 36, rotation=(90, 0, 0))
            shapes.box(hull, (0.95, 3.4, 2.9), (0, -1.6, 1.9), bevel=0.35)
            shapes.box(hull, (3.6, 0.9, 0.12), (0, -2.0, 2.5), bevel=0.05)
            for i, tall in enumerate((2.3, 1.5, 1.9)):
                shapes.lathe(solid("#4A5258", 0.4, 0.6), [(0.06, 0), (0.05, tall), (0.001, tall)], (0, -2.4 + i * 0.7, 3.2), 10)
            shapes.lathe(glow("#FF4A34", 7), [(0.001, 0), (0.09, 0.05), (0.001, 0.14)], (0, -0.6, 3.3), 12).pass_index = 1
            for side in (-1, 1):
                shapes.box(solid("#D8D4C8", 0.7), (0.02, 0.9, 0.5), (side * 0.485, -1.6, 2.1))
        props.group(boat, (x, y, 0), turn, 0.66)
        props.lamp((x, y - 2.5, 3), "#FF5038", 300, 0.3)
    stage.light("SUN", (4, 30, 18), "#F0E4C4", 2.0, (0, 0, 0), 4)
    stage.camera((0.0, -4.0, 3.0), (0.0, 26, 2.8), 33)
    return 0.4


def false_alarm():
    """Three in the morning: the whole street in slippers, looking at an empty sky."""
    stage.sky([(0.45, "#05070F"), (0.5, "#233058"), (0.56, "#141E40"), (0.75, "#0A1028"), (1.0, "#050818")], 0.9)
    shapes.ground(wet_paving("#454856", 0.35, 0.5), 200)
    pavement(6.4, 5)
    houses(-22, 9.0, PALE_ROW)
    rng = random.Random(8)
    star = glow("#F4F0DC", 7)
    for _ in range(120):
        x, z = rng.uniform(-60, 60), rng.uniform(20, 62)
        size = rng.choice((0.1, 0.14, 0.22))
        shapes.box(star, (size,) * 3, (x, 110, z), (0, 0, 45)).pass_index = 1
    street = ((-2.7, 4.6, 24, "gaze", 1), (-1.6, 3.8, 14, "phone", 5), (-0.4, 4.8, 170, "gaze", 6), (0.9, 3.7, -18, "phone", 9), (2.0, 4.8, -24, "gaze", 7), (3.2, 4.4, -30, "crossed", 4), (-3.8, 5.4, 30, "phone", 2))
    robes = ("#E8E2D2", "#8FB4D8", "#D8A0A8", "#B8D0B0", "#C8B8E0", "#F0D8A0", "#A8C8D0")
    for i, (x, y, turn, pose, seed) in enumerate(street):
        folk.person(x, y, turn, pose, seed, mood=("scared", "worried", "worried")[i % 3], top="coat", colour=robes[i], trousers="#7A88A8", shoes="#D8A0A8")
        if pose == "phone":
            props.lamp((x, y - 0.55, 1.45), "#FF6A50", 16, 0.08)
    folk.put(0.2, 3.5, 6, folk.child(2, mood="worried", top="coat", colour="#F2C230"), "gaze")
    props.dog(1.9, 3.4, 0, -20)
    hanging_lamp(-4.9, 4.4, 5.2)
    hanging_lamp(4.7, 5.6, 5.2)
    stage.light("AREA", (0, -1.2, 4.2), "#A8B8FF", 260, (0, 4, 1.2), 3, visible=False)
    stage.camera((0.0, -1.8, 1.45), (0.0, 6, 2.5), 26)
    return 0.85


def school_drill():
    """Under the desks, hands on the neck, while the teacher counts."""
    stage.sky(props.DAY, 0.9)
    shapes.slab(solid("#B07A4A", 0.6, grime=0.2, bump=0.1), 12, 14, 0.1, 0, 5, -0.1)
    lime = solid("#E4D9BE", 0.9, grime=0.2, bump=0.2)
    shapes.slab(lime, 12, 0.3, 4.4, 0, 9.6)
    for side in (-1, 1):
        shapes.slab(lime, 0.3, 14, 4.4, side * 5.2, 5)
    shapes.slab(solid("#5E8E9A", 0.8), 10.2, 0.05, 1.2, 0, 9.42)
    shapes.slab(solid("#F0E8D4", 0.9), 12, 14, 0.1, 0, 5, 4.4)
    shapes.slab(solid("#7A4E2C", 0.7), 5.0, 0.1, 1.8, -0.8, 9.38, 1.35)
    shapes.slab(solid("#2C5444", 0.85, grime=0.3), 4.7, 0.05, 1.55, -0.8, 9.31, 1.48)
    chalk = solid("#F2F0E4", 0.9)
    shapes.tube(chalk, [(-2.1, 9.27, 1.7), (-2.1, 9.27, 2.4), (-1.6, 9.27, 2.8), (-1.1, 9.27, 2.4), (-1.1, 9.27, 1.7), (-2.1, 9.27, 1.7)], 0.018, 5)
    shapes.tube(chalk, [(-0.6, 9.27, 2.3), (0.1, 9.27, 2.3), (-0.12, 9.27, 2.45)], 0.018, 5)
    for i in range(3):
        shapes.lathe(chalk, [(0.001, 0), (0.09, 0.0), (0.09, 0.012), (0.001, 0.012)], (0.5 + i * 0.32, 9.28, 2.1), 14, rotation=(90, 0, 0))
    wood, steel = solid("#C99A5A", 0.5, grime=0.15), solid("#5A6A72", 0.45, 0.5)
    seed = 0
    for row in range(3):
        for column in range(3):
            x, y = -2.5 + column * 2.45 + row * 0.1, 3.0 + row * 1.9
            shapes.slab(wood, 1.25, 0.62, 0.05, x, y, 0.74, bevel=0.015)
            for side in (-1, 1):
                for depth in (-0.25, 0.25):
                    shapes.tube(steel, [(x + side * 0.56, y + depth, 0), (x + side * 0.56, y + depth, 0.74)], 0.02, 6)
            look = folk.child(seed, top="coat", colour="#F6F6F2", mood=("worried", "scared", "glad")[seed % 3])
            folk.put(x + 0.05, y - 0.08, (seed % 3 - 1) * 14, look, "ground", hands={-1: (-0.12, -0.12, 0.86), 1: (0.12, -0.12, 0.86)}, lean=34, head=(0, 16, 0))
            seed += 1
    folk.person(3.35, 5.6, -36, "point", 1, mood="calm", top="coat", colour="#F6F6F2")
    folk.officer(4.2, 7.4, -30, "worker", False, 5, "hold", mood="calm", gear=("hard_hat", "hi_vis", "folder"))
    for i in range(3):
        shapes.slab(glow("#E8F4FF", 3.2), 0.05, 1.5, 1.7, -5.02, 3.4 + i * 2.1, 1.4)
    stage.light("AREA", (-4.8, 5, 2.6), "#FFF0D0", 520, (0, 5, 0.6), 3, visible=False)
    stage.light("AREA", (1, -1.5, 3.6), "#FFE8CC", 240, (0, 4, 0.8), 3, visible=False)
    stage.camera((0.2, -1.3, 1.45), (0.1, 6, 1.15), 28)
    return 0.1


SCENES = {
    "radar_room": radar_room, "siren_avenue": siren_avenue, "mattress_road": mattress_road, "dead_channel": dead_channel,
    "two_submarines": two_submarines, "false_alarm": false_alarm, "school_drill": school_drill,
}
