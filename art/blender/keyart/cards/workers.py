"""Factories, stations and shops between 1946 and 1975."""

import math
import random

from .. import city, desk, people, shapes, stage
from ..shading import flag_cloth, glow, solid
from . import eras, extras, folk, props
from .rails import _track
from .works import _hall


def first_bonus():
    """At the cashier's window of the factory, the first extra month of pay."""
    stage.sky(props.DAY, 0.7)
    _hall(16, 13, 6.0, "#A88A6A", "#7A6E60")
    booth, glass, brass = desk.wood("#4A2A18", "#8E5834", 0.4), solid("#F2DDA8", 0.6), solid("#D9A83A", 0.3, 0.8)
    x, y = 0.9, 5.9
    shapes.slab(booth, 5.2, 0.5, 1.12, x, y)
    shapes.pierced_wall(booth, 5.2, 2.6, shapes.arch_outline(1.9, 1.75, True), 0.04, 0.16, (x, y - 0.18, 1.12))
    shapes.band(brass, [(px, pz + 0.04) for px, pz in shapes.arch_outline(1.9, 1.75, True)], 0.07, 0.05, (x, y - 0.18, 1.12))
    shapes.slab(solid("#E8E0CC", 0.4), 2.5, 0.62, 0.06, x, y - 0.3, 1.1, bevel=0.015)
    for i in range(7):
        px = x - 0.81 + i * 0.27
        if abs(px - x) > 0.4:
            shapes.tube(brass, [(px, y - 0.1, 1.16), (px, y - 0.1, 2.62)], 0.018, 6)
    shapes.slab(solid("#C8B48A", 0.9), 5.0, 0.1, 2.6, x, y + 2.2, 1.0)
    for row in range(3):
        for i in range(8):
            shapes.box(solid(("#8A5A34", "#7A4A2A")[(i + row) % 2], 0.6), (0.36, 0.06, 0.26), (x - 1.4 + i * 0.4, y + 2.1, 1.7 + row * 0.32), bevel=0.01)
    props.lamp((x, y + 0.6, 2.9), "#FFD9A0", 150, 0.25)
    for side in (-1, 1):
        shapes.slab(booth, 0.12, 2.3, 3.7, x + side * 2.55, y + 1.1)
    shapes.slab(booth, 5.5, 2.6, 0.12, x, y + 1.0, 3.72)
    cashier, lucky = (0.98, 6.7), (0.1, 4.75)
    meet = (0.62, 5.42, 1.42)
    eras.citizen(*cashier, 0, "stand", 5, mood="glad", glasses=True, gear=("tie",), hair="bald", hair_colour="#C9C4BA", colour="#5E7A8A", height=1.04, hands={-1: extras.reach(*cashier, 0, (0.68, 5.72, 1.42), 0, 1.04), 1: (0.24, -0.4, 1.24)})
    shapes.box(solid("#F8F0D8", 0.85), (0.36, 0.02, 0.22), meet, (0, -8, -14))
    shapes.box(solid("#74ACDF", 0.8), (0.1, 0.024, 0.215), (meet[0] - 0.06, *meet[1:]), (0, -8, -14))
    eras.labourer(*lucky, 128, "stand", 4, mood="glad", hands={-1: extras.reach(*lucky, 128, (0.48, 5.3, 1.36)), 1: (0.27, -0.07, 0.86)}, elbows={-1: (-0.8, 0.3, -0.8), 1: (0.5, 0.8, -0.2)}, grip={-1: "open", 1: "loose"})
    eras.labourer(-1.15, 4.2, 18, eras.RAISED, 9, mood="glad", colour="#F2ECDC", gear=("flat_cap", "envelope"))
    eras.labourer(-2.35, 4.7, 34, "cheer", 6, mood="glad", colour="#5E8EC0", gear=("envelope",))
    eras.citizen(2.35, 4.6, -30, eras.RAISED, 3, True, mood="glad", gear=("envelope", "kerchief"))
    eras.labourer(3.3, 5.1, -34, "clap", 5, mood="glad", colour="#C86A4E")
    for i in range(6):
        eras.labourer(-1.5 - i * 0.55, 6.2 + i * 0.85, 40, ("stand", "wave", "rest", "clap")[i % 4], i + 20, mood="glad", trousers="#3E5A8A")
    for lx in (-3.4, 1.2):
        extras.ceiling_lamp(lx, 5.0, 4.1, power=430)
    extras.fill("#FFE4C0", 230, 4.6)
    stage.camera((0.0, -1.2, 1.75), (0.0, 7, 1.95), 29)
    return 0.35


