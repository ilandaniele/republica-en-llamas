"""Trouble in the rest of the world, as it reaches the president's desk."""

import math
import random

from .. import desk, shapes, stage, wheels
from ..shading import flag_cloth, glow, smoke, solid, wet_paving
from . import extras, folk, props
from .laboratory import _armchair

ARGENTINA = ("#74ACDF", "#F4F1E8", "#74ACDF")
TEAL = ("#F4F1E8", "#1E8C8A", "#E0702E")
PLUM = ("#7A3E9C", "#F2CE3C", "#7A3E9C")
AMBER = ("#D9782E", "#1E3E4E", "#D9782E")


def official(x, y, turn, pose, seed, colour="#2E3448", **change):
    """Somebody in a suit and a tie."""
    looks, stance = folk.split({"beard": False, "gear": ("tie",), "colour": colour, **change})
    return folk.put(x, y, turn, folk.neighbour(seed, **{**folk.SUIT, **looks}), pose, **stance)


def palace_room(depth=9.0):
    extras.room(13, depth, 5.2, desk.wood("#3A2216", "#7E5232", 0.4), solid("#7A2E30", 0.9, grime=0.15), "#5A4632")
    gold = solid("#C9A24A", 0.35, 0.7)
    for side in (-1, 1):
        for x in (3.2, 5.6):
            shapes.slab(gold, 0.1, 0.06, 4.6, side * x, depth - 0.04, 0.2)
        shapes.slab(gold, 2.4, 0.06, 0.1, side * 4.4, depth - 0.04, 4.7)


def _oil_drum():
    """A black drum with a red band, a metre tall."""
    black = solid("#1E2228", 0.35, 0.3)
    side = [(0.3, 0), (0.33, 0.02), (0.33, 0.3), (0.35, 0.33), (0.33, 0.36), (0.33, 0.64), (0.35, 0.67), (0.33, 0.7), (0.33, 0.98), (0.3, 1.0), (0.001, 1.0)]
    shapes.lathe(black, side, sides=30)
    shapes.lathe(solid("#D8322A", 0.4), [(0.336, 0.38), (0.336, 0.62)], sides=30, caps=False)


def oil_sheets():
    """The minister holds two spreadsheets: in one the bills explode, in the other the deficit does."""
    stage.sky([(0.0, "#0C1018"), (1.0, "#22304A")], 0.6)
    palace_room(8.6)
    shapes.slab(solid("#101418", 0.4), 5.4, 0.12, 2.5, 0, 8.45, 2.0, bevel=0.03)
    shapes.slab(glow("#0E2438", 1.0), 5.2, 0.02, 2.3, 0, 8.38, 2.1)
    for i in range(5):
        shapes.slab(glow("#2A5678", 1.0), 5.0, 0.01, 0.02, 0, 8.36, 2.4 + i * 0.4)
    climb = [(-2.4, 2.35), (-1.7, 2.5), (-1.2, 2.42), (-0.5, 2.75), (0.1, 2.7), (0.8, 3.2), (1.2, 3.15), (1.9, 4.05)]
    shapes.tube(glow("#FF2A14", 1.6), [(x, 8.33, z) for x, z in climb], 0.05, 8).pass_index = 1
    extras.arrow(glow("#FF2A14", 1.6), (1.85, 3.95), (2.25, 4.35), 8.32, 0.12)
    extras.table(0, 3.0, 4.4, 1.0, "#6E3E22", 0.8)
    desk.pile(-1.75, 3.05, 0.8, 5, 8, 3)
    desk.mate(-1.2, 2.85, 0.8, 40)
    props.group(_oil_drum, (1.15, 2.95, 0.8), 0, 0.52)
    props.map_model("oil_pump", (1.85, 3.1, 0.8), 0.6, 20)
    minister = (0.0, 4.1)
    for side, tones, heights in ((-1, ("#E88A2E", "#D8362A"), (0.05, 0.08, 0.13, 0.22, 0.36)), (1, ("#3E78B5", "#2A4E8A"), (0.36, 0.24, 0.15, 0.09, 0.05))):
        def sheet():
            shapes.slab(solid("#F8F4E8", 0.85), 0.62, 0.012, 0.8)
            extras.lines(solid("#5A5E68", 0.8), -0.25, -0.012, 0.72, (0.3, 0.44), 0.06, 0.025)
            extras.bars(tones, -0.27, -0.012, 0.08, 0.54, heights)
            ends = ((-0.24, 0.24), (0.1, 0.56)) if side < 0 else ((-0.1, 0.56), (0.24, 0.24))
            extras.arrow(solid("#D8362A", 0.6), *ends, -0.02, 0.035)
        props.group(sheet, (side * 0.72, 3.66, 1.08), side * 8)
    hands = {side: extras.reach(*minister, 0, (side * 0.62, 3.72, 1.42)) for side in (-1, 1)}
    official(*minister, 0, "surrender", 5, "#3A4560", mood="scared", height=1.0, hands=hands, grip={-1: "fist", 1: "fist"}, elbows={-1: (-1, 0.2, -0.8), 1: (1, 0.2, -0.8)})
    official(-2.2, 4.7, 26, "phone", 3, "#5A2E3E", mood="scared", gear=("phone",))
    official(2.3, 4.6, -30, "hold", 7, "#4A3A34", mood="worried", gear=("tie", "folder"))
    official(3.4, 5.6, -30, "crossed", 1, "#2E4A44", mood="worried", gear=())
    stage.light("AREA", (0, 7.9, 3.2), "#FF7A50", 160, (0, 4, 1.4), 2.6, visible=False)
    stage.light("AREA", (0, 4.6, 5.0), "#FFE0B0", 420, (0, 5, 0), 3, visible=False)
    extras.fill(energy=210, y=3.6)
    stage.camera((0.0, -0.7, 1.8), (0.0, 6, 1.78), 31)
    return 0.4


