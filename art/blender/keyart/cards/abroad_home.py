"""The same trouble of the world, told by the street that lives it."""

import math
import random

from .. import desk, shapes, stage, wheels
from ..scenes.barrio import bus, hanging_lamp
from ..shading import flag_cloth, glow, solid, wet_paving, window_pane
from . import extras, folk, props
from .streets import ROW, houses, pavement

CURB = 0.14


def pump_queue():
    """Cars queue round the corner and the attendant no longer answers."""
    stage.sky(props.DUSK, 0.6, clouds=0.6, cloud_colour="#C97F7A", sun_side=-26)
    shapes.ground(wet_paving("#4E4B4A", 0.3, 0.5), 200)
    houses(-26, 28, ROW)
    white, red = solid("#EDE8DC", 0.5, grime=0.2), solid("#D8452E", 0.45, 0.2)
    shapes.slab(solid("#A8A298", 0.8, grime=0.3), 6.6, 2.0, 0.16, -2.5, 6.4, bevel=0.03)
    shapes.slab(white, 7.4, 5.0, 0.5, -2.6, 7.4, 4.3)
    shapes.slab(red, 7.5, 5.1, 0.2, -2.6, 7.4, 4.42)
    for x in (-5.2, 0.5):
        shapes.slab(white, 0.34, 0.34, 4.3, x, 7.4)
    for x in (-4.2, -1.0):
        shapes.slab(glow("#FFF2D8", 14), 2.0, 0.3, 0.05, x, 6.4, 4.24)
        stage.light("AREA", (x, 5.8, 4.1), "#FFEBC8", 420, (x, 5.0, 0), 2.0, visible=False)
    for x in (-3.5, -0.5):
        shapes.slab(red, 0.95, 0.6, 1.95, x, 6.4, 0.16, bevel=0.05)
        shapes.slab(solid("#F4F1E8", 0.5), 0.8, 0.04, 0.8, x, 6.08, 1.2)
        shapes.slab(glow("#1C2A1E", 1.0), 0.66, 0.02, 0.28, x, 6.05, 1.62)
        extras.digits("999", x - 0.27, 6.03, 1.67, 0.18, glow("#FF6A2E", 4))
        shapes.tube(solid("#15161A", 0.6), [(x + 0.48, 6.3, 1.5), (x + 0.75, 6.1, 0.9), (x + 0.62, 6.0, 0.6), (x + 0.5, 6.05, 1.2)], 0.035, 8)
    shapes.slab(white, 0.24, 0.24, 5.2, 5.2, 9.2)
    shapes.slab(solid("#1B2434", 0.5), 2.8, 0.3, 2.2, 5.2, 9.0, 2.75, bevel=0.05)
    for z, text in ((3.98, "1890"), (3.02, "2470")):
        extras.digits(text, 4.0, 8.82, z, 0.66, glow("#FF4A2E", 4))
        extras.arrow(glow("#FFD23A", 3), (6.35, z), (6.35, z + 0.66), 8.8, 0.1)
    for i, tone in enumerate(("#E0A02E", "#2E6EA8", "#D8D4C8", "#4E8A5E", "#B8443A", "#8A8E94", "#2E8A8A")):
        spot = ((2.75, 7.4), (3.0, 12.6), (4.2, 17.4), (7.4, 21.2), (12.4, 23.2), (18, 23.8), (23.6, 24.0))[i]
        props.group(lambda: wheels.sedan(tone, lights=5.0), (*spot, 0), (6, 4, 24, 52, 76, 84, 88)[i])
    shapes.lathe(solid("#C8452E", 0.4), [(0.16, 0), (0.16, 0.46), (0.001, 0.46)], (-1.75, 4.5, 0), 18)
    folk.officer(-1.75, 4.5, 6, "worker", False, 6, "seat", mood="worried", old=False, colour="#D8452E", gear=("flat_cap", "gloves"), head=(-6, 24, 0))
    crowd = ((-2.95, 4.5, 46, "hips", 3, "angry"), (-3.7, 5.2, 44, "crossed", 8, "angry"), (-0.5, 4.5, -44, "hips", 2, "angry"), (0.5, 4.4, -40, "wave", 11, "shout"), (1.3, 5.3, -36, "phone", 5, "worried"))
    for x, y, turn, pose, seed, mood in crowd:
        folk.person(x, y, turn, pose, seed, mood=mood)
    stage.light("AREA", (6, 12, 7), "#FFD0B0", 900, (6, 17, 0), 4, visible=False)
    extras.fill("#FFDCC0", 260)
    stage.camera((0.3, -1.4, 2.0), (0.5, 7, 2.0), 28)
    return 0.45