def _steam_engine():
    """A steam locomotive along X whose smokebox looks at -X, with its tender."""
    black, red, brass = solid("#2E4A58", 0.3, 0.3, coat=0.5, grime=0.15), solid("#C8322C", 0.45), solid("#E0B048", 0.25, 0.9)
    shapes.lathe(black, [(0.001, -0.12), (0.5, -0.1), (0.8, 0), (0.86, 0.02), (0.86, 7.0)], (0, 0, 2.35), 32, 50, (0, 90, 0))
    for px in (0.06, 1.8, 3.6, 5.4):
        shapes.lathe(brass, [(0.87, 0), (0.885, 0), (0.885, 0.09), (0.87, 0.09)], (px, 0, 2.35), 32, 50, (0, 90, 0), caps=False)
    shapes.lathe(brass, [(0.001, 0), (0.12, 0), (0.1, 0.08), (0.001, 0.09)], (-0.12, 0, 2.35), 16, 50, (0, -90, 0))
    shapes.lathe(black, [(0.27, 0), (0.24, 0.7), (0.38, 0.95), (0.3, 1.0)], (0.75, 0, 3.12), 22)
    shapes.lathe(brass, [(0.36, 0), (0.36, 0.3), (0.2, 0.52), (0.001, 0.56)], (3.0, 0, 3.15), 22, 60)
    shapes.lathe(black, [(0.34, 0), (0.32, 0.25), (0.15, 0.4), (0.001, 0.42)], (4.8, 0, 3.15), 22, 60)
    shapes.lathe(brass, [(0.05, -0.16), (0.2, -0.05), (0.21, 0.08), (0.18, 0.08)], (-0.1, 0, 3.42), 20, 60, (0, -90, 0))
    shapes.lathe(glow("#FFF0C0", 4), [(0.001, 0), (0.17, 0)], (-0.18, 0, 3.42), 20, 60, (0, -90, 0), caps=False).pass_index = 1
    shapes.slab(black, 9.6, 2.0, 0.22, 4.4, 0, 1.3)
    shapes.slab(red, 0.24, 2.7, 0.5, -0.55, 0, 0.9)
    for side in (-1, 1):
        shapes.lathe(solid("#8E949A", 0.3, 0.9), [(0.001, 0), (0.24, 0), (0.24, 0.08), (0.08, 0.1), (0.08, 0.35)], (-1.0, side * 0.85, 1.15), 18, 40, (0, 90, 0))
        shapes.slab(red, 9.0, 0.08, 0.16, 4.4, side * 1.2, 1.5)
        for px in (2.4, 4.1, 5.8):
            props.wheel(px, side * 1.0 + 0.06, 1.1, 0.78, "#8E2A26", 0.14)
        props.wheel(0.6, side * 1.0 + 0.06, 0.78, 0.44, "#8E2A26", 0.14)
        shapes.box(solid("#C9CDD2", 0.25, 0.9), (3.7, 0.07, 0.13), (4.1, side * 1.16, 0.92))
        shapes.lathe(black, [(0.001, 0), (0.32, 0), (0.32, 1.1), (0.001, 1.1)], (0.4, side * 1.1, 1.15), 18, 40, (0, 90, 0))
        shapes.slab(black, 2.0, 0.12, 2.5, 8.0, side * 1.25, 1.4)
        shapes.slab(glow("#FFD9A0", 1.0), 0.8, 0.14, 0.7, 8.0, side * 1.26, 2.8)
    shapes.slab(black, 2.4, 3.0, 0.14, 8.0, 0, 3.9, bevel=0.04)
    shapes.slab(black, 0.1, 2.5, 2.4, 7.0, 0, 1.5)
    shapes.slab(black, 4.6, 2.6, 1.9, 11.6, 0, 1.2, bevel=0.06)
    shapes.slab(solid("#17191B", 0.95, bump=0.9, scale=3), 4.2, 2.2, 0.3, 11.6, 0, 3.0)
    for px in (10.0, 11.6, 13.2):
        for side in (-1, 1):
            props.wheel(px, side * 1.0 + 0.06, 0.82, 0.48, "#8E2A26", 0.14)