def one_chair():
    """Two ambassadors, two flags and a single chair in the waiting room."""
    stage.sky([(0.0, "#0C1018"), (1.0, "#22304A")], 0.6)
    palace_room(9.4)
    door, brass = desk.wood("#4A2614", "#94603A", 0.3), solid("#D9B04A", 0.3, 0.8)
    for side in (-1, 1):
        shapes.slab(door, 1.05, 0.1, 3.3, side * 0.54, 9.3)
        for z, tall in ((0.3, 1.1), (1.7, 1.3)):
            shapes.slab(brass, 0.76, 0.02, 0.04, side * 0.54, 9.23, z)
            shapes.slab(brass, 0.76, 0.02, 0.04, side * 0.54, 9.23, z + tall)
    shapes.lathe(solid("#F6F2E4", 0.5), [(0.001, 0), (0.36, 0), (0.36, 0.04), (0.001, 0.04)], (0, 9.3, 4.15), 36, rotation=(90, 0, 0))
    shapes.lathe(brass, [(0.36, 0), (0.43, 0), (0.43, 0.08), (0.36, 0.08)], (0, 9.3, 4.15), 36, rotation=(90, 0, 0), caps=False)
    for angle, size in ((20, 0.2), (150, 0.28)):
        a = math.radians(angle)
        shapes.box(solid("#14181A", 0.5), (0.04, 0.012, size), (math.sin(a) * size / 2, 9.23, 4.15 + math.cos(a) * size / 2), (0, angle, 0))
    chair = (0.0, 4.5)
    props.group(_armchair(solid("#D8322A", 0.35, coat=0.4)), (*chair, 0), 0, 1.12)
    shapes.lathe(solid("#C9A24A", 0.9), [(0.001, 0.005), (1.5, 0.005), (1.5, 0.02), (0.001, 0.02)], (*chair, 0), 48)
    shapes.lathe(solid("#5A1E2A", 0.95), [(0.001, 0.02), (1.38, 0.02), (1.38, 0.028), (0.001, 0.028)], (*chair, 0), 48)
    for side, cloth, suit, seed in ((-1, PLUM, "#54306E", 5), (1, TEAL, "#1E5E64", 7)):
        x, y, turn = side * 1.15, 4.75, side * -52
        hand = extras.reach(x, y, turn, (side * 0.42, 4.95, 1.5))
        official(x, y, turn, "point", seed, suit, mood="angry", height=1.0, lean=6, head=(0, 0, 0), hands={-side: hand, side: (side * 0.24, -0.12, 0.98)}, grip={-side: "open", side: "fist"})
        props.flagpole(flag_cloth(cloth), side * 3.0, 6.6, 3.9, 1.5, 0 if side > 0 else 180, 4, 0.55)
        official(side * 2.35, 5.1, side * -40, "hold", 3 if side < 0 else 1, suit, mood="worried", gear=("folder",))
        official(side * 3.4, 5.6, side * -34, "crossed", 12 if side < 0 else 10, suit, mood="angry")
    stage.light("SPOT", (0, 3.4, 5.0), "#FFF0D0", 900, (0, 4.6, 0.4), 0.2, 46, 0.5, visible=False)
    stage.light("AREA", (0, 7.4, 5.0), "#FFE0B0", 420, (0, 7.4, 0), 3, visible=False)
    extras.fill(energy=230)
    stage.camera((0.0, -1.1, 1.7), (0.0, 6, 1.75), 29)
    return 0.5


