"""An organisation outside the law and the people who come to see its boss."""

import random

from .. import buildings, desk, shapes, stage, street, wheels
from ..shading import flag_cloth, glow, solid, wet_paving
from . import extras, folk, props
from .globe import official
from .streets import ROW, houses


def _thug(x, y, turn, pose, seed, colour, **change):
    """One of the people of an organisation, in plain clothes."""
    return folk.person(x, y, turn, pose, seed, mood="angry", **{"top": "jacket", "colour": colour, "lining": "#D8D2C4", "trousers": "#22242C", "old": False, "gear": ("shades",), **change})


def jacket_on():
    """He came without notice, keeps his jacket on and wants a bigger share."""
    stage.sky(props.NIGHT, 0.8)
    shapes.ground(solid("#4A4038", 0.9, grime=0.4, bump=0.3), 200, -0.12)
    extras.room(12, 7.6, 4.4, "#6E3A34", "#5A4030", "#2E2420", (0, 6.6, 2.3, 0.9))
    frame = solid("#3A2418", 0.6)
    for x in (-3.3, -1.1, 1.1, 3.3):
        shapes.slab(frame, 0.1, 0.14, 2.3, x, 7.7, 0.9)
    for x, turn in ((-2.6, 14), (2.7, -12)):
        props.group(lambda: extras.pickup(lights=9.0), (x, 13.2, -0.12), turn)
        stage.light("SPOT", (x, 10.2, 1.0), "#FFE8C0", 700, (x * 0.6, 7, 1.2), 0.2, 60, 0.6)
    for x, seed, turn in ((-1.0, 5, 8), (0.6, 7, 0), (1.7, 11, -10)):
        _thug(x, 9.6, turn, "crossed", seed, "#8A2E3A")
    props.lamp((0, 9.0, 3.4), "#FFC890", 420, 0.5)
    extras.table(0, 3.05, 3.6, 1.15, "#8A5230")
    extras.banknotes(-1.35, 2.95, 0.78, 26, 0, (0.26, 0.13, 0.036))
    extras.banknotes(0.85, 2.85, 0.78, 8, 14, (0.26, 0.13, 0.036))
    shapes.box(solid("#2E5E4A", 0.6), (0.5, 0.36, 0.035), (0.05, 2.8, 0.8), (0, 0, -6), 0.01)
    desk.mate(-0.5, 2.75, 0.78, 30)
    boss = (0.25, 3.88)
    hands = {side: extras.reach(*boss, 0, (boss[0] + side * 0.4, 3.5, 0.86)) for side in (-1, 1)}
    folk.person(*boss, 0, "stand", 4, mood="angry", top="coat", colour="#1E222C", lining="#B8322A", trousers="#1A1C24", hair="short", hair_colour="#17120F", beard=True, old=False, glasses=False, gear=("collar",), height=1.02, lean=16, head=(-10, 0, 0), hands=hands, grip={-1: "open", 1: "fist"})
    _thug(-2.3, 4.3, 34, "crossed", 9, "#3E6A72", gear=("beanie",))
    _thug(2.6, 4.4, -36, "hips", 3, "#4E6A3E", gear=("flat_cap",))
    extras.ceiling_lamp(0.1, 3.5, 2.75, power=300)
    extras.fill(energy=200, y=3.8)
    stage.camera((0.0, -0.8, 1.7), (0.05, 6, 1.7), 30)
    return 0.5


