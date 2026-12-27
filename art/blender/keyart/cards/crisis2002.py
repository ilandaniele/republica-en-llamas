"""The bank that shut in 2002, the plan for mothers and fathers, and the exchange that opened again in 2015."""

import math
import random

from .. import buildings, desk, shapes, stage, wheels
from ..shading import flag_cloth, glow, solid, wet_paving
from . import eras, extras, folk, props
from .danger import PALE_ROW
from .globe import official, palace_room
from .laboratory import _armchair
from .streets import ROW, houses, pavement


def _bank_front(y, width=17.0):
    """A bank of grey stone with its columns, every opening behind a metal blind."""
    stone, trim = solid("#C8BEA8", 0.9, grime=0.45, bump=0.2), solid("#E4DAC4", 0.85, grime=0.3)
    shapes.slab(stone, width, 6, 8.5, 0, y + 3.4)
    for i in range(6):
        x = -width / 2 + 1.0 + i * (width - 2) / 5
        shapes.lathe(trim, [(0.62, 0), (0.62, 0.3), (0.46, 0.5), (0.4, 5.7), (0.6, 5.72), (0.62, 6.3)], (x, y, 0.14), 24)
        if i < 5:
            middle = x + (width - 2) / 10
            eras.shutter(middle, y + 0.3, 0.14, 2.2, 3.7, "#9AA2A8")
            shapes.slab(trim, 2.6, 0.2, 0.28, middle, y + 0.28, 3.84)
            shapes.slab(solid("#1E2830", 0.2), 1.9, 0.1, 1.3, middle, y + 0.38, 4.5)
    shapes.slab(trim, width + 0.6, 1.8, 1.5, 0, y + 0.4, 6.44)
    shapes.slab(trim, width + 1.2, 2.2, 0.35, 0, y + 0.4, 7.94)


