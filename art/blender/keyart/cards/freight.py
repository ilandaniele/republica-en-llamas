"""Ships that queue: for the wheat of Rosario, and behind the one that blocks a canal."""

import random

from .. import shapes, stage
from ..shading import solid
from . import extras, folk, props
from .stories import _digger
from .vivid import choppy_water


def bread_and_ships():
    """The ships queue for the wheat of Rosario while a family looks at the bread it could buy."""
    stage.sky(props.GOLDEN, 0.8, clouds=0.6, cloud_colour="#FFDDB8", sun_side=-24)
    props.sun("#FFD29A", 3.4, (-0.6, 0.7, -0.5))
    choppy_water(260.0, 460, ("#6E5030", "#8A6840", "#A8845A", "#C09C6E", "#E0C69A", "#F0DEBC"))
    shapes.slab(solid("#9A9284", 0.85, grime=0.35, bump=0.3), 80, 14, 2.0, 0, 1.6, -1.6)
    shapes.slab(solid("#E0A92E", 0.6), 80, 0.3, 0.03, 0, 8.1, 0.4)
    for i in range(12):
        shapes.lathe(solid("#2A2E34", 0.5, 0.5), [(0.2, 0), (0.14, 0.08), (0.13, 0.36), (0.22, 0.44), (0.2, 0.52), (0.001, 0.54)], (-16.5 + i * 3, 8.1, 0.4), 16)

    def loading_ship():
        extras.hull("#8A3A2E", 30, 3.2, 4.4, waterline="#33383E")
        white = solid("#F0EADC", 0.7, grime=0.2)
        for level in range(3):
            shapes.slab(white, 3.4 - level * 0.4, 4.6 - level * 0.6, 1.7, 11.4, 0, 4.4 + level * 1.7)
            shapes.slab(solid("#1E2A34", 0.3), 2.9 - level * 0.4, 4.7 - level * 0.6, 0.6, 11.4, 0, 5.1 + level * 1.7)
        shapes.lathe(solid("#E0A02E", 0.6), [(0.7, 0), (0.6, 2.4)], (12.4, 0, 9.4), 18)
        for i in range(4):
            x = -9 + i * 4.7
            shapes.slab(solid("#6E2E26", 0.7, grime=0.3), 3.6, 4.4, 0.9, x, 0, 4.4)
            shapes.lathe(solid("#E8B444", 0.95, bump=0.6, scale=6), [(1.7, 0), (0.9, 0.7), (0.001, 1.1)], (x, 0, 5.2), 26, 60)

    props.group(loading_ship, (-12.4, 24, -0.3), 184)
    tower, grain = solid("#D8DCD8", 0.5, 0.3, grime=0.2), solid("#F0BC3E", 0.9, bump=0.8, scale=5)
    spout = (-3.4, 23.4)
    shapes.tube(tower, [(-12, 17.5, 11.0), (*spout, 10.4)], 0.5, 12)
    shapes.tube(solid("#C8452E", 0.5, 0.3), [(-12, 17.5, 11.8), (*spout, 11.1)], 0.1, 8)
    shapes.lathe(grain, [(0.8, 0), (0.42, 1.8), (0.32, 5.2)], (*spout, 5.2), 18, 60).pass_index = 1
    for k in range(9):
        shapes.lathe(solid("#D4D6D0", 0.45, 0.5, grime=0.25), [(2.45, 0), (2.5, 0.06), (2.5, 1.2), (2.45, 1.26)], (-12, 17, -0.6 + k * 1.26), 36, caps=False)
    shapes.lathe(solid("#A8AEB0", 0.4, 0.6), [(2.6, 0), (0.4, 1.3), (0.001, 1.5)], (-12, 17, 10.8), 36)
    for i, tone in enumerate(("#2E4A6E", "#3E6A4E", "#6A3E5A", "#2E6A72", "#7A4A2E")):
        def waiting():
            extras.hull(tone, 26, 3, 4)
            shapes.slab(solid("#F0EADC", 0.7), 3, 4.4, 4.6, 9.4, 0, 4)
            shapes.lathe(solid("#D8452E", 0.6), [(0.7, 0), (0.6, 2.2)], (10.4, 0, 8.4), 14)
        props.group(waiting, (20 - i * 0.6, 40 + i * 21, -0.4), 72)
    ground = 0.4
    folk.person(-0.35, 3.3, 12, "carry", 1, ground, mood="worried", colour="#3E7AA8", height=1.0, hands={-1: (-0.16, -0.4, 1.1), 1: (0.16, -0.4, 1.1)}, head=(0, 20, 0))
    extras.loaf(-0.36, 2.9, ground + 1.12, 12, 0.95)
    folk.put(-1.05, 3.1, 40, folk.child(2, colour="#F2C230", mood="worried"), "hold", ground, head=(10, -18, 0))
    folk.person(0.75, 3.5, -30, "crossed", 7, ground, mood="worried", colour="#B8443A", gear=("flat_cap",))
    folk.officer(2.6, 5.2, 160, "worker", False, 5, "point", z=ground, mood="calm")
    folk.officer(3.6, 5.0, -24, "worker", False, 6, "hold", z=ground, mood="glad", gear=("hard_hat", "hi_vis", "folder"))
    for i in range(12):
        shapes.box(solid("#E0D2A8", 0.95, bump=0.3), (0.72, 0.46, 0.28), (-4.6 + (i % 4) * 0.72 + 0.2 * (i // 4), 5.6, ground + 0.14 + (i // 4) * 0.26), (0, 0, (i * 31 % 13) - 6), 0.1)
    extras.fill("#FFE0B8", 260, 3.4)
    stage.camera((0.0, -1.7, 2.05), (0.6, 9, 2.75), 28)
    return 0.2


def _tug():
    extras.hull("#C8452E", 5, 0.95, 0.9, waterline="#22262C")
    shapes.slab(solid("#F4F0E4", 0.6), 1.6, 1.2, 1.3, 0.3, 0, 0.9, bevel=0.05)
    shapes.slab(solid("#1E2A34", 0.3), 1.65, 1.1, 0.4, 0.3, 0, 1.5)
    shapes.lathe(solid("#E0A02E", 0.6), [(0.26, 0), (0.24, 0.9)], (1.0, 0, 2.1), 12)


def blocked_canal():
    """A ship across the canal, and hundreds of them behind."""
    stage.sky(props.DAY, 0.8, clouds=0.5, cloud_colour="#FFF4E0", sun_side=30)
    props.sun("#FFE2B0", 4.4, (0.7, 0.7, -0.75))
    sand = props.earth("#C8A05E", "#E4C484", 0.06, 0.7)
    for side in (-1, 1):
        verts = [(side * 9, -60, -1.5), (side * 9, 500, -1.5), (side * 12.5, 500, 0.6), (side * 12.5, -60, 0.6), (side * 400, 500, 0.6), (side * 400, -60, 0.6)]
        shapes.place(shapes.mesh_from(verts, [(0, 1, 2, 3), (3, 2, 4, 5)]), sand)
        shapes.slab(solid("#8E8474", 0.9, grime=0.3), 2.6, 560, 0.06, side * 18, 220, 0.6)
        rng = random.Random(5 + side)
        for _ in range(26):
            x, y = side * rng.uniform(24, 90), rng.uniform(0, 160)
            shapes.slab(solid(rng.choice(("#E8D8B4", "#D8BE8E", "#C8A878")), 0.9, grime=0.2), rng.uniform(3, 6), rng.uniform(3, 6), rng.uniform(1.6, 4), x, y, 0.6)
    shapes.slab(solid("#1E8294", 0.12, bump=0.35, scale=0.5), 24, 560, 0.1, 0, 220, -0.55)
    props.group(lambda: extras.container_ship(44, 3.4, 3.2, "#2E6A4E", 3), (0.2, 16, -0.5), 33)
    for i in range(9):
        tone = ("#2E4A6E", "#A83A2E", "#4A3E5E", "#2E5A5E")[i % 4]
        props.group(lambda: extras.container_ship(30, 2.3, 2.4, tone, 10 + i, 2), (-3.6 if i % 2 else 3.6, 56 + i * 21, -0.5), 90)
    for x, y, turn in ((-5.6, 0.6, 200), (3.6, 27.5, 30), (6.4, 9.5, 160)):
        props.group(_tug, (x, y, -0.5), turn)
    rust = solid("#D89A2E", 0.8, grime=0.4)
    for x, y, turn in ((-17.0, 7.5, 200), (-15.4, 1.8, 170), (17.4, 29.0, 20)):
        props.group(lambda: _digger(rust), (x, y, 0.6), turn, 1.2)
    stage.camera((-3.0, -27.0, 21.0), (0.6, 22, 0.0), 33)
    return 0.0


SCENES = {"bread_and_ships": bread_and_ships, "blocked_canal": blocked_canal}