def _garland(start, end, sag, seed=1):
    """Leaves with flowers and ribbons between two points."""
    rng = random.Random(seed)
    leaf = solid("#4E8A3E", 0.8)
    for i in range(26):
        t = i / 25
        spot = [a + (b - a) * t for a, b in zip(start, end)]
        spot[2] -= sag * math.sin(math.pi * t)
        eras.ball(leaf, *spot, 0.11)
        if i % 2:
            eras.ball(solid(rng.choice(("#74ACDF", "#F8F4EA", "#F2C230")), 0.7), spot[0] - 0.05, spot[1] - 0.1, spot[2] - 0.03, 0.08)


def new_trains():
    """A steam engine with flags and garlands pulls in, and the platform cheers."""
    stage.sky(props.DAY, 0.8, clouds=0.6, cloud_colour="#FFFFFF", sun_side=40)
    props.sun("#FFE4BC", 4.0, (0.6, 0.8, -0.6))
    shapes.ground(props.earth("#8A7A54", "#8E8A5C", 0.3), 400)

    def train():
        _track(0)
        _steam_engine()
        coach, band, pane = solid("#8A3A2E", 0.4, coat=0.5), solid("#E8DCC0", 0.5), glow("#FFE0A8", 0.9)
        for k in range(2):
            start = 14.6 + k * 13.5
            shapes.slab(coach, 13, 2.8, 2.5, start + 6.5, 0, 1.2, bevel=0.1)
            shapes.slab(band, 13.04, 2.84, 0.3, start + 6.5, 0, 2.0)
            shapes.slab(solid("#4A4642", 0.7), 13.2, 2.6, 0.3, start + 6.5, 0, 3.7, bevel=0.1)
            for i in range(9):
                shapes.box(pane, (0.8, 0.05, 0.7), (start + 1.2 + i * 1.32, -1.42, 2.85))
        _garland((-0.35, -0.95, 3.0), (-0.35, 0.95, 3.0), 1.0, 2)
        for k in range(3):
            _garland((0.9 + k * 2.0, -1.0, 3.0), (2.8 + k * 2.0, -1.0, 3.0), 0.5, k + 4)
        for side in (-1, 1):
            shapes.tube(solid("#E0B048", 0.3, 0.8), [(-0.5, side * 1.15, 1.4), (-0.75, side * 1.45, 4.0)], 0.03, 6)
            shapes.banner_cloth(flag_cloth(), 1.7, 1.05, (-0.72, side * 1.42, 2.95), (0, 0, 20 if side > 0 else -24), 0.09, 3 + side, 0.2)
        eras.puffs(0.75, 0, 4.3, 30, 5.0, 0.7, 0.75, "#F4F2EC", 5.0)

    props.group(train, (-0.6, 9.6, 0), 32)
    shapes.slab(solid("#A8A096", 0.85, grime=0.3, bump=0.3), 60, 6.2, 0.3, 0, 3.2, -0.05)
    props.map_model("water_tower", (-11.5, 25, 0), 8)
    for x in (-16, 17):
        city.tree(x, 34, 7, x + 30)
    for i, (x, y, turn, stance, woman) in enumerate(((-3.9, 5.2, 50, "wave", False), (-2.95, 4.4, 40, eras.RAISED, True), (-4.8, 6.6, 50, "cheer", True), (-1.9, 5.3, 30, "clap", False), (3.7, 4.7, -40, "cheer", False), (2.75, 4.2, -30, "clap", True), (4.7, 5.6, -44, "wave", True), (1.75, 4.9, -20, "wave", False))):
        eras.citizen(x, y, turn, stance, i + 2, woman, 0.25, mood="glad")
    folk.put(-0.9, 4.0, 20, folk.child(0, top="shirt", colour="#F2C230", mood="glad", trousers="#5A5248"), "cheer", 0.25)
    folk.put(0.75, 4.2, -14, folk.child(1, top="coat", colour="#C8504E", mood="glad", trousers="#C98A62", gear=("skirt",)), "clap", 0.25)
    folk.person(-0.1, 5.1, 6, "salute", 3, 0.25, mood="glad", top="jacket", colour="#2E4478", lining="#F4F1E8", trousers="#26304A", hair="short", beard=False, gear=("police_cap",), height=1.02)
    extras.fill("#FFE8CC", 260, 5)
    stage.camera((0.0, -1.6, 1.95), (0.1, 9, 2.75), 28)
    return 0.1