def _lathe_machine():
    """A big old lathe of cast iron, along X, that nobody has used for years."""
    iron, steel, brass = solid("#3E7A62", 0.55, 0.2, grime=0.35), solid("#C2C8CC", 0.3, 0.9), solid("#D9A83A", 0.35, 0.8)
    for x, wide in ((-1.35, 0.8), (1.45, 0.55)):
        shapes.slab(iron, wide, 0.7, 0.8, x, 0, bevel=0.05)
    shapes.slab(iron, 3.5, 0.56, 0.24, 0.0, 0, 0.8, bevel=0.03)
    for y in (-0.18, 0.18):
        shapes.slab(steel, 2.5, 0.08, 0.05, 0.45, y, 1.04)
    shapes.slab(iron, 0.95, 0.68, 0.72, -1.3, 0, 1.0, bevel=0.1)
    shapes.lathe(steel, [(0.001, 0), (0.33, 0), (0.33, 0.16), (0.1, 0.18), (0.1, 0.3)], (-0.82, 0, 1.4), 28, rotation=(0, 90, 0))
    shapes.tube(steel, [(-0.6, 0, 1.4), (0.95, 0, 1.4)], 0.085, 16)
    shapes.slab(iron, 0.42, 0.44, 0.5, 1.2, 0, 1.04, bevel=0.06)
    props.wheel(1.52, 0, 1.4, 0.2, "#C8372C", 0.05, 90)
    shapes.slab(iron, 0.55, 0.7, 0.22, 0.15, -0.02, 1.06, bevel=0.04)
    shapes.slab(steel, 0.2, 0.2, 0.18, 0.15, 0.1, 1.28)
    for x, radius in ((0.15, 0.17), (-1.5, 0.12), (-1.1, 0.12)):
        spokes = [(math.cos(i * math.tau / 24) * radius, math.sin(i * math.tau / 24) * radius) for i in range(25)]
        shapes.tube(brass, [(x + a, -0.44, 1.2 + b) for a, b in spokes], 0.02, 6)
        for angle in range(3):
            a, b = math.cos(angle * math.pi / 3) * radius, math.sin(angle * math.pi / 3) * radius
            shapes.tube(brass, [(x - a, -0.44, 1.2 - b), (x + a, -0.44, 1.2 + b)], 0.012, 6)
        shapes.tube(brass, [(x, -0.3, 1.2), (x, -0.46, 1.2)], 0.03, 8)
    props.wheel(-1.85, 0.0, 1.42, 0.4, "#8A2E26", 0.1, 90)