def closed_clinic():
    """The clinic shut years ago; the teacher asks whether you can bring a doctor."""
    stage.sky(props.DAY, 0.8, clouds=0.6, sun_side=34)
    props.sun("#FFE2B8", 3.6, (0.6, 0.8, -0.7))
    shapes.ground(props.earth("#A8804E", "#C49C66", 0.3, 0.6), 300)
    wall = solid("#D8D0B8", 0.95, grime=0.6, bump=0.4)
    shapes.pierced_wall(wall, 11, 4.1, shapes.arch_outline(1.7, 2.6, False), 0.1, 0.3, (0, 8.6, 0))
    shapes.slab(wall, 11, 5, 4.1, 0, 11.5)
    shapes.slab(solid("#5E8E86", 0.95, grime=0.6), 11.02, 0.06, 0.9, 0, 8.58)
    shapes.slab(solid("#A8584A", 0.9, grime=0.5), 11.6, 6.4, 0.22, 0, 11.2, 4.1)
    shapes.slab(solid("#4A3A2E", 0.9), 1.7, 0.08, 2.6, 0, 8.9, 0.1)
    plank, nail = solid("#A8783E", 0.9, grime=0.4), solid("#3A3A3E", 0.4, 0.6)
    for z, turn in ((0.7, 7), (1.4, -9), (2.1, 5)):
        shapes.box(plank, (2.4, 0.06, 0.26), (0, 8.55, z), (0, turn, 0))
        for side in (-1.05, 1.05):
            shapes.lathe(nail, [(0.001, 0), (0.035, 0), (0.035, 0.02), (0.001, 0.02)], (side, 8.51, z - side * 0.012 * turn), 8, rotation=(90, 0, 0))
    for side in (-1, 1):
        shapes.slab(solid("#1E2A30", 0.2), 1.6, 0.06, 1.4, side * 3.4, 8.55, 1.4)
        for turn in (32, -32):
            shapes.box(plank, (2.0, 0.05, 0.2), (side * 3.4, 8.48, 2.1), (0, turn, 0))
    shapes.slab(solid("#EDE6D2", 0.8, grime=0.5), 3.4, 0.1, 0.95, 0, 8.5, 2.95, bevel=0.02)
    red = solid("#C8382E", 0.8, grime=0.4)
    shapes.slab(red, 0.66, 0.04, 0.22, -1.15, 8.42, 3.32)
    shapes.slab(red, 0.22, 0.04, 0.66, -1.15, 8.42, 3.1)
    extras.lines(solid("#5A6A6E", 0.8), -0.6, 8.43, 3.58, (1.9, 1.3), 0.3, 0.13)
    rng = random.Random(6)
    weed = solid("#6E8A3E", 0.9, bump=0.5)
    for _ in range(170):
        x = rng.uniform(-6, 6)
        if abs(x) > 0.5:
            shapes.tube(weed, [(x, 8.3 - rng.random() * 0.8, 0), (x + rng.uniform(-0.15, 0.15), 8.1 - rng.random() * 0.6, rng.uniform(0.3, 0.9))], 0.03, 4, 0.3)
    props.map_model("broadleaf", (-8.6, 13, 0), 6)
    props.map_model("water_tower", (9.4, 17, 0), 5)
    white = dict(top="coat", colour="#FAFAF6", lining="#4E7AB5", trousers="#3A3E52")
    teacher = (-0.25, 3.6)
    folk.person(*teacher, 4, "surrender", 9, mood="worried", beard=False, old=False, hair="long", hair_colour="#4A2A18", **white, gear=(), height=1.0, hands={-1: (-0.42, -0.42, 1.12), 1: (0.26, -0.4, 1.02)}, grip={-1: "open", 1: "open"})
    for i, (x, y, turn) in enumerate(((-1.15, 3.9, 22), (0.75, 3.8, -16), (1.5, 4.5, -24))):
        folk.put(x, y, turn, folk.child(i + 1, **{**white, "trousers": "#4A5A8A"}, mood=("worried", "calm", "scared")[i], gear=("backpack",)), ("hold", "stand", "rest")[i])
    folk.person(2.5, 4.6, -30, "mourn", 12, mood="worried", old=True, hair="bun", beard=False, colour="#8A4A6A", gear=("blanket",))
    folk.person(-2.3, 4.7, 28, "crossed", 7, mood="worried", colour="#C8702E", gear=("flat_cap",))
    folk.person(-3.3, 5.3, 34, "hips", 5, mood="angry", colour="#3E6A72")
    props.dog(3.1, 4.0, 0, -20)
    extras.fill("#FFE8CC", 220)
    stage.camera((0.0, -1.3, 1.55), (0.0, 7, 1.75), 28)
    return 0.05