def far_border():
    """Two armies at a far border, and a white car that asks to go through."""
    stage.sky([(0.45, "#1E1A20"), (0.5, "#F2A060"), (0.53, "#C8685A"), (0.6, "#6E5470"), (0.75, "#3A426E"), (1.0, "#1E2850")], 0.85, clouds=0.7, cloud_colour="#7A4A58", sun_side=14)
    props.sun("#FFB07A", 1.8, (-0.4, 0.6, -0.4))
    shapes.ground(props.earth("#6E5A3E", "#94794E", 0.3, 0.8), 500)
    shapes.slab(solid("#6A625A", 0.9, grime=0.4, bump=0.3), 5.4, 160, 0.04, 0, 74)
    props.hills(150, 20, "#5A4A58", 4)
    for x, size in ((-21, 0.9), (12, 1.0), (27, 0.8)):
        shapes.box(smoke("#2A2220", 1.6, 0.22, 13, "#FF5A20", 0.002), (8 * size, 8, 24), (x, 46, 12)).pass_index = 1
    for i in range(13):
        shapes.box(solid("#C8372C" if i % 2 else "#F4F1E6", 0.6), (0.46, 0.1, 0.16), (-2.76 + i * 0.46, 9.6, 1.15))
    armies = ((-1, PLUM, "#8A7448", "#6E5A38"), (1, TEAL, "#4E6A7E", "#3A5062"))
    for side, cloth, shirt, trousers in armies:
        shapes.slab(solid("#E8E2D0", 0.8, grime=0.3), 0.4, 0.4, 1.35, side * 3.1, 9.6)
        extras.sandbags(side * 4.9, 8.0, side * -14, 6, 5)
        props.flagpole(flag_cloth(cloth), side * 4.4, 10.8, 5.6, 2.3, 0 if side > 0 else 180, 3, 0.15)
        for i, (x, y, pose, mood) in enumerate(((4.3, 9.0, "rifle", "angry"), (5.6, 9.2, "lookout", "worried"), (3.5, 7.2, "rifle", "calm"))):
            folk.officer(side * x, y, side * (-34 if i == 2 else -14), "army", pose == "rifle", 20 + i + side, pose, mood=mood, colour=shirt, trousers=trousers)
    white = solid("#F6F4EC", 0.9)
    props.group(lambda: wheels.sedan("#F4F4EE", lights=3.0), (0.1, 7.0, 0.04), 8)
    official(-0.75, 4.1, 12, "wave", 3, "#3A4A6E", mood="worried", gear=(), height=0.98, hands={1: (0.34, -0.3, 1.5), -1: (-0.27, -0.1, 0.86)}, grip={1: "fist", -1: "loose"})
    shapes.tube(solid("#C9A25A", 0.7), [(-0.33, 3.78, 1.05), (-0.28, 3.74, 2.75)], 0.02, 8)
    shapes.banner_cloth(white, 1.15, 0.75, (-0.28, 3.74, 1.98), (0, 0, 4), 0.07, 6, 0.1)
    official(-1.75, 4.5, 26, "carry", 4, "#4A3E38", mood="worried", gear=("folder",))
    for px, py, z, turn in ((1.75, 4.6, 0, -8), (2.75, 4.8, 0, 6), (2.2, 4.75, 0.5, -3)):
        props.crate(px, py, z, (0.9, 0.62, 0.5), turn, "#7A7A4A")
    folk.officer(3.55, 4.5, -36, "army", False, 9, "hold", mood="calm", gear=("army_helmet", "army_belt", "folder"))
    extras.fill("#FFD8B8", 300)
    stage.camera((0.0, -1.4, 1.65), (0.1, 9, 2.2), 28)
    return 0.45