def old_lathe():
    """The shelves of parts are empty; the owner lifts the sheet from his grandfather's machine."""
    stage.sky([(0.0, "#3A4652"), (1.0, "#E8D8B8")], 0.5)
    extras.room(12, 8.4, 5.4, "#8E7A62", "#5E564C", "#3A3630", (2.6, 3.4, 1.9, 2.7))
    for i in range(4):
        shapes.slab(solid("#2A2E30", 0.6), 0.07, 0.1, 1.9, 1.2 + i * 0.93, 8.5, 2.7)
    shapes.slab(glow("#FFE8B8", 5), 3.4, 0.04, 1.9, 2.6, 8.75, 2.7)
    stage.light("SPOT", (3.4, 8.2, 5.0), "#FFE0A0", 2600, (0.2, 4.2, 0.8), 0.2, 40, 0.4)
    props.group(_lathe_machine, (0.3, 4.6, 0), -6, 1.08)
    sheet = solid("#E4DCC6", 0.95, bump=0.4)
    shapes.banner_cloth(sheet, 1.15, 1.2, (1.2, 3.97, 0.5), (0, 0, -6), 0.04, 4, 0.1)
    shapes.box(sheet, (1.17, 0.86, 0.05), (1.76, 4.42, 1.7), (0, 0, -6), 0.02)
    wood = solid("#7A5230", 0.8, grime=0.3)
    for z in (0.5, 1.25, 2.0, 2.75):
        shapes.slab(wood, 3.6, 0.5, 0.06, -3.4, 8.0, z)
    for x in (-5.2, -3.4, -1.6):
        shapes.slab(wood, 0.08, 0.5, 3.1, x, 8.0)
    props.carton(-4.6, 7.95, 1.31, (0.5, 0.4, 0.36), 8)
    props.carton(-2.2, 7.95, 0.56, (0.46, 0.4, 0.34), -12)
    for x, z in ((-2.9, 2.06), (-3.9, 2.81)):
        shapes.lathe(solid("#B9BEC2", 0.4, 0.8), [(0.06, 0), (0.16, 0), (0.16, 0.06), (0.06, 0.06)], (x, 7.9, z), 18)
    at = (-1.55, 3.75)
    folk.officer(*at, 48, "worker", False, 7, "point", mood="calm", old=True, colour="#3A5E8E", gear=("flat_cap", "army_belt"), height=1.0, hands={-1: extras.reach(*at, 48, (-0.85, 4.12, 1.2)), 1: (0.26, -0.2, 0.98)}, grip={-1: "open", 1: "loose"})
    folk.officer(-2.75, 4.7, 40, "worker", False, 3, "crossed", mood="worried", colour="#C8702E", gear=("army_belt",))
    shapes.slab(wood, 0.6, 0.5, 0.45, 2.45, 3.6)
    folk.officer(2.45, 3.6, -34, "worker", False, 5, "seat", mood="worried", colour="#6E8A3E", gear=("beanie",))
    extras.ceiling_lamp(-1.4, 5.6, 3.6, power=260)
    extras.fill("#FFDDB0", 240, 3.8)
    stage.camera((0.0, -0.9, 1.65), (0.05, 6, 1.6), 30)
    return 0.6