def recorder_at_door():
    """A reporter alone at the door, with a recorder and three names."""
    stage.sky(props.DUSK, 0.45, clouds=0.6, cloud_colour="#8A5A7A", sun_side=-20)
    shapes.ground(wet_paving("#4A4A50", 0.3, 0.5), 200, -0.15)
    houses(-22, 15, ROW)
    props.group(lambda: wheels.sedan("#D8A02E", lights=4.0), (3.0, 8.6, -0.15), 70)
    shapes.slab(solid("#8E867A", 0.85, grime=0.3, bump=0.3), 9, 3.4, 0.15, 0, 4.0, -0.15)
    inside, wood = solid("#7A3E38", 0.9, grime=0.2), desk.wood("#4A2614", "#8E5430", 0.4)
    shapes.pierced_wall(inside, 9, 4.6, shapes.arch_outline(2.5, 3.1, False), 0.0, 0.35, (0, 2.2, 0))
    for side in (-1, 1):
        shapes.slab(wood, 0.18, 0.1, 3.2, side * 1.34, 2.14)
    shapes.slab(wood, 2.86, 0.1, 0.2, 0, 2.14, 3.1)
    door = shapes.slab(wood, 0.09, 2.1, 3.05, -1.36, 1.05, 0)
    door.rotation_euler.z = -0.16
    shapes.lathe(solid("#D9B04A", 0.3, 0.8), [(0.001, 0), (0.05, 0.02), (0.05, 0.06), (0.001, 0.09)], (-1.1, 0.75, 1.1), 14, rotation=(0, 90, 0))
    shapes.lathe(glow("#FFD9A0", 9), [(0.01, 0), (0.12, 0.05), (0.13, 0.22), (0.01, 0.28)], (0.95, 2.75, 2.65), 16).pass_index = 1
    props.lamp((0.5, 2.7, 2.6), "#FFD09A", 150, 0.25)
    at = (0.05, 3.55)
    recorder, book = (0.36, 2.72, 1.36), (-0.4, 3.0, 1.0)
    folk.person(*at, 0, "stand", 9, mood="angry", beard=False, old=False, glasses=True, hair="curly", hair_colour="#7A2E18", top="coat", colour="#D8A83A", lining="#2E3E5A", trousers="#2A3048", gear=("backpack",), height=1.0, lean=4, hands={1: extras.reach(*at, 0, (0.34, 2.86, 1.3)), -1: extras.reach(*at, 0, (-0.36, 3.16, 1.12))}, grip={1: "fist", -1: "open"}, elbows={1: (0.6, 0.2, -1), -1: (-1, 0.2, -0.8)})
    dark = solid("#1E2128", 0.35)
    shapes.box(dark, (0.1, 0.06, 0.24), recorder, (-14, 0, 0), 0.015)
    shapes.box(glow("#FF2A1E", 7), (0.03, 0.01, 0.03), (0.36, 2.675, 1.44)).pass_index = 1
    shapes.box(solid("#9AB8C0", 0.3), (0.07, 0.01, 0.06), (0.36, 2.69, 1.36), (-14, 0, 0))
    props.group(lambda: (shapes.slab(solid("#FFF8E4", 0.85), 0.32, 0.02, 0.4), extras.lines(solid("#2E4A8A", 0.8), -0.11, -0.014, 0.31, (0.21, 0.17, 0.23), 0.1, 0.035)), book, 8)
    folk.officer(-2.3, 8.0, 20, "worker", False, 5, "stand", mood="calm", gear=("beanie",))
    stage.light("AREA", (0, 5.5, 5.5), "#FFC8A0", 520, (0.5, 11, 1), 4, visible=False)
    stage.light("AREA", (0.0, 0.6, 2.9), "#FFDFB8", 95, (0.05, 3.5, 1.3), 1.2, visible=False)
    stage.camera((0.12, -0.35, 1.62), (0.0, 4, 1.5), 29)
    return 0.4


