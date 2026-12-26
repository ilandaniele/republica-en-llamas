"""Whoever joins, helps, copies or uncovers an armed group."""

import math
import random

from .. import buildings, city, desk, shapes, stage, wheels
from ..scenes.barrio import hanging_lamp, kiosk
from ..shading import glow, solid, wet_paving
from . import extras, folk, props
from .camps import _forest
from .desks import _lantern
from .streets import ROW, houses, pavement
from .vivid import choppy_water

FLAME = [(0, 0), (-0.3, 0.08), (-0.46, 0.34), (-0.4, 0.66), (-0.24, 0.52), (-0.2, 0.86), (0.04, 1.2), (0.08, 0.82), (0.26, 0.96), (0.42, 0.6), (0.45, 0.32), (0.3, 0.08)]
BUST = [(-0.5, 0), (-0.46, 0.3), (-0.3, 0.44), (-0.13, 0.48), (-0.22, 0.68), (-0.23, 0.92), (-0.12, 1.1), (0.12, 1.1), (0.23, 0.92), (0.22, 0.68), (0.13, 0.48), (0.3, 0.44), (0.46, 0.3), (0.5, 0)]


def _scaled(outline, size, x, z):
    return [(px * size + x, pz * size + z) for px, pz in outline]


def six_at_dawn():
    """Six youngsters walked all night to join; the smallest one says that he is eighteen."""
    stage.sky([(0.45, "#2A2A34"), (0.5, "#FFC890"), (0.55, "#F0A090"), (0.65, "#A88AB0"), (0.8, "#6A7EB8"), (1.0, "#3A5490")], 0.8, clouds=0.5, cloud_colour="#F0B0A0", sun_side=8)
    props.sun("#FFC890", 2.6, (-0.5, -0.8, -0.45))
    shapes.ground(props.earth("#5A5A34", "#7E7A44", 0.4, 0.8), 300)
    props.hills(120, 22, "#4E5E78", 6)
    _forest(5, 15, 26)
    for x, y, turn in ((-5.8, 10.5, 24), (6.0, 11.0, -22)):
        props.group(lambda: props.tent("#6E7A3E", 3.4, 3.0, 2.1, "#FFC47E"), (x, y, 0), turn)
    props.campfire(4.3, 6.6, 160, 0.8)
    young = dict(beard=False, old=False, glasses=False)
    tones = ("#D8452E", "#2E6EA8", "#E0A02E", "#7A4A9A", "#3E9A6E")
    for i, (x, y, turn, pose, mood) in enumerate(((-1.5, 4.9, 18, "stand", "worried"), (-0.6, 4.8, 10, "hold", "calm"), (1.25, 4.8, -8, "rest", "worried"), (2.1, 5.0, -14, "hips", "glad"), (2.9, 5.2, -20, "stand", "worried"))):
        folk.person(x, y, turn, pose, 50 + i * 3, mood=mood, height=0.95, top=("hoodie", "tee", "jacket", "hoodie", "shirt")[i], colour=tones[i], gear=("backpack", "beanie") if i % 2 else ("backpack",), hair=("messy", "curly", "long", "short", "bun")[i], hair_colour=("#2A1A14", "#14100E", "#5A2E1A", "#7A4A24", "#2A1A14")[i], **young)
    folk.put(0.38, 4.0, 6, folk.child(3, colour="#F6E04A", mood="calm", gear=("backpack",), hair="messy"), "salute")
    commander = (-1.95, 3.4)
    folk.officer(*commander, 74, "rebel", False, 6, "hold", mood="calm", gear=("beret", "folder", "army_belt"), beard=True)
    folk.officer(4.0, 5.4, -40, "rebel", True, 9, "rifle", mood="calm")
    folk.officer(-3.7, 5.8, 40, "rebel", True, 4, "rifle", mood="worried")
    extras.fill("#FFE0C0", 280)
    stage.camera((0.0, -1.0, 1.55), (0.0, 7, 1.7), 29)
    return 0.25