def two_suitcases():
    """A family gets off the coach with two suitcases and an address written by hand."""
    stage.sky(props.DUSK, 0.5, clouds=0.6, cloud_colour="#8A5A7A", sun_side=26)
    shapes.ground(wet_paving("#4A4A4E", 0.3, 0.55), 200)
    houses(-22, 19, ROW)
    bus(2.4, 7.2)
    shapes.slab(solid("#5A1A18", 0.4), 1.12, 0.06, 2.4, -2.15, 5.95, 0.4)
    shapes.slab(glow("#FFC070", 1.1), 0.92, 0.04, 2.2, -2.15, 5.9, 0.46)
    for i in range(3):
        shapes.slab(solid("#3A2A2A", 0.7), 0.92, 0.1 - 0.03 * i, 0.16, -2.15, 5.88, 0.46 + i * 0.22)
    shapes.slab(solid("#1B2434", 0.5), 0.12, 0.12, 3.6, -4.0, 6.6)
    shapes.slab(solid("#2E6EA8", 0.5), 1.5, 0.08, 0.9, -4.0, 6.5, 2.8, bevel=0.03)
    extras.lines(solid("#F4F1E8", 0.5), -4.6, 6.44, 3.4, (0.8, 1.15), 0.3, 0.1)
    shapes.slab(solid("#9C958A", 0.8, grime=0.35, bump=0.3), 60, 4.6, 0.1, 0, 3.2, 0, bevel=0.03)
    ground = 0.1
    mother = (-0.25, 3.5)
    folk.person(*mother, 6, "hold", 9, ground, mood="worried", hair="long", hair_colour="#2A1A14", beard=False, top="coat", colour="#B8443A", lining="#F0D8B0", gear=("scarf",), height=1.0, hands={-1: (-0.12, -0.38, 1.2), 1: (0.16, -0.38, 1.2)}, head=(0, 12, 0))
    props.group(lambda: (shapes.slab(solid("#FFF8E0", 0.85), 0.36, 0.01, 0.25), extras.lines(solid("#2E4A8A", 0.8), -0.13, -0.01, 0.19, (0.2, 0.26, 0.14), 0.06, 0.02)), (-0.2, 3.03, ground + 1.17), 6)
    folk.person(-1.35, 3.9, 20, "stand", 5, ground, mood="worried", beard=True, old=False, top="jacket", colour="#3E5A7A", gear=("flat_cap",), hands={-1: (-0.36, -0.1, 0.68), 1: (0.3, -0.05, 0.86)})
    extras.suitcase(-1.72, 3.55, 14, "#8A4A2C", (0.72, 0.26, 0.54), ground)
    folk.put(0.6, 3.35, -10, folk.child(2, colour="#F2C230", mood="scared", gear=("backpack",)), "hold", ground)
    folk.person(1.5, 3.9, -18, "mourn", 12, ground, mood="worried", old=True, beard=False, hair="bun", top="coat", colour="#4E6A4A", gear=("scarf",))
    extras.suitcase(2.15, 3.6, -16, "#2E5E6A", (0.66, 0.26, 0.5), ground)
    folk.person(-2.9, 5.2, 34, "carry", 4, ground, mood="worried", gear=("box",))
    folk.person(3.4, 4.9, -30, "wave", 6, ground, mood="glad")
    folk.person(4.3, 5.3, -36, "rest", 3, ground, mood="worried", gear=("backpack",))
    hanging_lamp(-3.0, 4.6, 5.4)
    stage.light("AREA", (-1.5, 5.6, 2.4), "#FFD8A0", 180, (-0.6, 3.4, 0.8), 1.2, visible=False)
    extras.fill("#FFDDBE", 260, 3.6)
    stage.camera((0.0, -1.0, 1.5), (0.0, 6, 1.95), 30)
    return 0.45


def _candle(x, y, z, tall, radius):
    shapes.lathe(solid("#F6EEDC", 0.6), [(radius, 0), (radius, tall), (0.001, tall)], (x, y, z), 10)
    flame = [(0.004, 0), (radius * 1.1, radius * 1.2), (radius * 0.7, radius * 2.4), (0.004, radius * 4)]
    shapes.lathe(glow("#FFB24A", 9), flame, (x, y, z + tall), 10).pass_index = 1


def _candle_bearer(x, y, turn, seed, mood):
    """A neighbour who holds a lit candle in front of the chest with both hands."""
    angle = math.radians(turn)
    spot = (x + 0.4 * math.sin(angle), y - 0.4 * math.cos(angle))
    hands = {side: (side * 0.05, -0.36, 1.16) for side in (-1, 1)}
    folk.person(x, y, turn, "hold", seed, CURB, mood=mood, gear=(), height=1.0, hands=hands, grip={-1: "fist", 1: "fist"})
    _candle(*spot, CURB + 1.12, 0.3, 0.035)
    props.lamp((spot[0], spot[1] - 0.12, CURB + 1.6), "#FFAE5A", 16, 0.08)