def other_palace():
    """At dawn a junta parks its tanks in front of the palace of another country."""
    stage.sky([(0.45, "#1A1420"), (0.5, "#F07A4E"), (0.53, "#C04E5A"), (0.6, "#6A3E6E"), (0.72, "#38346E"), (1.0, "#181C48")], 0.85, clouds=0.85, cloud_colour="#8A3E5A", cloud_scale=3.0)
    shapes.ground(wet_paving("#76707A", 0.9, 0.46), 260)
    props.map_model("statehouse", (0.0, 46, 0), 34)
    for x in (-13, 0, 13):
        stage.light("SPOT", (x, 26, 0.4), "#FFC080", 6000, (x * 0.8, 46, 8), 0.4, 85, 0.9)
    for x, y, turn, size in ((-4.5, 10.8, 24, 0.95), (4.6, 11.2, -24, 0.95), (-9.5, 23, 16, 1.0), (9.6, 24, -16, 1.0)):
        props.group(extras.tank, (x, y, 0), turn, size)
    props.flagpole(flag_cloth(AMBER), 0.0, 14, 9.0, 3.4, 0, 3, 0.12)
    folk.officer(0.0, 4.2, 4, "army", False, 5, "hold", mood="shout", hair="none", gear=("beret", "medals", "army_belt", "folder"), old=True, beard=False, hands={-1: (-0.1, -0.38, 1.18), 1: (0.12, -0.38, 1.18)})
    for x, y, turn, seed in ((-1.3, 4.9, 12, 2), (1.3, 5.0, -10, 3)):
        folk.officer(x, y, turn, "army", True, seed, mood=("angry", "calm")[seed % 2])
    microphone = solid("#1A1C20", 0.4, 0.5)
    shapes.tube(microphone, [(0.0, 3.35, 0), (0.0, 3.35, 1.3), (0.0, 3.5, 1.42)], 0.022, 8)
    shapes.lathe(microphone, [(0.16, 0), (0.15, 0.03), (0.02, 0.05)], (0.0, 3.35, 0), 18)
    for i, (x, y, turn, pose, mood) in enumerate(((3.05, 4.1, -48, "mourn", "scared"), (3.9, 4.7, -44, "surrender", "scared"), (-3.4, 4.2, 48, "mourn", "worried"), (-4.2, 4.9, 44, "crossed", "angry"))):
        folk.person(x, y, turn, pose, i + 6, mood=mood)
    for side in (-1, 1):
        stage.light("SPOT", (side * 1.5, 2.0, 6.0), "#FFD0A0", 2600, (side * 4.4, 9.5, 1.4), 0.5, 50, 0.7)
    stage.light("AREA", (-5, -2, 5), "#FFB890", 420, (0, 5, 1.4), 3, visible=False)
    extras.fill("#FFD0B0", 260)
    stage.camera((0.0, -1.7, 1.6), (0.0, 9, 2.85), 27)
    return 0.5


def _board_row(z, stripes, wide, loss, tone, power):
    alert = power > 2
    shapes.slab(glow(tone, 1.1 if alert else 0.55), 8.2, 0.02, 0.56, 0, 8.34, z)
    for i, colour in enumerate(stripes):
        shapes.slab(glow(colour, 1.1), 0.78, 0.02, 0.14, -3.5, 8.32, z + 0.35 - i * 0.14)
    extras.lines(glow("#F4F1E8", power), -2.8, 8.32, z + 0.28, (wide,), 0.2, 0.13)
    extras.digits(loss, 1.55, 8.31, z + 0.1, 0.36, glow("#F4F1E8" if alert else "#FF8A5A", power))
    extras.arrow(glow("#F4F1E8" if alert else "#FF5A3A", power), (3.35, z + 0.5), (3.7, z + 0.08), 8.31, 0.09)