def friend_with_accent():
    """Somebody in a white suit unloads crates without marks at a river landing, and asks for nothing back."""
    stage.sky(props.NIGHT, 0.8)
    choppy_water(140.0, 460, ("#0E2236", "#16324A", "#1E4460", "#2E5E7E", "#4E86A8", "#8EC0D8"))
    shapes.lathe(glow("#FFF2D0", 3.2), [(0.001, 0), (6, 0)], (34, 160, 42), 40, rotation=(90, 0, 0), caps=False).pass_index = 1
    stage.light("SUN", (0, 0, 0), "#A8C4FF", 0.9, (-0.3, -0.7, -0.9), 0.05)
    planks = solid("#8A6238", 0.85, grime=0.3)
    for i in range(30):
        shapes.slab(planks, 0.42, 9.0, 0.1, -6.6 + i * 0.455, 2.6, 0.3)
    for x in (-5, -1.2, 2.6, 6.2):
        shapes.lathe(solid("#4A3220", 0.9), [(0.16, 0), (0.15, 1.35), (0.001, 1.37)], (x, 7.0, 0), 12)

    def launch():
        extras.hull("#2E3A44", 9, 1.5, 1.3, waterline="#6E2A22")
        shapes.slab(solid("#E8E0CC", 0.6, grime=0.2), 2.6, 2.0, 1.7, 1.4, 0, 1.3, bevel=0.06)
        shapes.slab(solid("#8A2E2E", 0.6), 3.1, 2.3, 0.12, 1.4, 0, 3.0)
        for i in range(3):
            shapes.box(glow("#FFD890", 3), (0.55, 0.05, 0.6), (0.6 + i * 0.8, -1.02, 2.4), bevel=0.02)
        shapes.tube(solid("#C9CDD2", 0.4, 0.6), [(1.4, 0, 3.1), (1.4, 0, 5.0)], 0.03, 6)
        for px, py, z, turn in ((-1.4, 0, 1.3, 5), (-2.6, 0.1, 1.3, -8), (-1.9, 0, 1.86, 3)):
            props.crate(px, py, z, (1.0, 0.8, 0.55), turn, "#9A7A48")

    props.group(launch, (0.6, 9.2, 0.0), 3)
    ground = 0.4
    for x, y, z, turn in ((1.55, 4.2, 0, 8), (2.6, 4.5, 0, -6), (2.05, 4.35, 0.56, 4), (3.6, 4.9, 0, 12)):
        props.crate(x, y, ground + z, (0.95, 0.7, 0.55), turn, "#B08A50")
    friend = dict(top="jacket", colour="#F6F0E0", lining="#D8322A", trousers="#F0E8D4", hair="short", hair_colour="#E8C87A", beard=False, old=False, glasses=False)
    folk.person(0.15, 3.6, -4, "surrender", 5, ground, mood="glad", **friend, gear=("shades",), height=1.03, hands={-1: (-0.5, -0.4, 1.1), 1: (0.52, -0.36, 1.12)}, grip={-1: "open", 1: "open"})
    shapes.lathe(solid("#F0E6C8", 0.8), [(0.001, 0.13), (0.09, 0.13), (0.115, 0.02), (0.2, 0.0), (0.2, -0.012), (0.001, -0.012)], (0.15, 3.6, ground + 1.83), 24)
    shapes.lathe(solid("#1E1E24", 0.7), [(0.118, 0.015), (0.112, 0.05)], (0.15, 3.6, ground + 1.83), 24, caps=False)
    folk.officer(-1.4, 4.0, 40, "rebel", False, 6, "crossed", z=ground, mood="worried", gear=("beret", "army_belt"), beard=True)
    folk.officer(-2.5, 4.6, 36, "rebel", True, 8, "rifle", z=ground, mood="worried")
    folk.officer(-0.8, 5.3, 20, "rebel", True, 3, "rifle", z=ground, mood="calm")
    folk.person(3.1, 5.8, -20, "carry", 11, ground, mood="calm", colour="#3E6A72", gear=("box", "beanie"))
    for x, y, power in ((-1.9, 3.3, 60), (0.95, 3.5, 60), (4.4, 5.4, 60)):
        _lantern(x, y, ground)
        props.lamp((x, y - 0.15, ground + 0.35), "#FFB860", power, 0.1)
    extras.fill("#FFDCB0", 210)
    stage.camera((0.0, -1.2, 1.95), (0.1, 7, 2.05), 29)
    return 0.7