def _round_loaf(x, y, z, tone="#4A3020", size=0.17):
    eras.ball(solid(tone, 0.9, bump=0.5, scale=4), x, y, z + size * 0.5, size, 0.62)
    for turn in (-1, 1):
        shapes.box(solid("#8A6A48", 0.9), (size * 1.1, 0.014, 0.012), (x, y - size * 0.35, z + size * 1.02), (24, 0, turn * 38))


def _shelves(x, y, width, levels, tone="#7A5030"):
    wood = solid(tone, 0.7, grime=0.25)
    for side in (-1, 1):
        shapes.slab(wood, 0.08, 0.5, levels[-1] + 0.5, x + side * width / 2, y)
    for z in levels:
        shapes.slab(wood, width, 0.5, 0.06, x, y, z)
    shapes.slab(solid("#4E3422", 0.8), width, 0.04, levels[-1] + 0.5, x, y + 0.26)


def black_bread():
    """The bakery has only dark loaves, and the queue looks at them."""
    stage.sky(props.DAY, 0.6, clouds=0.9, cloud_colour="#A8B0B8")
    extras.room(12.5, 9.5, 4.2, "#C8B48A", solid("#A8987C", 0.4, grime=0.2), "#8A7A5E", (2.4, 2.1, 2.9, 0.0))
    shapes.ground(solid("#8A8680", 0.8), 200, -0.1)
    tile, white = solid("#E8E0CC", 0.35), solid("#5E8A8E", 0.4)
    for i in range(24):
        for row in range(3):
            x = -5.9 + i * 0.52
            if abs(x - 2.4) > 1.35:
                shapes.box(tile if (i + row) % 2 else white, (0.5, 0.03, 0.4), (x, 9.38, 0.2 + row * 0.42))
    _shelves(-2.6, 9.0, 4.4, (1.4, 2.1, 2.8))
    for row, z in enumerate((1.46, 2.16)):
        for i in range(3 - row):
            _round_loaf(-4.2 + i * 1.25 + row * 0.5, 8.9, z, size=0.2)
    counter, marble = desk.wood("#4A2A18", "#8A5834", 0.4), solid("#E8E4D8", 0.3)
    shapes.slab(counter, 9, 0.8, 0.92, 0, 2.7)
    shapes.slab(marble, 9.2, 1.0, 0.06, 0, 2.7, 0.92, bevel=0.015)
    for i, (x, y) in enumerate(((-0.95, 2.62), (-0.5, 2.5), (-0.72, 2.85), (-0.02, 2.6), (0.42, 2.5), (0.2, 2.86), (0.86, 2.64))):
        _round_loaf(x, y, 0.98, ("#4A3020", "#3E281C", "#543824")[i % 3], 0.2)
    steel, brass = solid("#C8452E", 0.35, 0.3), solid("#D9B04A", 0.3, 0.8)
    shapes.slab(steel, 0.42, 0.34, 0.32, 1.5, 2.7, 0.98, bevel=0.05)
    shapes.lathe(brass, [(0.001, 0), (0.24, 0), (0.28, 0.05), (0.001, 0.03)], (1.5, 2.7, 1.33), 24)
    shapes.lathe(solid("#F8F4E8", 0.4), [(0.001, 0), (0.13, 0), (0.13, 0.02), (0.001, 0.02)], (1.5, 2.53, 1.15), 22, rotation=(90, 0, 0))
    eras.labourer(-1.45, 2.05, 112, eras.SHRUG, 6, mood="worried", colour="#F4F1E8", trousers="#E4E0D4", gear=("apron", "beret"), hair="short", old=True, height=1.02)
    for i, (x, y, turn, stance, woman, mood) in enumerate(((-0.75, 3.75, -4, "hold", True, "worried"), (0.35, 3.7, 2, "mourn", True, "scared"), (1.45, 3.85, -14, "crossed", False, "angry"))):
        eras.citizen(x, y, turn, stance, i + 2, woman, mood=mood)
    folk.put(-0.2, 4.2, 6, folk.child(3, mood="worried", top="shirt", colour="#74A0C8", gear=("flat_cap",), height=0.74), "stand")
    for i in range(12):
        eras.citizen(0.2 + 2.2 * min(1, i / 5) + (i % 2) * 0.4, 5.0 + i * 0.72, (i * 37 % 25) - 12, ("stand", "rest", "crossed", "hold")[i % 4], i + 10, i % 3 != 0, mood=("worried", "angry", "worried")[i % 3])
    for x in (-1.6, 1.8):
        extras.ceiling_lamp(x, 4.6, 3.0, power=300)
    extras.fill("#FFE4C4", 210, 3.6)
    stage.camera((0.05, -0.7, 1.9), (0.05, 6, 1.42), 30)
    return 0.3