def default_board():
    """On the banks' screens another country is in red, and Argentina is one line below."""
    stage.sky([(0.0, "#04070C"), (1.0, "#0C1626")], 0.4)
    extras.room(14, 8.6, 5.4, "#26303E", "#2A3038", "#141A22")
    shapes.slab(solid("#0A0E14", 0.4), 8.8, 0.14, 3.75, 0, 8.45, 1.35, bevel=0.04)
    calm = "#16283E"
    rows = ((TEAL, 1.7, "-98", "#D8221C", 3.2), (ARGENTINA, 2.0, "-31", "#C8781E", 2.4), (PLUM, 1.4, "-12", calm, 1.2), (("#8A5A2E", "#F2CE3C", "#4A8A8A"), 1.9, "-9", calm, 1.2), (("#2A3A6E", "#D9A02E", "#B85A8A"), 1.2, "-7", calm, 1.2))
    for i, row in enumerate(rows):
        _board_row(4.35 - i * 0.68, *row)
    for side in (-1, 1):
        shapes.box(glow("#FFD23A", 3), (8.3, 0.015, 0.035), (0, 8.3, 3.95 + side * 0.31))
        shapes.box(glow("#FFD23A", 3), (0.035, 0.015, 0.62), (side * 4.13, 8.3, 3.95))
    counter, dark = solid("#46525E", 0.5, 0.2, grime=0.15), solid("#0E1216", 0.4)
    for side in (-1, 1):
        for y in (5.0, 6.8):
            shapes.slab(counter, 2.5, 0.8, 0.8, side * 3.6, y, bevel=0.03)
            for k in range(2):
                x = side * 3.6 - 0.6 + k * 1.2
                shapes.box(dark, (0.95, 0.06, 0.62), (x, y + 0.1, 1.2), bevel=0.02)
                shapes.box(glow("#16324A", 1.2), (0.86, 0.01, 0.53), (x, y + 0.06, 1.2))
                fall = [(x - 0.38, y + 0.05, 1.4), (x - 0.15, y + 0.05, 1.3), (x + 0.02, y + 0.05, 1.33), (x + 0.36, y + 0.05, 1.0)]
                shapes.tube(glow("#FF5A3A", 4), fall, 0.018, 6).pass_index = 1
    people = ((-1.55, 4.3, 18, "surrender", 5, "scared", {"hands": {-1: (-0.13, -0.08, 1.84), 1: (0.14, -0.08, 1.84)}}), (-0.35, 4.9, 6, "phone", 1, "scared", {"gear": ("phone",)}), (0.95, 4.2, -14, "phone", 9, "worried", {"gear": ("phone",)}), (2.0, 4.8, 196, "point", 4, "angry", {}))
    for x, y, turn, pose, seed, mood, more in people:
        shirt = {"top": "shirt", "colour": ("#E8ECF0", "#9CC0E0", "#F0D8C0")[seed % 3], "lining": "#3E5A8A", "trousers": "#262B3C", "beard": False}
        folk.person(x, y, turn, pose, seed, mood=mood, **shirt, **more)
    rng = random.Random(4)
    for _ in range(16):
        shapes.box(solid("#F4F0E4", 0.85), (0.22, 0.3, 0.006), (rng.uniform(-2.6, 2.6), rng.uniform(2.9, 5.6), 0.012), (0, 0, rng.uniform(0, 180)))
    stage.light("AREA", (0, 7.9, 3.4), "#FF6A50", 260, (0, 4, 1.2), 3.4, visible=False)
    stage.light("AREA", (0, 4.6, 5.2), "#A8C8FF", 260, (0, 4.6, 0), 4, visible=False)
    extras.fill("#FFDCC0", 200)
    stage.camera((0.0, -1.0, 1.75), (0.0, 6, 2.0), 29)
    return 0.6