def no_plates():
    """New pickups without plates, people nobody knows, and a shop that shuts early."""
    stage.sky(props.DUSK, 0.55, clouds=0.7, cloud_colour="#C97F7A", sun_side=20)
    shapes.ground(wet_paving("#5A544E", 0.3, 0.45), 200)
    pavement(10.5, 3.0)
    houses(-24, 12.2, ROW)
    for x, y, turn, tone in ((-0.5, 8.0, 8, "#1E2430"), (2.5, 8.8, -8, "#262A34"), (5.7, 10.0, -20, "#1E2430")):
        props.group(lambda: extras.pickup(tone, 6.0), (x, y, 0), turn)
    wall = solid("#D8A84A", 0.9, grime=0.3, bump=0.3)

    def shopfront():
        shapes.pierced_wall(wall, 5.0, 4.2, shapes.arch_outline(2.9, 2.5, False), 0.1, 0.3)
        shapes.slab(solid("#6A2E3A", 0.9), 5.0, 3, 4.2, 0, 2.1)
        shapes.slab(solid("#2E6A5E", 0.6), 4.0, 0.12, 0.6, 0, -0.1, 3.1, bevel=0.02)
        extras.lines(solid("#F4E8C8", 0.6), -1.6, -0.18, 3.42, (1.2,), 0.2, 0.2)
        extras.lines(solid("#F4E8C8", 0.6), -0.2, -0.18, 3.42, (1.7,), 0.2, 0.2)
        shutter = solid("#A8B0B4", 0.45, 0.6, grime=0.2)
        for i in range(12):
            shapes.box(shutter, (2.9, 0.05, 0.12), (0, 0.06, 2.54 - i * 0.125), (16, 0, 0))
        shapes.slab(glow("#FFD890", 2.2), 2.9, 0.03, 1.0, 0, 0.5, 0.1)

    props.group(shopfront, (-4.6, 7.4, 0), 40)
    keeper = (-3.0, 5.0)
    folk.person(*keeper, 34, "wave", 12, mood="scared", old=True, beard=False, hair="bald", top="shirt", colour="#F0ECDC", gear=(), head=(0, -24, 0))
    strangers = ((-1.45, 4.5, 16, "crossed", 5, "#7A2A34"), (0.55, 4.0, -4, "hips", 11, "#2E3E54"), (1.75, 4.7, -18, "phone", 7, "#4E5A3A"), (3.0, 4.6, -30, "crossed", 3, "#5A3E62"))
    for x, y, turn, pose, seed, tone in strangers:
        folk.person(x, y, turn, pose, seed, mood="angry", old=False, top="jacket", colour=tone, lining="#D8D2C4", trousers="#1E2028", gear=("shades", *(("phone",) if pose == "phone" else ()), *(("flat_cap",) if seed == 11 else ())))
    hanging_lamp(-2.2, 8.5, 5.6)
    extras.fill("#FFD8B8", 250)
    stage.camera((-0.2, -1.3, 1.6), (-0.1, 7, 1.85), 28)
    return 0.45