GOODS = ("#C8452E", "#E0A93A", "#4E8A5E", "#3E6EA8", "#E8DCC0", "#D9702E")


def _tin(x, y, z, tone, tall=0.26, radius=0.1):
    shapes.lathe(solid(tone, 0.4, 0.2), [(radius, 0), (radius, tall)], (x, y, z), 18)
    shapes.lathe(solid("#F4F1E8", 0.5), [(radius + 0.003, tall * 0.35), (radius + 0.003, tall * 0.65)], (x, y, z), 18, caps=False)


def price_pact():
    """Prices are frozen, the shelves are half empty and the grocer has no answer."""
    stage.sky(props.DAY, 0.6)
    extras.room(11.5, 7.4, 4.2, "#C89A5E", solid("#8E7A5E", 0.45, grime=0.25), "#7A6648")
    rng = random.Random(9)
    for x in (-3.55, 0.0, 3.55):
        _shelves(x, 6.9, 3.4, (0.9, 1.55, 2.2, 2.85), "#8A5A34")
        for z in (0.96, 1.61, 2.26, 2.91):
            for i in range(9):
                if rng.random() < 0.3:
                    _tin(x - 1.44 + i * 0.36, 6.8, z, rng.choice(GOODS), rng.uniform(0.22, 0.36))
    counter = desk.wood("#4A2A18", "#925E38", 0.4)
    shapes.slab(counter, 6.4, 0.75, 0.96, 0.4, 3.55)
    shapes.slab(solid("#E4DCC8", 0.4), 6.6, 0.95, 0.06, 0.4, 3.55, 0.96, bevel=0.015)
    for i, (x, tone) in enumerate(((-1.7, "#C8452E"), (-1.42, "#E0A93A"), (1.35, "#4E8A5E"))):
        _tin(x, 3.5, 1.02, tone, 0.3, 0.12)
    pan = solid("#D9B04A", 0.3, 0.8)
    shapes.slab(solid("#D8D4C8", 0.4), 0.5, 0.34, 0.36, 2.15, 3.6, 1.02, bevel=0.05)
    shapes.lathe(solid("#F8F4E8", 0.4), [(0.001, 0), (0.14, 0), (0.14, 0.02), (0.001, 0.02)], (2.15, 3.42, 1.22), 24, rotation=(90, 0, 0))
    shapes.lathe(pan, [(0.001, 0), (0.26, 0), (0.3, 0.06), (0.001, 0.03)], (2.15, 3.6, 1.4), 24)
    grocer = dict(top="shirt", colour="#C8DCEC", lining="#F4F1E8", trousers="#5A4A3C", hair="bald", hair_colour="#8E8478", beard=True, old=True, glasses=False, gear=("apron",))
    folk.person(0.1, 4.45, 0, eras.SHRUG, 3, mood="worried", height=1.06, **grocer)
    eras.militant(-2.15, 2.75, 122, "hips", 1, mood="angry", colour="#D9702E", height=1.0)
    eras.militant(2.25, 2.7, 232, "hold", 5, mood="worried", colour="#8A5A9C", beard=False, hair="long")
    bag = solid("#B8905A", 0.95, bump=0.4)
    shapes.lathe(bag, [(0.12, 0), (0.2, 0.05), (0.23, 0.34), (0.21, 0.36), (0.16, 0.1)], (-1.55, 2.5, 0.0), 14, scale=(1.2, 0.6, 1), caps=False)
    for px in (-2.05, -1.85):
        shapes.tube(bag, [(px + 0.3, 2.5, 0.34), (px + 0.4, 2.55, 0.52), (px + 0.5, 2.5, 0.34)], 0.014, 6)
    folk.put(-3.3, 3.9, 60, folk.child(2, top="tee", colour="#4E8A5E", mood="worried", trousers="#3E5A8A"), "stand")
    extras.ceiling_lamp(0.0, 4.0, 3.0, power=420)
    stage.light("AREA", (0, 5.2, 4.0), "#FFE0B0", 300, (0, 6.8, 1.6), 4, visible=False)
    extras.fill("#FFE4C4", 200, 4.2)
    stage.camera((0.0, -1.9, 1.75), (0.0, 6, 1.68), 28)
    return 0.3