def consulate_vigil():
    """Neighbours with candles at the shut door of a consulate; the phones ring and nobody answers."""
    stage.sky(props.NIGHT, 0.8)
    shapes.ground(wet_paving("#3E3E46", 0.2, 0.55), 200)
    pavement(6.0, 6.0)
    wall = solid("#C9BEA8", 0.9, grime=0.35, bump=0.3)
    shapes.pierced_wall(wall, 14, 8, shapes.arch_outline(2.3, 3.7, True), 0.5, 0.6, (0, 8.8, 0))
    shapes.slab(desk.wood("#3A1E12", "#6E4226", 0.4), 2.3, 0.1, 3.7, 0, 9.2, 0.5)
    shapes.slab(solid("#1E1210", 0.8), 0.05, 0.12, 3.7, 0, 9.14, 0.5)
    iron = solid("#1A1C22", 0.4, 0.6)
    for i in range(9):
        shapes.tube(iron, [(-1.1 + i * 0.275, 8.95, 0.5), (-1.1 + i * 0.275, 8.95, 3.6)], 0.025, 6)
    for z in (1.1, 2.6):
        shapes.box(iron, (2.3, 0.05, 0.08), (0, 8.95, z))
    for side in (-1, 1):
        shapes.slab(window_pane(0.0), 1.5, 0.1, 2.3, side * 3.4, 8.74, 1.5)
        for i in range(6):
            shapes.tube(iron, [(side * 3.4 - 0.7 + i * 0.28, 8.62, 1.4), (side * 3.4 - 0.7 + i * 0.28, 8.62, 3.9)], 0.025, 6)
        shapes.lathe(glow("#FFC47E", 12), [(0.01, 0), (0.15, 0.1), (0.13, 0.32), (0.01, 0.4)], (side * 1.75, 8.4, 2.9), 14).pass_index = 1
        props.lamp((side * 1.75, 8.1, 3.0), "#FFB868", 80, 0.2)
    shapes.slab(solid("#D9B04A", 0.35, 0.7), 0.7, 0.05, 0.5, 1.95, 8.72, 1.6, bevel=0.02)
    extras.lines(solid("#5A3E1A", 0.7), 1.7, 8.68, 1.98, (0.5, 0.36, 0.44), 0.12, 0.04)
    pole = solid("#D9B04A", 0.35, 0.7)
    shapes.tube(pole, [(-2.4, 8.8, 3.3), (-2.4, 7.5, 5.0)], 0.05, 8)
    shapes.banner_cloth(flag_cloth(("#D9782E", "#1E3E4E", "#D9782E")), 2.0, 1.25, (-2.4, 7.6, 3.6), (0, 0, 6), 0.1, 5, 0.2)
    neighbours = ((-0.62, 4.5, 10, 9, "candle", "worried"), (0.55, 4.6, -8, 7, "phone", "scared"), (-1.75, 4.8, 24, 5, "portrait", "worried"), (1.7, 4.8, -24, 2, "candle", "scared"), (-2.85, 5.3, 32, 12, "candle", "worried"), (2.85, 5.3, -32, 4, "phone", "angry"), (-1.15, 6.3, 12, 8, "candle", "worried"), (0.0, 6.5, 0, 6, "candle", "worried"), (1.15, 6.3, -12, 10, "candle", "worried"), (-3.9, 6.2, 34, 3, "phone", "worried"), (3.95, 6.2, -34, 1, "candle", "worried"))
    for x, y, turn, seed, thing, mood in neighbours:
        if thing == "candle":
            _candle_bearer(x, y, turn, seed, mood)
        else:
            folk.person(x, y, turn, "phone" if thing == "phone" else "hold", seed, CURB, mood=mood, gear=(thing,))
    for i in range(13):
        _candle(-2.2 + i * 0.36, 4.05 + 0.1 * (i * 7 % 3), CURB, 0.12 + 0.05 * (i % 3), 0.04)
    for x in (-1.4, 0, 1.4):
        props.lamp((x, 3.9, 0.5), "#FFA850", 30, 0.15)
    extras.fill("#C8D0FF", 120)
    stage.camera((0.0, -1.0, 1.55), (0.0, 7, 1.95), 29)
    return 0.7