def duhalde_2002():
    """A soup pot on the street, in front of a bank that keeps its blinds down."""
    stage.sky([(0.45, "#4A4E54"), (0.5, "#D8C8B8"), (0.56, "#A8B0BC"), (0.7, "#7E92AC"), (1.0, "#4E6A92")], 0.75, clouds=0.9, cloud_colour="#C8C4C4")
    props.sun("#FFDDB4", 2.0, (0.6, 0.8, -0.6))
    shapes.ground(wet_paving("#6E6A68", 0.3, 0.5), 200)
    pavement(10.0, 5)
    _bank_front(11.2)
    houses(-34, 11.6, PALE_ROW[:3])
    houses(9.6, 11.6, PALE_ROW[2:])
    pot = (-0.75, 4.7)
    for k in range(3):
        a = k * math.tau / 3 + 0.5
        shapes.slab(solid("#8A5A44", 0.95, bump=0.4), 0.2, 0.3, 0.42, pot[0] + math.cos(a) * 0.42, pot[1] + math.sin(a) * 0.42)
    props.flames(*pot, 0.02, 0.42)
    props.lamp((pot[0], pot[1] - 0.7, 0.4), "#FF8A3A", 120, 0.3)
    eras.stew_pot(*pot, 0.44, 0.62, 0.72)
    cook = (-1.5, 5.15)
    folk.person(*cook, 48, "stand", 9, mood="calm", hair="bun", beard=False, old=False, top="hoodie", colour="#C8452E", gear=("apron", "scarf"), height=1.08, hands={1: (0.14, -0.6, 1.5), -1: (-0.2, -0.42, 1.12)}, grip={1: "fist", -1: "open"})
    shapes.tube(solid("#C9CDD2", 0.3, 0.9), [(-0.98, 4.82, 1.62), (-0.82, 4.7, 1.05)], 0.02, 8)
    extras.table(-3.15, 4.75, 1.7, 0.75, "#9A6E40")
    for i in range(6):
        extras.loaf(-3.75 + (i % 3) * 0.42, 4.6 + (i // 3) * 0.28, 0.78, 20 + i * 13, 1.2)
    for i in range(4):
        shapes.lathe(solid("#E8E4DA", 0.4), [(0.001, 0), (0.08, 0), (0.15, 0.08), (0.14, 0.08), (0.001, 0.02)], (-2.5, 4.55 + i * 0.03, 0.78 + i * 0.03), 18)
    folk.person(-3.1, 5.5, 14, "carry", 5, mood="calm", colour="#3E6EA8", beard=True, gear=("beanie",))
    line = [(0.75, 4.6), (1.6, 5.0), (2.4, 5.6), (3.2, 6.1), (4.0, 6.7), (4.8, 7.2), (5.7, 7.6), (6.6, 8.0), (7.6, 8.3), (8.6, 8.5)]
    gears = ((), ("beanie",), ("scarf",), ("flat_cap",), ("backpack",))
    for i, (x, y) in enumerate(line):
        folk.person(x, y, -56 + (i * 37 % 18), ("carry", "hold", "mourn", "crossed")[i % 4], i + 4, mood="worried", gear=gears[i % 5])
    shapes.lathe(solid("#E8E4DA", 0.4), [(0.001, 0), (0.08, 0), (0.15, 0.08), (0.14, 0.08), (0.001, 0.02)], (0.42, 4.38, 1.04), 18)
    folk.put(1.15, 4.15, -44, folk.child(1, mood="worried", colour="#F2C230"), "hold")
    folk.put(-2.35, 3.9, 50, folk.child(2, mood="calm", colour="#4E8A5E"), "stand")
    props.dog(2.35, 4.15, 0, 40)
    extras.fill("#FFE0C4", 280, 4.6)
    stage.camera((0.1, -1.5, 1.7), (0.1, 8, 2.05), 28)
    return 0.25


def _balloon(x, y, z, tone, size=0.26):
    eras.ball(solid(tone, 0.25, coat=0.6), x, y, z, size, 1.2)
    shapes.tube(solid("#F4F1E8", 0.8), [(x, y, z - size * 1.2), (x + 0.06, y, z - size * 1.2 - 0.5), (x, y, z - size * 1.2 - 1.0)], 0.008, 4)


BALLOONS = ("#F2C230", "#74ACDF", "#F8F4EA", "#5EAA5E", "#E8702E")


def _coins(x, y, z, size=0.42):
    """Two coins and the arrows between them: the sign of an exchange house."""
    for side, tone in ((-1, "#E8B83A"), (1, "#7AB86E")):
        for radius, out, colour in ((size, 0.0, tone), (size * 0.74, 0.03, "#F6ECC8"), (size * 0.6, 0.04, tone)):
            shapes.lathe(solid(colour, 0.5), [(0.001, 0), (radius, 0), (radius, 0.04), (0.001, 0.04)], (x + side * size * 2.1, y - out, z), 28, rotation=(90, 0, 0))
    for side in (-1, 1):
        extras.arrow(solid("#F4F1E8", 0.6), (x - side * size * 0.85, z + side * size * 0.4), (x + side * size * 0.85, z + side * size * 0.4), y - 0.06, size * 0.2)


def _exchange_front(y):
    """A house of exchange with a wide counter window; its blind goes up halfway."""
    wall, frame = solid("#E8DCC0", 0.85, grime=0.25), solid("#2E5E8A", 0.5)
    shapes.pierced_wall(wall, 9.0, 5.2, shapes.arch_outline(5.6, 2.5, False), 0.95, 0.3, (0, y, 0))
    shapes.slab(frame, 9.0, 0.2, 0.95, 0, y - 0.02)
    shapes.slab(solid("#F4EEDC", 0.4), 6.0, 0.8, 0.08, 0, y - 0.2, 0.93, bevel=0.02)
    shapes.slab(frame, 7.4, 0.24, 1.15, 0, y - 0.14, 3.78, bevel=0.03)
    _coins(0, y - 0.3, 4.35)
    shapes.slab(solid("#D8C49A", 0.9), 5.9, 0.1, 3.2, 0, y + 2.6, 0.6)
    for side in (-1, 1):
        shapes.slab(solid("#B8A27A", 0.9), 0.1, 2.6, 3.2, side * 2.9, y + 1.4, 0.6)
        shapes.slab(solid("#5E6A74", 0.4, 0.6), 0.1, 0.12, 2.6, side * 2.8, y - 0.02, 0.95)
    shapes.slab(solid("#8E7E5E", 0.9), 5.9, 2.6, 0.1, 0, y + 1.4, 3.6)
    eras.shutter(0, y - 0.05, 2.85, 5.6, 0.65)
    props.lamp((0, y + 0.8, 3.0), "#FFE4B0", 260, 0.4)


def cambiemos_2015():
    """The exchange house lifts its blind, and people bring suitcases and bills under the balloons."""
    stage.sky(props.DAY, 0.85, clouds=0.6, cloud_colour="#FFFFFF", sun_side=36)
    props.sun("#FFE6C0", 3.8, (0.6, 0.8, -0.6))
    shapes.ground(wet_paving("#8E8A84", 0.35, 0.42), 200)
    pavement(8.0, 5)
    _exchange_front(8.6)
    houses(-34.4, 8.7, ROW[:4])
    houses(4.6, 8.7, ROW[2:])
    for i, x in enumerate((-17, 2, 18)):
        buildings.office(x, 34, 13, 10, 20 + 6 * (i % 2), 60 + i, 0, 0.25)
    official(-0.9, 9.6, 8, "carry", 2, "#3A4A6E", mood="glad", height=1.02)
    official(1.1, 9.6, -8, eras.RAISED, 5, "#6A3A4E", mood="glad", height=1.02, gear=("bill",))
    extras.banknotes(-0.4, 8.3, 1.01, 28, 0, (0.3, 0.16, 0.04))
    folk.person(2.35, 7.5, 176, "surrender", 7, 0.14, mood="glad", colour="#5E6A74", top="shirt", height=1.04, hands={-1: (-0.24, -0.3, 2.02), 1: (0.24, -0.3, 2.02)})
    shapes.slab(solid("#4A5058", 0.5, 0.5), 5.6, 0.12, 0.1, 0, 8.5, 2.8)
    for x, y, turn, stance, seed, gear, tone in ((-2.75, 4.9, 146, "walk", 4, (), "#8A4A2C"), (-1.35, 5.6, 166, eras.RAISED, 6, ("bill",), "#3E6E8A"), (0.25, 5.1, 184, eras.RAISED, 9, ("bill",), "#B8452E"), (3.2, 4.8, 212, "walk", 11, (), "#4E7A4E")):
        folk.person(x, y, turn, stance, seed, mood="glad", gear=gear)
        extras.suitcase(x + 0.55, y - 0.1, 16, tone, (0.62, 0.24, 0.5))
    for x, y, turn, stance, seed, gear in ((-3.8, 5.4, 40, eras.RAISED, 3, ("bill",)), (1.75, 4.5, -24, "cheer", 5, ("bill",)), (4.4, 5.8, -40, "wave", 8, ())):
        folk.person(x, y, turn, stance, seed, mood="glad", gear=gear)
    folk.put(-1.95, 4.1, 24, folk.child(1, colour="#74ACDF", mood="glad"), "cheer")
    rng = random.Random(5)
    for i in range(30):
        x, y = rng.uniform(-5.4, 5.4), rng.uniform(4.6, 7.6)
        _balloon(x, y, 3.0 + abs(x) * 0.22 + rng.uniform(0, 1.5), BALLOONS[i % 5], rng.uniform(0.2, 0.3))
    extras.fill("#FFE8D0", 300, 5)
    stage.camera((0.0, -1.6, 1.8), (0.0, 8, 2.4), 28)
    return 0.1


def swapped_deposits():
    """Dollars go in on one side of the counter and pesos come out; the saver does not agree."""
    stage.sky(props.DAY, 0.6)
    extras.room(12.5, 10, 4.8, "#C8BC9E", solid("#A89C84", 0.3, grime=0.15), "#A89C82")
    marble, wood = solid("#E4DCC8", 0.35, grime=0.1), desk.wood("#4A2A16", "#8A5630", 0.35)
    for x in (-4.6, 4.6):
        shapes.lathe(marble, [(0.5, 0), (0.5, 0.2), (0.38, 0.3), (0.34, 4.0), (0.5, 4.3), (0.5, 4.8)], (x, 8.4, 0), 28)
    eras.shutter(0, 9.9, 0.0, 4.2, 3.1, "#8E969C")
    shapes.slab(wood, 4.4, 0.24, 0.4, 0, 9.8, 3.1)
    shapes.slab(wood, 2.6, 3.8, 0.98, 0, 4.9, bevel=0.02)
    shapes.slab(marble, 2.8, 4.0, 0.07, 0, 4.9, 0.98, bevel=0.015)
    green, violet = solid("#6EA868", 0.8), solid("#B87AB0", 0.8)
    for i in range(16):
        column, level = i % 4, i // 4
        for side, tone in ((-1, violet), (1, green)):
            shapes.box(tone, (0.36, 0.19, 0.055), (side * (0.52 + 0.4 * (column % 2)), 3.3 + 0.24 * (column // 2), 1.08 + level * 0.06), (0, 0, (i * 17 % 7) - 3), 0.003)
            shapes.box(solid("#F0E6C8", 0.7), (0.07, 0.195, 0.057), (side * (0.52 + 0.4 * (column % 2)), 3.3 + 0.24 * (column // 2), 1.08 + level * 0.06), (0, 0, (i * 17 % 7) - 3))
    extras.arrow(green, (0.5, 0.84), (-0.5, 0.84), 2.96, 0.07)
    extras.arrow(violet, (-0.5, 0.6), (0.5, 0.6), 2.96, 0.07)
    clerk, saver = (-1.75, 3.75), (1.75, 3.7)
    official(*clerk, 72, "stand", 6, "#4E6A8A", mood="worried", glasses=True, hair="short", height=1.0, hands={-1: (-0.22, -0.5, 1.12), 1: extras.reach(*clerk, 72, (-0.95, 3.3, 1.38))}, elbows={-1: (-1, 0.2, -0.6), 1: (0.6, 0.3, -0.8)}, grip={-1: "open", 1: "open"}, gear=("tie",))
    folk.person(*saver, -70, "stand", 4, mood="shout", colour="#C8452E", old=True, beard=False, hair="bald", height=1.0, hands={1: (0.34, -0.3, 1.86), -1: extras.reach(*saver, -70, (0.95, 3.35, 1.36))}, elbows={-1: (-0.6, 0.3, -0.8), 1: (1, 0, 0)}, grip={1: "fist", -1: "open"})
    folk.person(2.75, 5.2, -50, "surrender", 9, mood="angry", colour="#8A5A9C", gear=())
    folk.person(3.4, 6.4, -46, "crossed", 7, mood="angry", colour="#4E8A5E")
    folk.person(2.3, 7.4, -30, eras.FIST_UP, 3, mood="shout", colour="#D9A02E", gear=())
    official(-2.7, 6.3, 46, "phone", 8, "#3A4256", mood="scared", gear=("phone", "tie"))
    folk.officer(-3.5, 5.0, 50, "police", True, 5, "crossed", mood="calm")
    for x in (-1.6, 1.8):
        extras.ceiling_lamp(x, 5.6, 3.6, "#FFE8C0", 330, "#C9A24A")
    extras.fill("#FFE8CC", 230, 3.6)
    stage.camera((0.0, -0.9, 1.95), (0.0, 6, 1.5), 30)
    return 0.25


def social_plan():
    """Mothers and fathers queue at the town hall to sign for the plan."""
    stage.sky(props.DAY, 0.7)
    extras.room(13, 11, 4.4, "#B8C4A8", solid("#9A8E78", 0.4, grime=0.25), "#8E927E", (-4.2, 1.8, 2.2, 1.4))
    shapes.slab(solid("#6E9078", 0.9, grime=0.3), 13, 0.04, 1.2, 0, 10.94)
    shapes.banner_cloth(flag_cloth(), 2.4, 1.48, (-1.6, 10.85, 2.35), (0, 0, 0), 0.02, 3)
    extras.table(-1.15, 3.6, 2.9, 0.95, "#8A6238")
    for x, count, seed in ((-2.25, 9, 2), (-1.85, 5, 5)):
        desk.pile(x, 3.7, 0.78, count, 5, seed)
    paper = solid("#F8F4E8", 0.9)
    for i in range(4):
        shapes.box(paper, (0.34, 0.46, 0.008), (-0.45 + i * 0.01, 3.5, 0.785 + i * 0.008), (0, 0, 6 - i * 4))
    extras.lines(solid("#5A5E68", 0.8), -0.6, 3.27, 0.79, (0.2,), 0.1, 0.01)
    for i in range(5):
        shapes.box(solid("#6A7080", 0.8), (0.24, 0.022, 0.004), (-0.43, 3.65 - i * 0.075, 0.818), (0, 0, -6))
    clerk = (-1.35, 4.55)
    folk.person(*clerk, 4, "seat", 9, 0.05, mood="calm", glasses=True, hair="curly", hair_colour="#8A3A20", old=False, beard=False, colour="#4E9AA8", hands={-1: (-0.2, -0.56, 0.84), 1: extras.reach(*clerk, 4, (-0.75, 3.85, 0.92), 0.05)}, grip={-1: "open", 1: "open"})
    mother = (0.55, 3.75)
    folk.person(*mother, -62, "stand", 1, mood="worried", beard=False, hair="long", old=False, colour="#D9702E", lean=24, height=0.97, head=(0, 12, 0), hands={-1: extras.reach(*mother, -62, (-0.3, 3.55, 0.92), 0, 0.97), 1: extras.reach(*mother, -62, (0.05, 3.3, 0.94), 0, 0.97)}, elbows={-1: (-0.6, 0.5, -0.6), 1: (0.6, 0.5, -0.6)}, grip={-1: "fist", 1: "open"})
    shapes.tube(solid("#2E4A8A", 0.4), [(-0.36, 3.5, 0.83), (-0.28, 3.52, 1.02)], 0.012, 6)
    folk.put(1.1, 3.35, -24, folk.child(1, mood="calm", colour="#F2C230"), "stand")
    line = [(1.75, 4.5), (2.5, 5.2), (3.2, 5.9), (3.7, 6.7), (3.4, 7.6), (2.6, 8.2), (1.7, 8.6), (0.8, 8.8), (-0.1, 9.0), (-1.0, 9.1), (-1.9, 9.1), (-2.8, 9.0)]
    for i, (x, y) in enumerate(line):
        folk.person(x, y, -40 + i * 7, ("hold", "crossed", "rest", "mourn")[i % 4], i + 2, mood=("worried", "calm", "worried")[i % 3], gear=(("backpack",), (), ("scarf",), ("flat_cap",))[i % 4])
        if i % 3 == 0:
            folk.put(x - 0.62, y - 0.3, -20, folk.child(i % 4 + 1, mood=("calm", "worried")[i % 2]), ("stand", "hold")[i % 2])
    for x in (-1.6, 2.2):
        for y in (3.6, 7.6):
            shapes.box(glow("#F0F8FF", 5), (1.7, 0.16, 0.06), (x, y, 4.3))
            stage.light("AREA", (x, y, 4.2), "#EAF4FF", 130, (x, y, 0), 1.6, visible=False)
    extras.fill("#FFE8D0", 220, 4)
    stage.camera((0.1, -1.0, 1.85), (0.1, 6, 1.5), 30)
    return 0.25


def _calendar(x, y, z, turn=0.0):
    """A desk calendar: a red header, a grid of days without numbers and one day circled."""
    def build():
        shapes.box(solid("#F8F4E8", 0.85), (0.66, 0.02, 0.6), (0, 0, 0.31), (-14, 0, 0))
        shapes.box(solid("#F8F4E8", 0.85), (0.66, 0.02, 0.6), (0, 0.16, 0.31), (14, 0, 0))
        def face(tone, wide, tall, px, pz, out=0.014):
            shapes.box(solid(tone, 0.8), (wide, 0.006, tall), (px, (pz - 0.31) * 0.249 - out, pz), (-14, 0, 0))
        face("#D8322A", 0.62, 0.13, 0, 0.52)
        for row in range(4):
            for column in range(7):
                face("#8E98A4" if column < 5 else "#E08A7A", 0.052, 0.05, -0.258 + column * 0.086, 0.4 - row * 0.095)
        ring = [(0.0 + 0.07 * math.cos(a * math.tau / 16), (0.21 + 0.07 * math.sin(a * math.tau / 16) - 0.31) * 0.249 - 0.026, 0.21 + 0.07 * math.sin(a * math.tau / 16)) for a in range(17)]
        shapes.tube(solid("#E0281E", 0.5), ring, 0.012, 6)

    props.group(build, (x, y, z), turn)


def early_election():
    """Nobody sits at the president's desk: only a calendar and a ballot box."""
    stage.sky(props.DUSK, 0.6)
    palace_room(8.6)
    window = shapes.arch_outline(2.2, 3.4, True)
    for side in (-1, 1):
        shapes.panel(glow("#F2B888", 0.9), [(px + side * 4.4, pz + 0.9) for px, pz in window], 8.5)
        shapes.band(solid("#E8D8B0", 0.6), [(px + side * 4.4, pz + 0.9) for px, pz in window], 0.14, 0.08, (0, 8.5, 0))
        for k in (-0.37, 0.37):
            shapes.slab(solid("#E8D8B0", 0.6), 0.07, 0.06, 3.3, side * 4.4 + k, 8.46, 0.9)
        shapes.slab(solid("#E8D8B0", 0.6), 2.2, 0.06, 0.07, side * 4.4, 8.46, 2.4)
    wood, gold = desk.wood("#4A2414", "#9A5A34", 0.25), solid("#D9B04A", 0.3, 0.8)
    top = 0.92
    for side in (-1, 1):
        shapes.slab(wood, 1.05, 1.3, 0.86, side * 1.5, 4.3, bevel=0.03)
        shapes.slab(gold, 0.8, 0.02, 0.03, side * 1.5, 3.64, 0.16)
        shapes.slab(gold, 0.8, 0.02, 0.03, side * 1.5, 3.64, 0.7)
    shapes.slab(wood, 2.2, 0.1, 0.8, 0, 3.85)
    shapes.slab(wood, 4.4, 1.55, 0.08, 0, 4.3, top - 0.08, bevel=0.025)
    shapes.slab(solid("#2E5E48", 0.7), 1.9, 0.9, 0.012, 0, 4.15, top)
    props.group(_armchair(solid("#7A2A26", 0.35, coat=0.4)), (0.0, 5.75, 0.1), 14, 1.45)
    props.flagpole(flag_cloth(), 2.45, 7.0, 3.7, 1.5, 0, 3, 0.75)
    eras.ballot_box(0.78, 4.1, top, -10, (0.78, 0.56, 0.62), "#C08048")
    shapes.box(solid("#FFFDF4", 0.8), (0.24, 0.014, 0.3), (0.78, 4.1, top + 0.74), (0, 7, -10))
    _calendar(-0.62, 3.95, top, 8)
    for i, tone in enumerate(("#74ACDF", "#F4F1E8", "#74ACDF")):
        shapes.box(solid(tone, 0.7), (1.0, 0.075, 0.014), (-1.6, 3.8 + i * 0.076, top + 0.012), (0, 0, 0))
        shapes.box(solid(tone, 0.7), (0.014, 0.075, 0.42), (-2.21, 3.8 + i * 0.076, top - 0.2))
    desk.mate(0.1, 3.75, top, 30)
    shapes.lathe(gold, [(0.13, 0), (0.12, 0.03), (0.02, 0.05), (0.02, 0.46), (0.001, 0.46)], (1.75, 4.45, top), 18)
    shapes.lathe(solid("#2E8A5E", 0.3, coat=0.5), [(0.25, 0.38), (0.2, 0.52), (0.06, 0.6), (0.001, 0.61)], (1.75, 4.45, top), 26, caps=False)
    props.lamp((1.72, 4.35, top + 0.34), "#FFD890", 70, 0.12)
    stage.light("SPOT", (0.2, 1.6, 4.7), "#FFECC8", 620, (0.1, 4.3, 1.1), 0.3, 46, 0.7, visible=False)
    stage.light("AREA", (0, 7.0, 4.9), "#FFD0A0", 380, (0, 7, 0), 3, visible=False)
    extras.fill("#FFDCC0", 120, 4.2)
    stage.camera((0.0, -0.1, 1.85), (0.05, 5, 1.42), 30)
    return 0.45


def _flap_board(y, z):
    """A board of flaps caught in the middle of a turn: every row climbs."""
    shapes.slab(solid("#12161C", 0.5), 7.0, 0.2, 2.35, 0, y, z, bevel=0.04)
    rng = random.Random(6)
    for row in range(4):
        base = z + 1.8 - row * 0.52
        for i, tone in enumerate((("#74ACDF", "#F4F1E8", "#74ACDF"), ("#5EAA5E", "#F4F1E8", "#5EAA5E"), ("#3E5EA8", "#F2C230", "#3E5EA8"), ("#E8702E", "#F4F1E8", "#5EAA5E"))[row]):
            shapes.slab(glow(tone, 0.9), 0.66, 0.02, 0.12, -3.0, y - 0.12, base + 0.24 - i * 0.12)
        for column in range(9):
            x = -2.2 + column * 0.52
            flap = rng.random()
            shapes.slab(solid("#2A3038", 0.5), 0.46, 0.03, 0.4, x, y - 0.11, base - 0.02)
            if flap < 0.45:
                shapes.box(solid("#F2C230", 0.6), (0.44, 0.02, 0.2), (x, y - 0.21, base + 0.22), (-62 + 40 * flap, 0, 0))
            else:
                extras.lines(glow("#F4E8C0", 1.6), x - 0.14, y - 0.135, base + 0.19, (0.28,), 0.1, 0.09)
        extras.arrow(glow("#5EE07A", 2.4), (2.75, base), (3.1, base + 0.36), y - 0.13, 0.08)


def cepo_lifted():
    """December 2015: the rates turn on the board and everybody leans on the counter."""
    stage.sky(props.DAY, 0.7)
    extras.room(12.5, 9, 5.0, "#D8C8A0", solid("#A89878", 0.35, grime=0.15), "#B0A080")
    wood, marble = desk.wood("#4A2A16", "#96603A", 0.35), solid("#EDE6D4", 0.35)
    _flap_board(8.7, 2.35)
    shapes.slab(wood, 9.4, 0.9, 1.05, 0, 6.4)
    shapes.slab(marble, 9.6, 1.1, 0.07, 0, 6.4, 1.05, bevel=0.015)
    for x in (-3.0, 0.1, 3.0):
        extras.banknotes(x - 0.3, 6.3, 1.12, 24, 0, (0.28, 0.15, 0.036))
    leaf = solid("#3E7A3E", 0.8)
    for k in range(4):
        for i in range(16):
            t = i / 15
            x, z = -4.4 + (k + t) * 2.2, 5.0 - 0.1 - 0.42 * math.sin(math.pi * t)
            eras.ball(leaf, x, 8.0, z, 0.1)
            if i % 3 == 1:
                eras.ball(glow(("#FF5A3A", "#FFD23A", "#5AB4FF")[(i + k) % 3], 2.2), x, 7.88, z - 0.05, 0.06)
    for x, turn, stance, seed, gear in ((-2.0, 6, "carry", 2, ("tie",)), (0.9, -4, eras.RAISED, 5, ("tie", "bill")), (2.4, -8, "phone", 8, ("phone", "tie"))):
        official(x, 7.4, turn, stance, seed, "#3E5A8A", mood="glad", gear=gear, height=1.04)
    front = ((-3.0, 4.6, 152, eras.RAISED, 4, ("bill",)), (-1.75, 5.2, 172, eras.RAISED, 9, ("bill",)), (-0.6, 4.7, 186, "wave", 3, ("backpack",)), (0.65, 5.2, 176, eras.RAISED, 7, ("bill",)), (1.9, 4.7, 198, eras.RAISED, 11, ("bill",)), (3.1, 5.0, 210, "point", 6, ()))
    for x, y, turn, stance, seed, gear in front:
        folk.person(x, y, turn, stance, seed, mood="glad", gear=gear)
    folk.person(-3.55, 3.7, 40, eras.SHRUG, 1, mood="worried", gear=())
    folk.person(2.7, 3.5, -30, "phone", 10, mood="glad", gear=("phone",))
    for x in (-2.4, 2.4):
        extras.ceiling_lamp(x, 5.4, 3.9, "#FFE8C0", 420, "#C9A24A")
    stage.light("AREA", (0, 5.8, 4.8), "#FFF0D0", 330, (0, 8.6, 3.2), 3, visible=False)
    extras.fill("#FFE8D0", 230, 4.6)
    stage.camera((0.0, -1.5, 2.0), (0.0, 7, 2.35), 29)
    return 0.25


def _stove(x, y):
    """A kitchen stove with two blue flames and a kettle."""
    white, dark = solid("#F0ECE0", 0.3, coat=0.4, grime=0.1), solid("#22262C", 0.5)
    shapes.slab(white, 1.15, 0.75, 0.95, x, y, bevel=0.03)
    shapes.slab(dark, 1.05, 0.65, 0.03, x, y, 0.95)
    shapes.slab(solid("#2A2420", 0.2, coat=0.6), 0.8, 0.02, 0.42, x, y - 0.38, 0.22)
    shapes.slab(solid("#C9CDD2", 0.3, 0.9), 0.8, 0.05, 0.035, x, y - 0.42, 0.7)
    for i in range(4):
        shapes.lathe(solid("#C8452E", 0.4), [(0.001, 0), (0.04, 0), (0.035, 0.04), (0.001, 0.05)], (x - 0.36 + i * 0.24, y - 0.375, 0.84), 14, rotation=(90, 0, 0))
    shapes.slab(white, 1.15, 0.05, 0.4, x, y + 0.36, 0.95)
    for px in (x - 0.28, x + 0.28):
        for i in range(14):
            a = i * math.tau / 14
            spot = (px + math.cos(a) * 0.14, y - 0.08 + math.sin(a) * 0.14)
            shapes.tube(glow("#3E8AFF", 6), [(*spot, 0.98), (spot[0] + math.cos(a) * 0.05, spot[1] + math.sin(a) * 0.05, 1.07)], 0.02, 6, 0.2).pass_index = 1
        props.lamp((px, y - 0.3, 1.15), "#5A9CFF", 16, 0.1)
    shapes.lathe(solid("#B8452E", 0.25, 0.3, coat=0.5), [(0.001, 0), (0.17, 0), (0.18, 0.08), (0.12, 0.2), (0.05, 0.23), (0.001, 0.26)], (x - 0.28, y - 0.08, 1.12), 24, 70)
    shapes.tube(solid("#22262C", 0.5), [(x - 0.4, y - 0.08, 1.3), (x - 0.38, y - 0.08, 1.46), (x - 0.18, y - 0.08, 1.46), (x - 0.16, y - 0.08, 1.3)], 0.016, 6)
    eras.puffs(x - 0.28, y - 0.08, 1.5, 8, 0.7, 0.1, 0.08)


def utility_bill():
    """The family reads the gas bill next to the lit stove."""
    stage.sky(props.NIGHT, 0.8)
    extras.room(10.5, 7.2, 4.0, "#D8C08A", solid("#A87A5A", 0.45, grime=0.2), "#8E7A5A", (-1.0, 1.7, 1.3, 1.5))
    tile = solid("#8EC0B8", 0.3)
    for i in range(20):
        for row in range(3):
            shapes.box(tile if (i + row) % 2 else solid("#EDE6D4", 0.3), (0.46, 0.03, 0.42), (0.3 + i * 0.48, 7.1, 1.2 + row * 0.44))
    for x in (-1.0,):
        shapes.slab(solid("#F0E8D4", 0.6), 0.07, 0.1, 1.3, x, 7.16, 1.5)
        shapes.slab(solid("#F0E8D4", 0.6), 1.9, 0.16, 0.08, x, 7.1, 1.44)
        for side in (-1, 1):
            shapes.banner_cloth(solid("#C8504E", 0.9), 0.5, 1.5, (x + side * 0.85 - 0.25, 7.0, 1.42), (0, 0, 0), 0.05, 4 + side)
    _stove(2.75, 5.7)
    shapes.slab(solid("#8A5A3A", 0.6), 1.5, 0.75, 0.95, 4.2, 6.2, bevel=0.02)
    fridge = solid("#E8ECEA", 0.3, coat=0.5)
    shapes.slab(fridge, 1.05, 0.85, 2.2, -3.6, 6.2, bevel=0.06)
    shapes.slab(solid("#8E949A", 0.3, 0.8), 0.04, 0.06, 0.5, -3.2, 5.75, 1.0)
    shapes.slab(solid("#6A7078", 0.6), 1.06, 0.86, 0.02, -3.6, 6.2, 1.55)
    extras.table(0, 3.6, 3.0, 1.1, "#9A6438")
    desk.mate(0.95, 3.35, 0.78, 20)
    for i in range(3):
        extras.loaf(-0.95 + i * 0.05, 3.4 + i * 0.13, 0.78, 14 * i, 0.9)
    father = (0.0, 4.65)
    folk.person(*father, 0, "stand", 6, mood="scared", colour="#3E6EA8", beard=True, old=False, glasses=False, height=1.04, head=(0, 8, 0), hands={side: extras.reach(*father, 0, (side * 0.3, 4.18, 1.14), 0, 1.04) for side in (-1, 1)}, grip={-1: "fist", 1: "fist"}, elbows={-1: (-1, 0.2, -0.8), 1: (1, 0.2, -0.8)})

    def bill():
        shapes.slab(solid("#FBF7EA", 0.85), 0.64, 0.014, 0.74)
        shapes.slab(solid("#3E8AC0", 0.7), 0.58, 0.008, 0.1, 0, -0.012, 0.6)
        extras.bars(("#F2B83A", "#E88A2E", "#E0281E"), -0.27, -0.012, 0.16, 0.54, (0.04, 0.06, 0.09, 0.15, 0.36))
        extras.lines(solid("#E0281E", 0.7), -0.27, -0.012, 0.09, (0.5,), 0.1, 0.055)

    props.group(bill, (0, 4.12, 0.77), 0, 0.88)
    mother = (-1.35, 4.55)
    folk.person(*mother, 26, "stand", 9, mood="scared", beard=False, old=False, hair="long", colour="#B8506A", height=0.98, hands={-1: (-0.13, -0.14, 1.52), 1: (0.13, -0.14, 1.52)}, elbows={-1: (-1, -0.2, -0.7), 1: (1, -0.2, -0.7)}, grip={-1: "open", 1: "open"})
    folk.person(1.2, 4.7, -20, "point", 12, mood="scared", old=True, beard=False, hair="bun", colour="#7A6A9C", glasses=True, gear=("blanket",), hands={-1: (-0.5, -0.36, 1.3), 1: (0.16, -0.24, 1.06)})
    folk.put(-2.3, 4.0, 44, folk.child(1, mood="worried", colour="#F2C230", gear=("scarf",)), "stand")
    extras.ceiling_lamp(0.0, 3.9, 2.85, power=360)
    extras.fill("#FFE0B8", 180, 4)
    stage.camera((0.1, -0.9, 1.7), (0.1, 6, 1.6), 31)
    return 0.35


def _courthouse(y):
    """Wide steps, tall columns and a pediment, facing -Y."""
    stone, trim = solid("#C8C0B0", 0.9, grime=0.3, bump=0.15), solid("#E4DCCC", 0.85, grime=0.25)
    for step in range(9):
        shapes.slab(trim if step % 2 else stone, 34 - step * 0.5, 9 - step * 0.62, 0.2, 0, y - 1 + step * 0.31, step * 0.2)
    base = 1.8
    shapes.slab(stone, 30, 8, 12, 0, y + 7, base)
    for i in range(8):
        x = -10.5 + i * 3
        shapes.lathe(trim, [(0.85, 0), (0.85, 0.3), (0.66, 0.55), (0.56, 8.4), (0.8, 8.9), (0.9, 9.3)], (x, y + 1.7, base), 26)
        if i < 7:
            shapes.slab(solid("#2A2E36", 0.6), 1.5, 0.1, 5.6, x + 1.5, y + 2.95, base)
    shapes.slab(trim, 24.5, 3.4, 1.4, 0, y + 2.4, base + 9.3)
    gable = [(-12.6, 12.5), (12.6, 12.5), (0, 16.6)]
    shapes.place(shapes.mesh_from([(a, d, c) for d in (y + 0.6, y + 8) for a, c in gable], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)]), trim)


def creditors_deal():
    """On the steps of a courthouse in New York, the delegation shakes hands with the creditors."""
    stage.sky(props.DAY, 0.8, clouds=0.6, cloud_colour="#FFFFFF", sun_side=34)
    props.sun("#FFE8C8", 3.6, (0.5, 0.8, -0.65))
    shapes.ground(solid("#9A968E", 0.85, grime=0.3, bump=0.2), 300)
    props.group(lambda: _courthouse(0), (0, 15.5, 0), 0, 0.56)
    props.group(lambda: wheels.sedan("#F2B81E"), (6.6, 9.6, 0), 74)
    for i, (x, y, wide, tall) in enumerate(((-17, 34, 10, 30), (-11, 58, 12, 34), (17, 36, 10, 26), (12, 62, 12, 40), (-31, 48, 12, 34), (31, 50, 12, 32), (0, 80, 14, 46))):
        buildings.office(x, y, wide, 12, tall, 30 + i, 0, 0.3)
    left, right = (-0.62, 4.2), (0.62, 4.2)
    meet = (0.0, 3.98, 1.12)
    official(*left, 72, "stand", 5, "#3E5E9A", mood="glad", height=1.02, hands={1: extras.reach(*left, 72, meet, 0, 1.02), -1: (-0.27, -0.07, 0.86)}, elbows={1: (0.4, 0.7, -0.8), -1: (-0.5, 0.8, -0.2)}, grip={1: "open", -1: "loose"})
    official(*right, -72, "stand", 7, "#4A4A52", mood="glad", old=True, hair="bald", height=1.02, hands={-1: extras.reach(*right, -72, meet, 0, 1.02), 1: (0.27, -0.07, 0.86)}, elbows={-1: (-0.4, 0.7, -0.8), 1: (0.5, 0.8, -0.2)}, grip={-1: "open", 1: "loose"})

    def folder():
        for i, tone in enumerate(("#74ACDF", "#F4F1E8", "#74ACDF")):
            shapes.slab(solid(tone, 0.7), 0.42, 0.03, 0.11, 0, 0, i * 0.11)

    official(-1.85, 4.7, 30, "hold", 3, "#6A3E4E", mood="glad", hair="long", gear=())
    props.group(folder, (-1.66, 4.33, 1.0), 26)
    official(-2.9, 5.2, 34, "clap", 6, "#3A4A6E", mood="glad")
    official(-3.7, 6.2, 34, "phone", 2, "#5E5A4E", mood="calm", gear=("phone",))
    official(1.95, 4.7, -30, "crossed", 4, "#2E3038", mood="calm", gear=("tie", "shades"))
    official(2.95, 5.2, -34, "hold", 8, "#5A5A62", mood="glad", gear=("tie", "folder"))
    official(3.8, 6.1, -34, "rest", 9, "#3E4450", mood="calm")
    props.flagpole(flag_cloth(), -4.7, 8.2, 5.6, 2.3, 0, 3, 0.2)
    for x, tone in ((-1.45, "#5A3420"), (1.5, "#23262C")):
        extras.suitcase(x, 3.95, 10, tone, (0.5, 0.16, 0.36))
    extras.fill("#FFE8D4", 260, 4.4)
    stage.camera((0.0, -1.5, 1.6), (0.0, 8, 2.4), 29)
    return 0.1


SCENES = {
    "scenario_duhalde_2002": duhalde_2002, "scenario_cambiemos_2015": cambiemos_2015,
    "event_hist_duhalde_001": swapped_deposits, "event_hist_duhalde_002": social_plan, "event_hist_duhalde_003": early_election,
    "event_hist_salida_001": cepo_lifted, "event_hist_salida_002": utility_bill, "event_hist_salida_003": creditors_deal,
}