def factory_vote():
    """A man speaks from a barrel and the whole shift votes with the hand up."""
    stage.sky(props.DAY, 0.7)
    _hall(24, 24, 8.5, "#8E9490", "#7A7468")
    pane = glow("#DCEBF4", 1.3)
    for i in range(7):
        shapes.slab(pane, 2.3, 0.1, 2.6, -9.6 + i * 3.2, 23.8, 4.4)
        for k in range(2):
            shapes.slab(solid("#4A5258", 0.6), 2.3, 0.12, 0.08, -9.6 + i * 3.2, 23.74, 5.2 + k * 0.85)
    press, belt = solid("#4E7A6A", 0.5, 0.3, grime=0.3), solid("#E0A93A", 0.5)
    for x, y in ((-7.2, 13), (7.2, 13), (-7.6, 18), (7.6, 18)):
        shapes.slab(press, 2.4, 2.2, 1.2, x, y, bevel=0.06)
        for side in (-1, 1):
            shapes.slab(press, 0.5, 1.6, 2.6, x + side * 0.9, y, 1.2, bevel=0.05)
        shapes.slab(press, 2.6, 2.0, 1.0, x, y, 3.6, bevel=0.08)
        shapes.slab(belt, 1.0, 1.0, 0.8, x, y, 2.9)
        shapes.lathe(solid("#C8452E", 0.5), [(0.5, 0), (0.62, 0), (0.62, 0.16), (0.5, 0.16)], (x + 0.6, y - 1.0, 4.1), 26, rotation=(90, 0, 0), caps=False)
    props.group(lambda: shapes.lathe(solid("#C8702E", 0.5, 0.3, grime=0.35), [(0.32, 0), (0.33, 0.02), (0.33, 0.3), (0.355, 0.33), (0.33, 0.36), (0.33, 0.62), (0.355, 0.65), (0.33, 0.68), (0.33, 0.96), (0.32, 0.98), (0.001, 0.97)], sides=30), (0.0, 7.4, 0), 0, 1.15)
    eras.militant(0.0, 7.4, 0, "point", 4, 1.12, mood="shout", colour="#D9702E", height=1.06, head=(0, 4, 0), hands={-1: (-0.52, -0.38, 1.62), 1: (0.44, -0.3, 1.24)}, grip={-1: "open", 1: "fist"})
    overalls = dict(top="shirt", trousers="#34507E", lining="#E8E2D2")
    tones = ("#3E70AE", "#5E8AC0", "#3E70AE", "#8A9A9E", "#4A6A94")
    rows = ((4.1, (-2.9, -1.75, 1.75, 2.9)), (5.2, (-3.9, -2.5, -1.15, 1.15, 2.5, 3.9)), (6.6, (-4.8, -3.4, -2.0, 2.0, 3.4, 4.8)))
    for r, (y, xs) in enumerate(rows):
        for i, x in enumerate(xs):
            seed = r * 7 + i
            stance = (eras.RAISED, eras.RAISED, eras.FIST_UP)[seed % 3]
            turn = 180 - math.degrees(math.atan2(-x, 7.6 - y)) if y < 6 else math.copysign(70, -x)
            eras.militant(x, y, turn, stance, seed, mood="glad", **{**overalls, "colour": tones[seed % 5]}, gear=("hard_hat",) if seed % 3 == 0 else ())
    eras.crowd(people.scattered(120, (-7, 7), (8.6, 17), 6, 0.75, lambda x, y: abs(x) > 0.7), 6, 0, ("cheer", "wave", "wave", "wave"), ("#3E70AE", "#5E8AC0", "#8A9A9E", "#4A6A94"))
    eras.sheet_banner(0.0, 12.5, 8.0, 1.5, 3.7)
    for x, y in ((-3.2, 6), (3.2, 6), (0, 11)):
        extras.ceiling_lamp(x, y, 5.9, power=900)
    stage.light("SPOT", (0, 2.0, 6.5), "#FFE8C8", 1500, (0, 7.4, 2.2), 0.3, 34, 0.6, visible=False)
    extras.fill("#FFE8D0", 330, 5)
    stage.camera((0.0, -1.4, 2.1), (0.0, 8, 2.35), 29)
    return 0.35


SCENES = {
    "era_first_bonus": first_bonus, "era_new_trains": new_trains, "era_black_bread": black_bread, "era_price_pact": price_pact, "era_factory_vote": factory_vote,
}
