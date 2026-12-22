"""The monuments of Buenos Aires, with the plazas and avenues they stand on."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

LAWN = 0.0014


def lane_marks(xs, reach, z, dash=0.006):
    with detail():
        count = int(reach / dash)
        for x in xs:
            for i in range(count):
                y = -reach / 2 + (i + 0.25) * dash
                slab(WHITE, [(x - 0.0003, y, z), (x + 0.0003, y, z), (x + 0.0003, y + dash * 0.5, z), (x - 0.0003, y + dash * 0.5, z)])


def lawn(outline, z=LAWN, colour=GRASS):
    prism(colour, outline, 0.0008, (0, 0, z - 0.0004), jitter=0.05)


def obelisk():
    """The Obelisco: a shaft ten times taller than wide on its oval plaza, astride the lanes of 9 de Julio avenue."""
    size = 0.104
    block(ASPHALT, size, size, 0.002, z=-0.0015, jitter=0.01)
    for x in (-0.047, 0.047):
        block(PAVING, 0.01, size, 0.0016, x, 0, -0.0005)
    lane_marks((-0.036, -0.03, -0.024, 0.024, 0.03, 0.036), size, 0.0007)
    for side in (-1, 1):
        for x, width in ((-0.0135, 0.004), (0.0135, 0.004)):
            block(GRASS, width, 0.02, 0.0014, x, side * 0.041, 0)
    oval = [(math.cos(i * math.tau / 28) * 0.022, math.sin(i * math.tau / 28) * 0.031) for i in range(28)]
    prism(PAVING, oval, 0.0018, (0, 0, 0))
    lawn([(x * 0.86, y * 0.88) for x, y in oval], 0.002)
    block(PAVING, 0.024, 0.024, 0.0026)
    block(STONE, 0.0215, 0.0215, 0.0014, z=0.0026)
    for i in range(3):
        block(CREAM, 0.0205 - i * 0.0012, 0.0205 - i * 0.0012, 0.0014, z=0.004 + i * 0.0014)
    foot, neck, shaft, tip = 0.0086, 0.0052, 0.164, 0.176
    rings = [[(sx * half, sy * half, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
             for half, z in ((foot, 0.0082), (neck, shaft), (0.0004, tip))]
    loft(WHITE, rings[:2], jitter=0.01, caps=(False, False))
    loft(WHITE, rings[1:], jitter=0.01, caps=(False, False))
    for turn in (FRONT, RIGHT, BACK, LEFT):
        with at(turn=turn):
            pane(DOOR, 0.0044, 0.0092, (0, -foot - 0.0002, 0.0132), sheen=0)
            pane(STEEL_DARK, 0.0018, 0.0026, (0, -0.0057, 0.153))
            with detail():
                box(WHITE, (0.0056, 0.0006, 0.0008), (0, -foot, 0.0186))
                for row in range(9):
                    half = foot + (neck - foot) * (row + 1) / 10
                    box(STUCCO, (half * 2, 0.0002, 0.0003), (0, -half - 0.0001, 0.0082 + (shaft - 0.0082) * (row + 1) / 10))
    for x, y in ((-0.047, -0.03), (-0.047, 0.0), (-0.047, 0.03), (0.047, -0.03), (0.047, 0.0), (0.047, 0.03)):
        tree(x, y, 0.017, 0.001, JACARANDA if y == 0 else None)
    for y in (-0.0245, 0.0245):
        with detail():
            box(LEAF_DARK, (0.003, 0.0016, 0.0022), (-0.0032, y, 0.0034))
            box(LEAF_DARK, (0.003, 0.0016, 0.0022), (0.0032, y, 0.0034))
    bus(-0.033, -0.022, 0.0005, 0, RED, 0.017)
    bus(0.033, 0.03, 0.0005, BACK, BLUE, 0.017)
    with detail():
        car(-0.027, 0.016, 0.0005, 0)
        car(-0.0395, 0.034, 0.0005, 0, YELLOW)
        car(0.0265, -0.012, 0.0005, BACK, BLACK)
        car(0.0395, -0.036, 0.0005, BACK)
        flagpole(0.0165, 0, 0.03, 0.002)


def palace_wall(colour, trim, width, depth, floors, storey, x=0, y=0, z=0, bays=(6, 6), arched=(1,)):
    """A classical block: a floor of arches, tall windows between string courses, a cornice."""
    height = floors * storey
    with at(x, y, z):
        block(colour, width, depth, height)
        for floor in range(floors):
            foot = floor * storey
            for turn, wall, off, count in ((FRONT, width, depth / 2, bays[0]), (RIGHT, depth, width / 2, bays[1]),
                                           (LEFT, depth, width / 2, bays[1])):
                with at(turn=turn):
                    if floor in arched:
                        arches(GLASS, count, wall * 0.94, storey * 0.72, 0, -off, foot + storey * 0.12, fill=0.5)
                    else:
                        windows(wall * 0.94, storey, 0, -off, foot, FRONT, count, 1, (0.4, 0.56), sill=trim)
            with detail():
                windows(width * 0.94, storey, 0, depth / 2, foot, BACK, bays[0], 1, (0.4, 0.56))
            box(trim, (width + 0.0012, depth + 0.0012, 0.0008), (0, 0, foot + storey))
        box(trim, (width + 0.0026, depth + 0.0026, 0.0012), (0, 0, height + 0.0004))
        deck(ROOFING, width - 0.002, depth - 0.002, height + 0.0012)
        for side in (-1, 1):
            balustrade(trim, (-width / 2, side * depth / 2, height + 0.001), (width / 2, side * depth / 2, height + 0.001), count=bays[0] * 2)
            balustrade(trim, (side * width / 2, -depth / 2, height + 0.001), (side * width / 2, depth / 2, height + 0.001), count=bays[1] * 2)


def casa_rosada():
    """The Casa Rosada from Plaza de Mayo: two unequal wings joined by the great central arch, over palms and lawns."""
    block(PAVING, 0.196, 0.13, 0.002, 0, -0.013, -0.0005)
    storey = 0.0115
    with at(0, 0.02, 0.0015):
        palace_wall(PINK, PINK_LIGHT, 0.062, 0.056, 3, storey, -0.049, 0, bays=(7, 6))
        palace_wall(PINK, PINK_LIGHT, 0.056, 0.056, 3, storey, 0.05, 0, bays=(6, 6))
        for x, width in ((-0.049, 0.024), (0.05, 0.022)):
            with at(x, -0.0285):
                block(PINK, width, 0.006, storey * 3 + 0.003)
                for floor in range(3):
                    arches(GLASS, 3, width * 0.92, storey * 0.72, 0, -0.003, storey * floor + 0.0014, fill=0.56)
                    box(PINK_LIGHT, (width + 0.001, 0.0068, 0.0008), (0, 0, storey * (floor + 1)))
                pediment(PINK_LIGHT, width + 0.002, 0.008, 0.006, 0.0005, storey * 3 + 0.003)
                with detail():
                    for i in range(4):
                        for floor in (1, 2):
                            cylinder(PINK_LIGHT, 0.0006, storey * 0.86, (width * 0.92 * (i / 3 - 0.5), -0.0034, storey * (floor + 0.5)), 6)
        block(PINK, 0.036, 0.05, storey * 3 + 0.004, 0.0015, 0.002)
        with at(0.0015, -0.0245):
            block(PINK_LIGHT, 0.034, 0.004, storey * 3 + 0.006)
            arch(PINK_DARK, 0.018, 0.029, (0, -0.0021, 0.0), sides=10)
            arch(GLASS, 0.0136, 0.0245, (0, -0.0026, 0.0), sides=10)
            pane(DOOR, 0.0062, 0.01, (0, -0.0033, 0.005), sheen=0)
            for side in (-1, 1):
                arches(GLASS, 1, 0.006, 0.0085, side * 0.0128, -0.002, 0.0135, fill=0.7)
                arches(GLASS, 1, 0.006, 0.0085, side * 0.0128, -0.002, 0.025, fill=0.7)
                for px in (0.0095, 0.016):
                    cylinder(PINK_LIGHT, 0.0009, 0.033, (side * px, -0.0024, 0.0165), 6)
            pediment(PINK_LIGHT, 0.036, 0.007, 0.0075, 0, storey * 3 + 0.006)
            with detail():
                ball(CREAM, 0.0016, (0, -0.0036, storey * 3 + 0.0085))
        for x in (-0.074, 0.074):
            with at(x, 0.02):
                hip_roof(SLATE, 0.012, 0.014, 0.006, storey * 3 + 0.001)
        for x in (-0.064, 0.032):
            box(PINK_LIGHT, (0.013, 0.004, 0.0008), (x + 0.007, -0.0325, storey + 0.0002))
        flagpole(0.0015, 0.004, 0.034, storey * 3 + 0.004)
    with at(0, -0.045, 0.0015):
        for side in (-1, 1):
            lawn([(side * 0.02, -0.024), (side * 0.09, -0.024), (side * 0.09, 0.012), (side * 0.03, 0.012)][:: side])
            for i, x in enumerate((0.036, 0.054, 0.072, 0.086)):
                palm(side * x, -0.004 - (i % 2) * 0.012, 0.026, 0.001)
            with detail():
                torus(STONE, 0.0056, 0.0008, (side * 0.045, -0.013, 0.0022))
                cylinder(WATER, 0.0052, 0.0006, (side * 0.045, -0.013, 0.002), 14)
        cylinder(STONE, 0.0075, 0.002, (0, -0.01, 0.001), 16)
        loft(WHITE, [[(sx * h, -0.01 + sy * h, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                     for h, z in ((0.0036, 0.002), (0.0032, 0.0075), (0.0021, 0.008), (0.0012, 0.0205))])
        rod(WHITE, (0, -0.01, 0.0205), (0, -0.01, 0.0245), 0.0007, 5, 0.0004)


def congreso():
    """The Congreso: a temple front on a ramped stair, colonnaded wings and the slender copper dome over its tall drum."""
    block(PAVING, 0.196, 0.13, 0.002, 0, -0.013, -0.0005)
    with at(0, 0.02, 0.0015):
        block(STONE, 0.166, 0.076, 0.006)
        for side in (-1, 1):
            palace_wall(CREAM, WHITE, 0.055, 0.066, 2, 0.0135, side * 0.0515, 0, 0.006, bays=(6, 7), arched=(0,))
            columns(WHITE, 7, 0.05, 0.0125, side * 0.0515, -0.0345, 0.0195, 0.0009, 6)
            with at(side * 0.074, -0.029, 0.034):
                block(CREAM, 0.0125, 0.013, 0.006)
                quadriga(0.006, 0.55)
        block(CREAM, 0.05, 0.07, 0.034, 0, 0.0, 0.006)
        block(CREAM, 0.044, 0.014, 0.0055, 0, -0.041, 0.0005)
        columns(WHITE, 6, 0.038, 0.0265, 0, -0.0445, 0.006, 0.0017, 10)
        windows(0.038, 0.024, 0, -0.035, 0.007, FRONT, 5, 2, (0.42, 0.62), colour=STEEL_DARK)
        block(WHITE, 0.044, 0.014, 0.0042, 0, -0.0405, 0.0325)
        pediment(WHITE, 0.045, 0.014, 0.0088, -0.0405, 0.0367)
        with detail():
            for x, h in ((-0.009, 0.0024), (-0.004, 0.0042), (0.0005, 0.005), (0.005, 0.0038), (0.0095, 0.0022)):
                box(CREAM, (0.0018, 0.0008, h), (x, -0.0478, 0.0375 + h / 2))
        steps(STONE, 0.04, 0.018, 5, -0.0475, rise=0.0011)
        for side in (-1, 1):
            side_profile(STONE, [(-0.066, 0), (-0.04, 0), (-0.04, 0.006)], 0.01, side * 0.027)
        block(CREAM, 0.03, 0.026, 0.0075, 0, -0.014, 0.04)
        with at(0, -0.019, 0.0475):
            quadriga(0, 0.95)
        with at(0, 0.008, 0.04):
            block(CREAM, 0.046, 0.044, 0.006, 0, 0.002)
            lathe(CREAM, [(0.0195, 0.006), (0.0195, 0.0095), (0.0158, 0.0095), (0.0158, 0.0315)], sides=20, smooth=30)
            for i in range(16):
                angle = i * math.tau / 16
                px, py = math.cos(angle) * 0.0178, math.sin(angle) * 0.0178
                cylinder(WHITE, 0.0011, 0.018, (px, py, 0.0185), 6)
                with at(math.cos(angle + 0.196) * 0.0157, math.sin(angle + 0.196) * 0.0157, 0.012, angle + 0.196 + RIGHT):
                    arch(GLASS, 0.0034, 0.0125, (0, -0.0002, 0))
            lathe(WHITE, [(0.0196, 0.0275), (0.0196, 0.0295), (0.0165, 0.0315), (0.0165, 0.036)], sides=20, smooth=30)
            profile = [(0.0162, 0), (0.0158, 0.008), (0.0142, 0.016), (0.0112, 0.0232), (0.007, 0.0285), (0.0042, 0.0302)]
            lathe(COPPER, [(r, 0.036 + z) for r, z in profile], sides=20, smooth=70)
            with detail():
                for i in range(12):
                    angle = i * math.tau / 12
                    for (r0, z0), (r1, z1) in zip(profile, profile[1:]):
                        rod(COPPER_DARK, (math.cos(angle) * r0, math.sin(angle) * r0, 0.036 + z0),
                            (math.cos(angle) * r1, math.sin(angle) * r1, 0.036 + z1), 0.0004, 4)
            lathe(WHITE, [(0.0044, 0.066), (0.0046, 0.0675), (0.0032, 0.0678), (0.0032, 0.0745), (0.0042, 0.0752)], sides=10, smooth=30)
            lathe(COPPER, [(0.004, 0.0752), (0.003, 0.0785), (0.0007, 0.081), (0.0004, 0.0875)], sides=10)
    with at(0, -0.052, 0.0015):
        for side in (-1, 1):
            lawn([(side * 0.03, -0.018), (side * 0.092, -0.018), (side * 0.092, 0.018), (side * 0.03, 0.018)][:: side])
            for i, x in enumerate((0.04, 0.056, 0.072, 0.086)):
                tree(side * x, 0.008 - (i % 2) * 0.016, 0.018, 0.001, JACARANDA if i == 1 else None)
        block(STONE, 0.036, 0.016, 0.0016, 0, -0.006)
        deck(WATER, 0.033, 0.013, 0.0019, 0, -0.006)
        block(CREAM, 0.012, 0.007, 0.006, 0, -0.004, 0.001)
        with detail():
            for x in (-0.0036, 0, 0.0036):
                rod(BRONZE, (x, -0.004, 0.007), (x, -0.004, 0.011 + (x == 0) * 0.002), 0.0009, 5, 0.0004)


def quadriga(z, scale=1.0):
    """Four bronze horses drawing a winged figure; a silhouette at this size."""
    with at(0, 0, z, 0, scale):
        for i in range(4):
            x = -0.0054 + i * 0.0036
            box(BRONZE, (0.0022, 0.0068, 0.0028), (x, -0.003, 0.0042), round_=0.0006)
            rod(BRONZE, (x, -0.0056, 0.005), (x, -0.0084, 0.0084), 0.0009, 5, 0.0007)
            with detail():
                rod(BRONZE, (x - 0.0006, -0.0056, 0.0032), (x - 0.0006, -0.0085, 0.0022), 0.0004, 4)
                rod(BRONZE, (x + 0.0006, 0.0, 0.0032), (x + 0.0006, 0.0004, 0), 0.0004, 4)
        box(BRONZE, (0.006, 0.005, 0.004), (0, 0.005, 0.0024), round_=0.0008)
        rod(BRONZE, (0, 0.005, 0.004), (0, 0.005, 0.0125), 0.0014, 6, 0.0009)
        ball(BRONZE, 0.0013, (0, 0.005, 0.0138))
        for side in (-1, 1):
            slab(BRONZE, [(0, 0.0056, 0.0085), (side * 0.006, 0.0066, 0.0145), (side * 0.0015, 0.006, 0.012)][:: side])


MODELS = (obelisk, casa_rosada, congreso)