def sweating_messenger():
    """An envelope with an official seal, brought by somebody who has never been here."""
    stage.sky(props.GOLDEN, 0.7, clouds=0.4, sun_side=-36)
    props.sun("#FFD29A", 2.6, (0.7, 0.8, -0.5))
    shapes.ground(props.earth("#8A6A42", "#AC8A58", 0.3, 0.6), 300)
    buildings.house(-6.2, 10.5, 12.4, "#E8D8B0", 5.0, 5)
    for i in range(6):
        shapes.lathe(solid("#E8E0CC", 0.7, grime=0.2), [(0.2, 0), (0.16, 0.2), (0.15, 3.0), (0.22, 3.2)], (-6.2 + i * 2.48, 8.6, 0), 18)
    shapes.slab(solid("#B8583A", 0.85, grime=0.3), 14, 3, 0.2, 0, 9.3, 3.2)
    props.group(lambda: wheels.sedan("#1E2A44"), (-4.6, 7.4, 0), 128)
    street.palm(6.6, 13, 7.5)
    props.group(lambda: extras.pickup("#7A2A2A"), (5.0, 8.4, 0), -38)
    at = (0.0, 3.35)
    hands = {side: extras.reach(*at, 0, (side * 0.31, 2.84, 1.16)) for side in (-1, 1)}
    official(*at, 0, "hold", 6, "#6E7A92", mood="scared", hair="bald", old=False, glasses=True, height=0.98, hands=hands, grip={-1: "fist", 1: "fist"}, elbows={-1: (-1, 0.2, -0.8), 1: (1, 0.2, -0.8)})

    def envelope():
        shapes.slab(solid("#F6ECD0", 0.85), 0.6, 0.02, 0.4)
        flap = solid("#D8C89E", 0.85)
        shapes.panel(flap, [(-0.3, 0.4), (0.0, 0.17), (0.3, 0.4)], -0.014)
        shapes.lathe(solid("#C8241E", 0.35, coat=0.4), [(0.001, 0), (0.085, 0), (0.075, 0.025), (0.001, 0.03)], (0, -0.014, 0.18), 20, rotation=(90, 0, 0))
        for i, tone in enumerate(("#74ACDF", "#F4F1E8", "#74ACDF")):
            shapes.box(solid(tone, 0.6), (0.14, 0.006, 0.03), (-0.2, -0.016, 0.09 - i * 0.03))

    props.group(envelope, (0, 2.79, 0.97), 0)
    drop = solid("#9ADCF8", 0.1, coat=0.6)
    for x, z in ((-0.07, 1.62), (0.08, 1.66), (-0.13, 1.54), (0.14, 1.52), (0.01, 1.68), (-0.17, 1.68), (0.18, 1.7)):
        shapes.lathe(drop, [(0.001, 0), (0.016, 0.012), (0.012, 0.03), (0.001, 0.055)], (x, 3.17, z), 10)
    for x, y, turn, pose, seed, tone, gear in ((-1.45, 3.9, 34, "crossed", 7, "#A8342E", ("shades",)), (1.5, 3.9, -36, "hips", 11, "#2E6A62", ("shades", "beanie")), (-2.6, 4.9, 30, "hips", 3, "#4A5A3E", ("flat_cap",)), (2.7, 4.9, -34, "crossed", 5, "#5A3E6E", ("shades",))):
        _thug(x, y, turn, pose, seed, tone, gear=gear)
    props.dog(0.95, 3.2, 0, 120)
    extras.fill("#FFE4C0", 200, 3.4)
    stage.camera((0.0, -0.9, 1.55), (0.0, 6, 1.68), 30)
    return 0.1