def bank_queue():
    """From behind the counter: a drawer with little money and a queue that goes out to the street."""
    stage.sky(props.DAY, 0.7)
    extras.room(13, 13, 6.0, "#D8CDB4", solid("#B4A88E", 0.3, grime=0.15), "#C8BC9E", (0, 3.4, 4.2, 0.0))
    marble, brass, wood = solid("#E8E0CC", 0.35, grime=0.1), solid("#D9A83A", 0.3, 0.8), desk.wood("#4A2A16", "#8A5630", 0.35)
    shapes.ground(solid("#9A948A", 0.8, grime=0.3), 200, -0.12)
    houses(-22, 30, ROW)
    for side in (-1, 1):
        for y in (8.0, 11.6):
            shapes.lathe(marble, [(0.5, 0), (0.5, 0.2), (0.38, 0.3), (0.34, 5.2), (0.48, 5.5), (0.5, 6)], (side * 3.7, y, 0), 28)
    shapes.slab(wood, 9, 0.75, 0.98, 0, 2.55, bevel=0.02)
    shapes.slab(marble, 9.2, 0.95, 0.06, 0, 2.55, 0.98, bevel=0.015)
    for x in (-2.9, 0.75, 2.9):
        shapes.tube(brass, [(x, 2.8, 1.04), (x, 2.8, 2.5)], 0.03, 10)
    shapes.tube(brass, [(-4.5, 2.8, 2.5), (4.5, 2.8, 2.5)], 0.035, 10)
    drawer = solid("#3A3E44", 0.5, 0.4)
    shapes.slab(drawer, 1.15, 0.5, 0.05, 0.85, 2.32, 1.04)
    for y in (2.08, 2.56):
        shapes.slab(drawer, 1.15, 0.03, 0.13, 0.85, y, 1.04)
    for i in range(5):
        shapes.slab(drawer, 0.03, 0.5, 0.13, 0.29 + i * 0.28, 2.32, 1.04)
    extras.banknotes(0.43, 2.3, 1.09, 2, 90, (0.3, 0.17, 0.035))
    shapes.box(solid("#7FA878", 0.8), (0.17, 0.3, 0.012), (0.99, 2.3, 1.1), (0, 0, 7))
    folk.person(-1.2, 2.0, 96, "halt", 9, mood="scared", hair="bun", hair_colour="#4A2418", beard=False, old=False, top="jacket", colour="#2E5E9C", lining="#F4F1E8", gear=("collar",), height=1.0)
    rng = random.Random(8)
    front = ((-0.55, 3.55, 6, "point", 4, "angry"), (0.45, 3.5, -4, "crossed", 7, "worried"), (1.5, 3.6, -22, "surrender", 12, "angry"), (2.5, 3.9, -30, "phone", 2, "worried"))
    for x, y, turn, pose, seed, mood in front:
        folk.person(x, y, turn, pose, seed, mood=mood)
    for i in range(16):
        folk.person(math.sin(i * 0.55) * 1.9 + rng.uniform(-0.15, 0.15), 4.9 + i * 0.78, rng.uniform(-24, 24), ("stand", "rest", "crossed", "hold", "phone")[i % 5], 20 + i, mood=("worried", "angry", "worried", "scared")[i % 4])
    for x in (-2, 2):
        extras.ceiling_lamp(x, 6.0, 4.4, "#FFE8C0", 340, "#C9A24A")
    stage.light("AREA", (0, 10, 5.6), "#FFF0D8", 460, (0, 9, 0), 4, visible=False)
    extras.fill("#FFEBD0", 200, 3.5)
    stage.camera((0.1, -0.7, 1.95), (0.1, 6, 1.45), 30)
    return 0.15