def friday_notebook():
    """A kid of twenty comes round the shops on Fridays with a notebook."""
    stage.sky(props.DUSK, 0.6)
    extras.room(11, 7.4, 4.2, "#D8B878", "#8E7A62", "#4E4234", (2.9, 2.2, 3.0, 0.0))
    shapes.ground(wet_paving("#5A544E", 0.3, 0.45), 200, -0.12)
    houses(-20, 18, ROW)
    props.group(wheels.sedan, (4.2, 13.5, -0.1), 80)
    rng = random.Random(7)
    wood = solid("#8A5A34", 0.75, grime=0.2)
    for z in (0.7, 1.35, 2.0, 2.65):
        shapes.slab(wood, 5.8, 0.42, 0.06, -2.5, 7.1, z)
        for i in range(19):
            x = -5.2 + i * 0.3
            tone = rng.choice(("#D8452E", "#F2C230", "#2E6EA8", "#F0ECE0", "#4E8A5E", "#E07A2E", "#8A3E6E"))
            if i % 3:
                shapes.slab(solid(tone, 0.5), 0.23, 0.2, rng.uniform(0.3, 0.45), x, 7.02, z + 0.06, bevel=0.01)
            else:
                shapes.lathe(solid(tone, 0.4), [(0.1, 0), (0.1, 0.32), (0.05, 0.4), (0.001, 0.4)], (x, 7.02, z + 0.06), 14)
    shapes.slab(solid("#F6F0E0", 0.8), 1.15, 0.03, 1.2, 1.05, 7.33, 1.95)
    shapes.slab(solid("#C8322C", 0.7), 1.15, 0.035, 0.26, 1.05, 7.325, 2.89)
    for i in range(28):
        spot = (0.6 + (i % 7) * 0.15, 7.3, 2.74 - (i // 7) * 0.19)
        shapes.box(solid("#D8322A" if i % 7 == 4 else "#8A8E98", 0.7), (0.095, 0.01, 0.1), spot)
    extras.table(0, 3.15, 5.2, 0.9, "#9A6438", 0.95)
    shapes.slab(solid("#B87A44", 0.7, grime=0.2), 5.0, 0.06, 0.86, 0, 2.75, 0)

    def scales():
        shapes.slab(solid("#E8E4D8", 0.4), 0.5, 0.36, 0.14, bevel=0.03)
        shapes.lathe(solid("#C9CDD2", 0.3, 0.8), [(0.001, 0.3), (0.26, 0.3), (0.28, 0.34)], (0, 0, 0), 26, caps=False)
        shapes.tube(solid("#C9CDD2", 0.3, 0.8), [(0, 0, 0.14), (0, 0, 0.3)], 0.03, 8)

    props.group(scales, (-1.9, 3.1, 0.95), 0)
    for i in range(3):
        extras.loaf(1.75 + i * 0.26, 3.1, 0.95, 74, 1.2)
    kid, keeper = (0.75, 3.95), (-0.85, 4.05)
    folk.person(*kid, -26, "hold", 53, mood="calm", old=False, beard=False, glasses=False, hair="messy", hair_colour="#2A1A14", top="hoodie", colour="#D8322A", trousers="#2A3048", gear=(), height=0.97, hands={-1: extras.reach(*kid, -26, (0.46, 3.54, 1.05)), 1: extras.reach(*kid, -26, (0.84, 3.5, 1.2))}, grip={-1: "open", 1: "fist"})

    def notebook():
        shapes.slab(solid("#1E3E7A", 0.6), 0.36, 0.03, 0.44, bevel=0.01)
        extras.lines(solid("#F4E8C8", 0.7), -0.1, -0.022, 0.34, (0.2, 0.14), 0.08, 0.03)

    props.group(notebook, (0.56, 3.46, 0.98), -14)
    shapes.tube(solid("#F2C230", 0.5), [(0.86, 3.4, 1.12), (0.78, 3.4, 1.34)], 0.014, 6)
    folk.person(*keeper, 30, "point", 12, mood="worried", old=True, beard=True, hair="bald", top="shirt", colour="#5E9A6E", gear=("collar",), height=1.0, hands={1: extras.reach(*keeper, 30, (-0.28, 3.42, 1.1)), -1: extras.reach(*keeper, 30, (-1.05, 3.5, 0.98))}, grip={1: "fist", -1: "open"})
    props.group(lambda: shapes.slab(solid("#E8D8A8", 0.85), 0.34, 0.03, 0.2), (-0.14, 3.36, 1.04), -10)
    extras.banknotes(-0.18, 3.35, 1.2, 2, -10, (0.2, 0.05, 0.03))
    folk.person(-2.6, 4.4, 34, "mourn", 9, mood="worried", beard=False, colour="#B85A8A", gear=("scarf",))
    folk.person(2.75, 6.4, -20, "crossed", 7, mood="angry", old=False, colour="#2E3440", gear=("shades", "beanie"))
    extras.ceiling_lamp(0.0, 4.4, 2.95, power=330)
    stage.light("AREA", (-2.2, 5.6, 4.0), "#FFE4B8", 220, (-2.4, 7.0, 1.6), 2.0, visible=False)
    extras.fill("#FFE4C8", 200, 3.8)
    stage.camera((0.0, -0.7, 1.75), (0.03, 6, 1.7), 30)
    return 0.3


def toys_from_others():
    """In that neighbourhood others hand out the toys, and the police chief asks for a transfer."""
    stage.sky(props.DAY, 0.8, clouds=0.6, sun_side=-30)
    props.sun("#FFE2B8", 3.4, (-0.6, 0.8, -0.75))
    shapes.ground(props.earth("#9A7A52", "#B8965E", 0.3, 0.5), 200)
    houses(-22, 15, ROW)
    colours = ("#D8322A", "#F2C230", "#2E6EA8", "#4E9A5E", "#E07AA8", "#8A4A9A")
    props.group(lambda: wheels.lorry("#8A2E3A", "#23262E"), (-3.9, 9.6, 0), 34)
    extras.table(-1.1, 4.7, 3.0, 0.9, "#A8703E")
    ball = [(math.sin(math.pi * i / 10) or 0.001, -math.cos(math.pi * i / 10)) for i in range(11)]
    rng = random.Random(5)
    for i in range(9):
        x, y = -2.35 + i * 0.31, 4.55 + 0.26 * (i % 2)
        if i % 3 == 0:
            shapes.lathe(solid(colours[i % 6], 0.35, coat=0.4), ball, (x, y, 0.93), 20, 80, scale=(0.15, 0.15, 0.15))
        elif i % 3 == 1:
            shapes.slab(solid(colours[i % 6], 0.6), 0.27, 0.25, 0.27, x, y, 0.78, bevel=0.01)
            shapes.slab(solid(colours[(i + 1) % 6], 0.5), 0.05, 0.26, 0.275, x, y, 0.78)
            shapes.slab(solid(colours[(i + 1) % 6], 0.5), 0.12, 0.05, 0.05, x, y, 1.055)
        else:
            shapes.slab(solid(colours[i % 6], 0.4), 0.3, 0.17, 0.13, x, y, 0.84, bevel=0.02)
            for side in (-0.09, 0.09):
                props.wheel(x + side, y - 0.09, 0.83, 0.05, width=0.03)
    for i in range(6):
        x, z = -2.75 + 0.17 * (i % 3) + rng.uniform(-0.06, 0.06), 2.75 + 0.3 * (i // 3) + 0.12 * (i % 2)
        shapes.lathe(solid(colours[i], 0.25, coat=0.6), ball, (x, 5.3, z), 20, 80, scale=(0.17, 0.17, 0.21))
        shapes.tube(solid("#F4F1E8", 0.7), [(x, 5.3, z - 0.2), (-2.5, 5.25, 1.35)], 0.008, 4)
    giver = dict(old=False, top="jacket", lining="#D8D2C4", trousers="#1E2028")
    folk.person(-2.35, 5.4, 14, "hold", 7, mood="glad", colour="#8A2E3A", gear=("shades", "bandana"), **giver)
    bearer = (-0.55, 5.35)
    folk.person(*bearer, 4, "carry", 3, mood="glad", colour="#8A2E3A", gear=("shades", "box", "flat_cap"), **giver)
    folk.person(0.6, 5.7, -10, "crossed", 11, mood="angry", colour="#8A2E3A", gear=("shades", "beanie"), **giver)
    for i, (x, y, turn, pose) in enumerate(((-1.75, 3.6, 168, "cheer"), (-1.0, 3.7, 24, "cheer"), (-0.3, 3.55, -8, "hold"), (-2.6, 3.9, 30, "clap"))):
        folk.put(x, y, turn, folk.child(i + 1, colour=colours[(i + 1) % 6], mood="glad"), pose)
    shapes.lathe(solid("#F2C230", 0.35, coat=0.4), ball, (-0.34, 3.2, 0.78), 20, 80, scale=(0.15, 0.15, 0.15))
    chief = (1.85, 3.7)
    folk.officer(*chief, -14, "police", False, 5, "hold", mood="worried", old=True, gear=("police_cap", "medals"), beard=False, hands={-1: (-0.2, -0.36, 1.1), 1: (0.2, -0.36, 1.1)}, grip={-1: "fist", 1: "fist"})
    props.group(lambda: (shapes.slab(solid("#F8F4E6", 0.85), 0.42, 0.012, 0.52), extras.lines(solid("#4A4E5A", 0.8), -0.15, -0.01, 0.44, (0.3, 0.24, 0.28, 0.2), 0.08, 0.025), shapes.slab(solid("#2E5E9C", 0.6), 0.12, 0.008, 0.07, 0.1, -0.01, 0.05)), (1.76, 3.3, 0.86), -14)
    folk.officer(3.0, 4.7, -30, "police", True, 8, "mourn", mood="scared")
    props.group(lambda: wheels.sedan(police=True), (4.6, 7.6, 0), -30)
    extras.fill("#FFECD4", 220)
    stage.camera((0.0, -1.2, 1.7), (0.0, 7, 1.7), 28)
    return 0.0


def _front_page(wide=1.0, tall=1.35):
    """The front page of La Llama: a flame for a name, a big portrait and a headline nobody can read."""
    paper, ink, red = solid("#F6F0DC", 0.9), solid("#22252E", 0.85), solid("#E0341E", 0.7)
    shapes.slab(paper, wide, 0.02, tall)
    front = -0.013
    shapes.slab(red, wide * 0.92, 0.006, tall * 0.16, 0, front, tall * 0.81)
    shapes.panel(solid("#F6D23E", 0.6), _scaled(FLAME, tall * 0.11, -wide * 0.34, tall * 0.825), front - 0.008)
    extras.lines(solid("#F6F0DC", 0.8), -wide * 0.22, front - 0.006, tall * 0.89, (wide * 0.6,), 0.1, tall * 0.075)
    extras.lines(ink, -wide * 0.45, front, tall * 0.75, (wide * 0.9, wide * 0.66), tall * 0.075, tall * 0.05)
    shapes.slab(solid("#A8B4BC", 0.8), wide * 0.6, 0.006, tall * 0.54, -wide * 0.15, front, tall * 0.07)
    shapes.panel(ink, _scaled(BUST, wide * 0.56, -wide * 0.15, tall * 0.07), front - 0.008)
    extras.lines(solid("#7A7E88", 0.8), wide * 0.19, front, tall * 0.58, (wide * 0.27, wide * 0.24, wide * 0.27, wide * 0.2, wide * 0.27, wide * 0.25, wide * 0.18), tall * 0.075, tall * 0.02)


def front_page():
    """Your face is on the front page of La Llama, and somebody buys two copies."""
    stage.sky(props.GOLDEN, 0.75, clouds=0.5, cloud_colour="#FFE2C4", sun_side=-30)
    props.sun("#FFD7A4", 2.8, (0.5, 0.8, -0.6))
    shapes.ground(wet_paving("#6A655E", 0.3, 0.42), 200)
    pavement(6.2, 6.6)
    houses(-22, 13, ROW)
    kiosk(-2.0, 7.4)
    city.tree(5.6, 9.6, 7.0, 4)
    seller = (-2.4, 5.9)
    folk.person(*seller, 20, "wave", 12, 0.14, mood="shout", old=True, colour="#3E7A62", gear=("flat_cap", "scarf"))
    for i in range(2):
        props.group(lambda: _front_page(0.62, 0.84), (-3.2 + i * 0.75, 5.7 - 0.1 * i, 0.3), 12)
    buyer = (0.35, 3.75)
    props.group(lambda: _front_page(0.84, 1.1), (-0.13, 3.08, 0.36), 5)
    props.group(lambda: _front_page(0.84, 1.1), (0.81, 3.1, 0.36), -5)
    folk.person(*buyer, 0, "hold", 5, 0.14, mood="scared", colour="#3E5A8A", beard=False, gear=(), height=1.06, hands={-1: extras.reach(*buyer, 0, (0.05, 3.2, 1.36), 0.14), 1: extras.reach(*buyer, 0, (0.65, 3.2, 1.36), 0.14)}, grip={-1: "fist", 1: "fist"})
    for x, y, turn, pose, seed, mood in ((1.85, 4.4, -38, "point", 9, "angry"), (2.8, 4.9, -36, "phone", 7, "scared"), (-1.35, 4.6, 30, "crossed", 2, "worried"), (3.7, 5.6, -34, "hips", 4, "angry")):
        folk.person(x, y, turn, pose, seed, 0.14, mood=mood)
    extras.fill("#FFE8CC", 220, 3.4)
    stage.camera((0.0, -0.8, 1.6), (0.0, 6, 1.75), 30)
    return 0.15


def _big_sheet(tones, wrong):
    """A spreadsheet pinned to the board: rows, a total, and a tick or a red cross."""
    shapes.slab(solid("#F8F4E8", 0.85), 1.35, 0.02, 1.9)
    ink = solid("#7A8290", 0.8)
    shapes.slab(solid(tones[0], 0.6), 1.2, 0.01, 0.2, 0, -0.015, 1.62)
    for row in range(7):
        z = 1.48 - row * 0.14
        for column, wide in enumerate((0.42, 0.24, 0.24)):
            red = wrong and row in (2, 5) and column == 2
            shapes.box(solid("#E0281E", 0.6) if red else ink, (wide * (1.3 if red else 1), 0.01, 0.075 if red else 0.045), ((-0.36, 0.06, 0.4)[column], -0.015, z))
    mark = solid("#E0281E" if wrong else "#2E9A4E", 0.5)
    strokes = (((-0.17, 0.1), (0.17, 0.44)), ((-0.17, 0.44), (0.17, 0.1))) if wrong else (((-0.2, 0.28), (-0.05, 0.1)), ((-0.05, 0.1), (0.24, 0.48)))
    for start, end in strokes:
        shapes.tube(mark, [(start[0], -0.03, start[1]), (end[0], -0.03, end[1])], 0.045, 8)


def one_that_fails():
    """The newsroom laid out your accounts: two sheets add up and one does not."""
    stage.sky(props.NIGHT, 0.8)
    extras.room(13, 8.0, 4.6, "#4A5668", "#5A5048", "#262C36", (4.1, 2.8, 2.3, 1.2))
    shapes.slab(solid("#E8E0CC", 0.6), 2.8, 0.06, 0.07, 4.1, 8.1, 2.3)
    props.group(lambda: buildings.office(0, 0, 10, 8, 16, 5, 0, 0.6), (11, 30, -10))
    shapes.slab(solid("#B07A44", 0.9, bump=0.3), 5.6, 0.1, 2.5, -0.9, 7.8, 1.65, bevel=0.02)
    for i, (tones, wrong) in enumerate(((("#2E8A8A",), False), (("#2E5E9C",), False), (("#C8702E",), True))):
        props.group(lambda: _big_sheet(tones, wrong), (-2.65 + i * 1.75, 7.7, 1.95), 0)
    ring = [(0.95 + 0.98 * math.cos(i * math.tau / 28), 7.62, 2.88 + 1.12 * math.sin(i * math.tau / 28)) for i in range(29)]
    shapes.tube(solid("#E0281E", 0.5), ring, 0.04, 6)
    props.group(lambda: _front_page(0.8, 1.05), (-4.75, 7.75, 1.9), 0)
    extras.table(0, 3.1, 4.6, 1.05, "#7A4E30")
    shapes.box(solid("#15181E", 0.5), (0.72, 0.5, 0.03), (-1.45, 2.95, 0.8), (0, 0, 8))
    shapes.box(solid("#15181E", 0.5), (0.72, 0.03, 0.46), (-1.4, 3.22, 1.02), (-12, 0, 8), 0.01)
    desk.pile(1.75, 3.05, 0.78, 6, -8, 4)
    desk.mate(1.15, 2.8, 0.78, 20)
    for i in range(3):
        shapes.box(solid("#F8F4E8", 0.85), (0.3, 0.42, 0.01), (-0.45 + i * 0.38, 2.85, 0.79 + i * 0.006), (0, 0, (-9, 4, 14)[i]))
        for row in range(4):
            shapes.box(solid("#E0281E" if i == 2 and row == 2 else "#7A8290", 0.8), (0.2, 0.025, 0.004), (-0.45 + i * 0.38, 2.98 - row * 0.08, 0.8 + i * 0.006), (0, 0, (-9, 4, 14)[i]))
    editor = (-0.75, 4.1)
    folk.person(*editor, 10, "stand", 12, mood="angry", old=True, beard=True, glasses=True, hair="short", hair_colour="#D8D4CC", top="shirt", colour="#F0ECE0", lining="#8A2E3A", trousers="#3A3E4C", gear=("tie",), height=1.0, hands={-1: (-0.13, -0.09, 1.56), 1: extras.reach(*editor, 10, (-0.35, 3.5, 0.9))}, grip={-1: "fist", 1: "open"}, elbows={-1: (-1, 0.1, -0.6), 1: (1, 0.2, -0.6)})
    receiver = solid("#C8241E", 0.35, coat=0.4)
    shapes.tube(receiver, [(-0.9, 3.98, 1.68), (-0.93, 3.93, 1.6), (-0.88, 3.88, 1.5)], 0.035, 8)
    shapes.slab(receiver, 0.3, 0.26, 0.12, -0.85, 3.3, 0.78, bevel=0.03)
    folk.person(1.85, 4.6, 172, "point", 9, mood="worried", beard=False, old=False, hair="curly", hair_colour="#7A2E18", top="jacket", colour="#D8A83A", trousers="#2A3048", gear=(), hands={1: (0.55, -0.4, 1.62), -1: (-0.25, -0.1, 0.98)}, grip={1: "open", -1: "fist"})
    folk.person(2.75, 4.5, -30, "crossed", 5, mood="worried", old=False, beard=True, top="hoodie", colour="#3E7A6E", gear=())
    folk.person(-2.9, 4.6, 30, "phone", 7, mood="worried", old=False, colour="#8A4A7A", gear=("phone",))
    stage.light("AREA", (-0.8, 5.6, 4.4), "#FFF0D0", 330, (-0.8, 7.7, 2.6), 2.4, visible=False)
    extras.ceiling_lamp(0.2, 3.7, 3.15, power=230)
    extras.fill("#FFE4C8", 190, 3.8)
    stage.camera((0.0, -0.8, 1.75), (0.0, 6, 1.95), 30)
    return 0.4


SCENES = {
    "six_at_dawn": six_at_dawn, "friend_with_accent": friend_with_accent, "no_plates": no_plates, "friday_notebook": friday_notebook,
    "toys_from_others": toys_from_others, "front_page": front_page, "one_that_fails": one_that_fails,
}