def last_page():
    """The judge always drinks the same coffee, and reads every page."""
    stage.sky(props.NIGHT, 0.6)
    extras.room(12, 7.6, 4.8, desk.wood("#2E1A10", "#6A4226", 0.4), solid("#2E4A3E", 0.9), "#2E241C", (3.6, 1.9, 2.4, 1.3))
    shapes.slab(solid("#E0D8C0", 0.7), 1.9, 0.06, 0.06, 3.6, 7.7, 2.5)
    shapes.slab(solid("#E0D8C0", 0.7), 0.06, 0.06, 2.4, 3.6, 7.7, 1.3)
    props.group(lambda: buildings.office(0, 0, 9, 8, 14, 3, 0, 0.5), (12, 30, -9))
    rng = random.Random(4)
    for z in (0.5, 1.25, 2.0, 2.75, 3.5):
        shapes.slab(solid("#4A2A18", 0.6), 4.6, 0.45, 0.06, -3.5, 7.3, z)
        x = -5.7
        while x < -1.35:
            wide, tall = rng.uniform(0.08, 0.17), rng.uniform(0.42, 0.6)
            shapes.slab(solid(rng.choice(("#8A2A26", "#2E4A6E", "#2E5A3E", "#B8883A", "#5A2A4A", "#C8B48A")), 0.6), wide * 0.92, 0.3, tall, x, 7.2, z + 0.06)
            x += wide
    props.flagpole(flag_cloth(), 2.25, 7.0, 3.6, 1.2, 0, 3, 0.75)
    extras.table(0, 2.95, 3.6, 1.2, "#7A4826")
    paper = solid("#F6EFDC", 0.85)
    for i in range(11):
        shapes.box(paper if i % 4 else solid("#C89A5A", 0.8), (0.62, 0.46, 0.04), (-1.15 + rng.uniform(-0.02, 0.02), 2.95, 0.8 + i * 0.041), (0, 0, rng.uniform(-5, 5)))
    shapes.box(solid("#C89A5A", 0.8), (1.0, 0.62, 0.02), (0.02, 2.72, 0.79))
    shapes.box(paper, (0.42, 0.56, 0.02), (-0.22, 2.72, 0.81))
    for i in range(6):
        shapes.box(solid("#5A5E68", 0.8), (0.3 - 0.06 * (i % 3), 0.02, 0.004), (-0.24, 2.92 - i * 0.075, 0.823))
    cup = solid("#F4F1E8", 0.3, coat=0.5)
    shapes.lathe(cup, [(0.001, 0), (0.16, 0), (0.18, 0.02), (0.001, 0.02)], (0.92, 2.65, 0.78), 26)
    shapes.lathe(cup, [(0.05, 0), (0.09, 0.08), (0.1, 0.17), (0.085, 0.17), (0.08, 0.13)], (0.92, 2.65, 0.8), 26, caps=False)
    shapes.lathe(solid("#2A140A", 0.2), [(0.001, 0), (0.086, 0)], (0.92, 2.65, 0.94), 20, caps=False)
    brass = solid("#C9A24A", 0.3, 0.8)
    shapes.lathe(brass, [(0.13, 0), (0.12, 0.03), (0.02, 0.05), (0.02, 0.5), (0.001, 0.5)], (1.5, 3.2, 0.78), 18)
    shapes.lathe(solid("#2E8A5E", 0.3, coat=0.5), [(0.25, 0.42), (0.2, 0.54), (0.06, 0.62), (0.001, 0.63)], (1.5, 3.2, 0.78), 26, caps=False)
    props.lamp((1.5, 3.1, 1.16), "#FFD890", 60, 0.12)
    judge = (0.1, 3.95)
    sheet = (0.06, 3.34, 0.8)
    folk.person(*judge, 0, "seat", 12, 0.12, mood="calm", beard=False, old=True, hair="bun", glasses=True, top="coat", colour="#1C1E28", lining="#F6F2E6", trousers="#1C1E28", gear=("collar",), height=1.0, head=(-12, 0, 0), hands={-1: extras.reach(*judge, 0, (-0.17, 3.4, 0.93), 0.12), 1: extras.reach(*judge, 0, (0.29, 3.4, 0.93), 0.12)}, grip={-1: "fist", 1: "fist"})
    props.group(lambda: (shapes.slab(paper, 0.4, 0.012, 0.3), extras.lines(solid("#5A5E68", 0.8), -0.15, -0.01, 0.24, (0.3, 0.24, 0.28, 0.12), 0.055, 0.02)), sheet, 0)
    shapes.slab(solid("#6E2A24", 0.4, coat=0.3), 1.0, 0.16, 1.7, *(0.1, 4.45), 0, bevel=0.08)
    for x, turn, seed in ((-1.0, 14, 4), (1.3, -14, 6)):
        folk.officer(x, 5.0, turn, "police", True, seed, "crossed", mood="angry", gear=("police_cap", "armour"))
    stage.light("AREA", (0, 5.6, 4.6), "#FFD8A0", 260, (0, 5.6, 0), 3, visible=False)
    extras.fill("#FFE0B8", 130, 3.6)
    stage.camera((0.0, -0.45, 1.75), (0.03, 5, 1.42), 32)
    return 0.55