def one_nurse():
    """Forty chairs, sixty people and one nurse."""
    stage.sky([(0.0, "#20303A"), (1.0, "#8AA0B0")], 0.4)
    extras.room(12, 10.5, 4.2, "#A9CFC4", solid("#C6D0CC", 0.35, grime=0.15), "#E0E6E2")
    shapes.slab(solid("#5E9A8E", 0.8), 12, 0.04, 1.1, 0, 10.38)
    white, red = solid("#F6F7F4", 0.5), solid("#D8322A", 0.5)
    shapes.slab(white, 1.5, 0.06, 1.5, -2.6, 10.36, 2.2)
    shapes.slab(red, 1.1, 0.04, 0.36, -2.6, 10.31, 2.77)
    shapes.slab(red, 0.36, 0.04, 1.1, -2.6, 10.31, 2.4)
    shapes.slab(solid("#14181C", 0.4), 1.9, 0.1, 0.95, 2.5, 10.34, 2.6, bevel=0.03)
    extras.digits("60", 1.95, 10.26, 2.75, 0.62, glow("#FF4A2E", 5))
    shapes.slab(solid("#7A9A94", 0.6), 1.7, 0.08, 2.5, 0, 10.36)
    for side in (-1, 1):
        shapes.slab(glow("#EAF6FF", 9), 0.3, 3.0, 0.05, side * 2.6, 6.5, 4.14)
        stage.light("AREA", (side * 2.6, 6.2, 4.0), "#EEF8FF", 230, (side * 2.4, 6.0, 0), 2.5, visible=False)
    seats = solid("#E0702E", 0.45)
    seed = 1
    for row in range(5):
        y = 4.4 + row * 1.15
        for side in (-1, 1):
            for k in range(3):
                x = side * (1.45 + k * 0.92)
                shapes.slab(seats, 0.6, 0.5, 0.05, x, y, 0.42, bevel=0.02)
                shapes.box(seats, (0.6, 0.05, 0.5), (x, y + 0.27, 0.74), (-8, 0, 0), 0.02)
                shapes.slab(solid("#4A5054", 0.5, 0.5), 0.5, 0.06, 0.42, x, y)
                mood = ("worried", "scared", "worried", "calm")[seed % 4]
                folk.person(x, y - 0.02, side * -10, "seat", seed, mood=mood, gear=("medical_mask",) if seed % 5 else ("medical_mask", "blanket"))
                seed += 1
    for i, (x, y) in enumerate(((-4.6, 6.4), (4.7, 6.2), (-4.7, 8.2), (4.8, 8.0), (-0.7, 9.4), (0.7, 9.5), (-1.6, 9.7), (1.7, 9.8))):
        folk.person(x, y, -14 if x > 0 else 14, ("crossed", "mourn", "rest", "stand")[i % 4], 40 + i, mood="worried", gear=("medical_mask",))
    folk.person(0.0, 3.6, 2, "carry", 9, mood="worried", hair="bun", hair_colour="#5A2E1A", beard=False, old=False, glasses=False, top="shirt", colour="#F4F8F6", lining="#3E8C8A", trousers="#EDF2F0", height=1.0, gear=("medical_mask", "stethoscope", "folder"))
    folk.put(-0.75, 4.5, 16, folk.child(3, colour="#F2C230", mood="scared", gear=("medical_mask",)), "hold", head=(0, -8, 0))
    folk.person(0.85, 4.7, -14, "surrender", 7, mood="angry", gear=("medical_mask",))
    extras.fill("#FFF0E0", 200)
    stage.camera((0.0, -0.9, 1.85), (0.0, 6, 1.4), 30)
    return 0.1


SCENES = {
    "pump_queue": pump_queue, "old_lathe": old_lathe, "two_suitcases": two_suitcases, "consulate_vigil": consulate_vigil,
    "bank_queue": bank_queue, "one_nurse": one_nurse,
}