def three_flights():
    """The health minister waits on her feet for the order; three flights are on the board."""
    stage.sky([(0.45, "#1A2430"), (0.5, "#F0C08A"), (0.54, "#C89AA0"), (0.62, "#7E8CB8"), (0.8, "#3E5E9A"), (1.0, "#24407A")], 0.8)
    shapes.ground(solid("#6E7276", 0.8, grime=0.3), 400, -0.12)
    extras.room(15, 9.4, 5.2, "#E4D8BC", solid("#C2B8A4", 0.2, grime=0.12), "#E8DEC8", (0, 12.4, 2.5, 0.7))
    steel = solid("#5E6A70", 0.4, 0.6)
    for i in range(7):
        shapes.slab(steel, 0.09, 0.12, 2.5, -6.2 + i * 2.066, 9.5, 0.7)
    props.group(lambda: extras.jet(stripe="#C8452E", lit=2.6), (3.4, 21, -0.1), -14, 1.35)
    props.group(lambda: extras.jet(stripe="#2E8A8A", lit=2.6), (-14, 36, -0.1), 12, 1.3)
    stage.light("AREA", (-3, 11, 7), "#FFE0C0", 2600, (0, 24, 2), 6, visible=False)
    shapes.slab(solid("#12181E", 0.4), 6.2, 0.16, 1.5, 0, 8.9, 3.4, bevel=0.04)
    for i, (hour, wide) in enumerate((("0615", 1.7), ("0740", 1.3), ("0905", 1.9))):
        z = 4.45 - i * 0.45
        extras.digits(hour, -2.8, 8.79, z, 0.28, glow("#FFC23A", 3))
        extras.lines(glow("#E8F0F4", 1.6), -1.5, 8.79, z + 0.14, (wide,), 0.1, 0.12)
        shapes.lathe(glow("#FF3A2A", 5), [(0.001, 0), (0.12, 0), (0.12, 0.02), (0.001, 0.02)], (2.5, 8.8, z + 0.14), 16, rotation=(90, 0, 0)).pass_index = 1
    coat = dict(top="coat", colour="#F6F7F4", lining="#3E8C8A", beard=False, old=False, glasses=False)
    folk.person(0.0, 3.7, 0, "carry", 3, mood="angry", top="jacket", colour="#A83A4E", lining="#F4F1E8", trousers="#3A2A3A", beard=False, hair="bun", hair_colour="#4A2418", gear=("folder", "medical_mask"))
    folk.person(-1.35, 4.5, 34, "halt", 2, mood="calm", **coat, gear=("medical_mask", "gloves", "stethoscope"))
    folk.person(1.35, 4.6, -20, "hold", 6, mood="worried", **coat, gear=("medical_mask", "gloves"))
    for x in (-3.9, -2.2):
        shapes.lathe(steel, [(0.18, 0), (0.17, 0.03), (0.03, 0.06), (0.03, 1.0), (0.05, 1.02)], (x, 4.2, 0), 16)
    shapes.box(solid("#F2C230", 0.5), (1.7, 0.02, 0.08), (-3.05, 4.2, 0.92))
    for i, (x, y, turn, pose, seed) in enumerate(((-3.0, 5.0, 26, "rest", 9), (-3.9, 5.6, 30, "crossed", 7), (-2.6, 6.2, 22, "phone", 12), (-4.5, 6.6, 30, "stand", 4))):
        folk.person(x, y, turn, pose, seed, mood="worried", gear=("medical_mask", *(("phone",) if pose == "phone" else ())))
        extras.suitcase(x + 0.5, y - 0.25, 20, ("#2E6EA8", "#C8452E", "#4E8A5E", "#E0A02E")[i], (0.42, 0.24, 0.62))
    folk.officer(2.7, 5.2, -30, "police", True, 5, "crossed", mood="worried", gear=("police_cap", "police_kit", "medical_mask"))
    official(3.6, 4.5, -36, "phone", 8, mood="scared", gear=("phone", "tie"))
    stage.light("AREA", (0, 5, 5.0), "#F0F8FF", 420, (0, 5, 0), 4, visible=False)
    extras.fill("#FFE8D4", 220)
    stage.camera((0.0, -1.2, 1.65), (0.0, 7, 1.95), 28)
    return 0.15


SCENES = {
    "oil_sheets": oil_sheets, "one_chair": one_chair, "far_border": far_border, "other_palace": other_palace,
    "default_board": default_board, "three_flights": three_flights,
}