def wanted_abroad():
    """A file with a photo and ten fingerprints, and a plane that waits for you."""
    stage.sky(props.NIGHT, 0.9)
    shapes.ground(wet_paving("#4A4E58", 0.12, 0.5), 300, -1.2)
    extras.room(13, 7.6, 4.8, "#5E6E78", "#4A4640", "#2E3438", (1.9, 5.6, 2.7, 1.0))
    for i in range(4):
        shapes.slab(solid("#23282C", 0.5), 0.09, 0.14, 2.7, -0.9 + i * 1.866, 7.7, 1.0)
    props.group(lambda: extras.jet("#E8ECEE", "#D8322A", lit=5.0), (3.9, 18.5, -1.2), -10, 1.05)
    for x in (-2, 3, 8):
        stage.light("SPOT", (x, 12, 6), "#FFF0D0", 2200, (x + 0.6, 18, 0.8), 0.4, 70, 0.7)
    for i in range(16):
        shapes.lathe(glow("#4AA0FF" if i % 2 else "#FFB04A", 14), [(0.01, 0), (0.14, 0.05), (0.01, 0.2)], (-16 + i * 3, 30, -1.1), 8).pass_index = 1
    shapes.slab(solid("#B8905A", 0.95, bump=0.3), 3.1, 0.1, 2.9, -2.75, 7.4, 1.0)
    paper, ink = solid("#F6F0DE", 0.85), solid("#2A2E3A", 0.8)
    shapes.slab(paper, 1.45, 0.02, 2.1, -3.35, 7.32, 1.5)
    shapes.slab(solid("#8AA8B8", 0.8), 1.15, 0.01, 1.3, -3.35, 7.3, 2.15)
    bust = [(-0.5, 0), (-0.46, 0.3), (-0.3, 0.44), (-0.13, 0.48), (-0.22, 0.68), (-0.23, 0.92), (-0.12, 1.1), (0.12, 1.1), (0.23, 0.92), (0.22, 0.68), (0.13, 0.48), (0.3, 0.44), (0.46, 0.3), (0.5, 0)]
    shapes.panel(ink, [(x - 3.35, z + 2.15) for x, z in bust], 7.285)
    extras.lines(solid("#D8322A", 0.7), -3.85, 7.3, 1.95, (1.0,), 0.2, 0.14)
    extras.lines(ink, -3.85, 7.3, 1.72, (0.8,), 0.14, 0.06)
    shapes.slab(paper, 1.25, 0.02, 1.15, -1.95, 7.32, 1.5)
    for i in range(10):
        spot = (-2.42 + (i % 5) * 0.235, 7.3, 2.3 - (i // 5) * 0.5)
        shapes.lathe(ink, [(0.001, 0), (0.095, 0), (0.095, 0.004), (0.001, 0.004)], spot, 16, rotation=(90, 0, 0), scale=(1, 1.6, 1))
        for ridge in range(4):
            shapes.box(solid("#8A8E98", 0.8), (0.11, 0.006, 0.016), (spot[0], 7.29, spot[2] - 0.09 + ridge * 0.055), (0, (i * 47 % 30) - 15, 0))
    shapes.slab(paper, 1.1, 0.02, 0.8, -1.95, 7.32, 2.85)
    shapes.slab(solid("#6E9A6A", 0.8), 0.96, 0.01, 0.66, -1.95, 7.3, 2.92)
    shapes.lathe(solid("#D8322A", 0.6), [(0.15, 0), (0.2, 0), (0.2, 0.01), (0.15, 0.01)], (-1.85, 7.29, 3.3), 24, rotation=(90, 0, 0), caps=False)
    extras.table(0, 3.1, 4.0, 1.0, "#6E4A30")
    shapes.box(solid("#C89A5A", 0.8), (0.8, 0.52, 0.02), (0.0, 2.85, 0.79), (0, 0, 5))
    shapes.box(paper, (0.36, 0.46, 0.015), (0.14, 2.86, 0.805), (0, 0, 5))
    shapes.tube(solid("#C9CDD2", 0.25, 0.9), [(0.95 + 0.1 * a, 2.8 + 0.1 * b, 0.8) for a, b in ((1, 0), (0.7, 0.7), (0, 1), (-0.7, 0.7), (-1, 0), (-0.7, -0.7), (0, -1), (0.7, -0.7), (1, 0))], 0.018, 6)
    shapes.tube(solid("#C9CDD2", 0.25, 0.9), [(1.24 + 0.1 * a, 2.88 + 0.1 * b, 0.8) for a, b in ((1, 0), (0.7, 0.7), (0, 1), (-0.7, 0.7), (-1, 0), (-0.7, -0.7), (0, -1), (0.7, -0.7), (1, 0))], 0.018, 6)
    official(-0.45, 4.1, 12, "point", 7, "#2E3E6A", mood="angry", old=True, height=1.0, hands={-1: (-0.62, 0.05, 1.5), 1: (0.24, -0.38, 1.02)}, grip={-1: "open", 1: "open"})
    official(0.85, 4.2, -14, "phone", 3, "#6A3A3E", mood="worried", gear=("phone",))
    folk.person(2.1, 4.3, -26, "crossed", 5, mood="angry", top="jacket", colour="#26304A", lining="#F2C230", trousers="#23262E", beard=False, gear=("hi_vis", "shades"))
    folk.person(3.1, 4.7, -30, "hips", 9, mood="calm", top="jacket", colour="#26304A", lining="#F2C230", trousers="#23262E", beard=False, gear=("hi_vis",))
    stage.light("AREA", (-2.6, 5.2, 4.4), "#FFE8C0", 220, (-2.7, 7.4, 2.2), 1.6, visible=False)
    stage.light("AREA", (0.6, 4.2, 4.6), "#FFE0B8", 240, (0.6, 4.2, 0), 2.4, visible=False)
    extras.fill("#FFE4C8", 190)
    stage.camera((0.0, -0.9, 1.75), (0.0, 6, 1.85), 29)
    return 0.5


def tied_driver():
    """The lorry came back empty, and its driver tells it differently each time."""
    stage.sky(props.NIGHT, 0.5)
    extras.room(16, 12.5, 6.2, "#6A7478", "#5E5A54", "#23282C")
    for i in range(14):
        shapes.slab(solid("#59666C", 0.6, 0.3, grime=0.3), 0.12, 0.06, 6, -7.5 + i * 1.15, 12.4)

    def empty_lorry():
        canvas, dark, iron = solid("#C8702E", 0.8, grime=0.3), solid("#1A1614", 0.95), solid("#3A3E44", 0.6, 0.3)
        shapes.slab(iron, 2.5, 6.4, 0.3, 0, 3.2, 0.8)
        for side in (-1, 1):
            shapes.slab(canvas, 0.1, 6.2, 2.4, side * 1.2, 3.2, 1.1)
            for y in (0.8, 1.8, 5.4):
                props.wheel(side * 1.12, y, 0.48, 0.48, width=0.3, turn=90)
            leaf = shapes.slab(canvas, 0.08, 1.15, 2.4, side * 1.62, -0.38, 1.1)
            leaf.rotation_euler.z = side * 0.7
            shapes.box(glow("#FF3A24", 3), (0.2, 0.05, 0.14), (side * 1.0, -0.03, 0.95)).pass_index = 1
        shapes.slab(canvas, 2.5, 6.2, 0.1, 0, 3.2, 3.5)
        shapes.slab(dark, 2.3, 0.1, 2.4, 0, 6.2, 1.1)
        shapes.slab(solid("#8A5A34", 0.8, grime=0.3), 2.3, 6.1, 0.05, 0, 3.2, 1.1)
        props.carton(0.5, 2.6, 1.15, (0.6, 0.5, 0.4), 24)

    props.group(empty_lorry, (1.9, 7.6, 0), -14)
    stage.light("AREA", (1.9, 9.0, 3.3), "#FFD8A0", 60, (1.9, 9.4, 1), 1.2, visible=False)
    at = (0.0, 4.1)
    chair = solid("#8A5230", 0.7)
    shapes.slab(chair, 0.52, 0.5, 0.05, *at, 0.42)
    for px in (-0.22, 0.22):
        shapes.slab(chair, 0.05, 0.05, 1.15, px, at[1] + 0.27)
        shapes.slab(chair, 0.05, 0.05, 0.42, px, at[1] - 0.2)
    folk.person(*at, 0, "seat", 5, mood="scared", hair="messy", beard=True, old=False, top="shirt", colour="#E0B84A", lining="#F4F1E8", trousers="#3E5A8A", gear=(), height=1.0, head=(4, -10, 0), hands={-1: (-0.16, 0.3, 0.62), 1: (0.16, 0.3, 0.62)}, elbows={-1: (-1, 0.6, -0.4), 1: (1, 0.6, -0.4)})
    rope = solid("#E8D09A", 0.95, bump=0.6, scale=20)
    for i in range(4):
        z = 0.78 + i * 0.075
        ring = [(0.29 * a, at[1] + 0.04 + 0.21 * b, z + 0.012 * a) for a, b in ((1, 0), (0.87, -0.5), (0.5, -0.87), (0, -1), (-0.5, -0.87), (-0.87, -0.5), (-1, 0), (-0.8, 1.2), (0.8, 1.2), (1, 0))]
        shapes.tube(rope, ring, 0.02, 6)
    _thug(-1.3, 4.3, 44, "point", 7, "#A8342E", hands={1: (0.5, -0.45, 1.3), -1: (-0.26, -0.1, 0.96)}, gear=("beanie",))
    _thug(1.4, 4.4, -44, "crossed", 3, "#2E6A62")
    _thug(-2.6, 5.2, 34, "phone", 11, "#4A5A7A", gear=("phone", "flat_cap"))
    _thug(3.3, 5.0, -40, "hips", 9, "#6E4A7A", gear=())
    for x, y, size, turn in ((-4.4, 7.4, (1.3, 1.0, 0.9), 8), (-4.2, 7.5, (0.9, 0.8, 0.7), -10)):
        props.carton(x, y, 0 if turn > 0 else 0.9, size, turn)
    extras.ceiling_lamp(0.0, 4.0, 2.75, power=420)
    extras.ceiling_lamp(-3.4, 8.0, 4.2, power=300)
    extras.fill("#FFE0C0", 190)
    stage.camera((0.0, -0.8, 1.55), (0.0, 6, 1.6), 30)
    return 0.55


SCENES = {
    "jacket_on": jacket_on, "closed_clinic": closed_clinic, "recorder_at_door": recorder_at_door, "sweating_messenger": sweating_messenger,
    "last_page": last_page, "wanted_abroad": wanted_abroad, "tied_driver": tied_driver,
}
