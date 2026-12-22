"""The open country: homesteads of each region, farms, energy and water works."""
import math

from .city import cabin_house, cardon, chalet_house, timber_house
from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403


def ground(colour, width, depth, corner=0.16):
    """A patch of worked land with cut corners, so it does not read as a tile."""
    w, d, c = width / 2, depth / 2, min(width, depth) * corner
    prism(colour, [(-w + c, -d), (w - c, -d), (w, -d + c), (w, d - c), (w - c, d), (-w + c, d), (-w, d - c), (-w, -d + c)],
          0.0025, (0, 0, -0.001))


def fence(points, height=0.006, gap=0.008):
    """Posts and two wires along a path."""
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        length = math.hypot(x1 - x0, y1 - y0)
        count = max(1, round(length / gap))
        for i in range(count):
            t = i / count
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            rod(LOG_DARK, (x, y, 0), (x, y, height), 0.0005, 4)
        with detail():
            for z in (height * 0.5, height * 0.85):
                rod(TIMBER, (x0, y0, z), (x1, y1, z), 0.00025, 3)


def animal(x, y, colour, turn=0.0, size=0.0065, neck=0.3):
    """Cow, horse or llama: a barrel body on four legs."""
    with at(x, y, 0.0015, turn, size):
        box(colour, (0.36, 0.9, 0.4), (0, 0, 0.62))
        rod(colour, (0, -0.4, 0.68), (0, -0.62, 0.7 + neck), 0.13, 5, 0.1)
        box(colour, (0.18, 0.34, 0.2), (0, -0.72, 0.72 + neck))
        with detail():
            for px in (-0.12, 0.12):
                for py in (-0.34, 0.34):
                    rod(colour, (px, py, 0), (px, py, 0.5), 0.05, 4)


def tractor(x, y, turn=0.0, colour=RED, z=0.0015):
    with at(x, y, z, turn, 0.012):
        side_profile(colour, [(-0.5, 0.25), (0.1, 0.25), (0.1, 0.55), (-0.5, 0.5)], 0.26)
        side_profile(GLASS, [(0.05, 0.5), (0.45, 0.5), (0.4, 0.92), (0.1, 0.92)], 0.32)
        box(colour, (0.4, 0.42, 0.05), (0, 0.25, 0.94))
        for px in (-0.25, 0.25):
            cylinder(TIRE, 0.27, 0.14, (px, 0.28, 0.27), 12, (0, math.pi / 2, 0))
            cylinder(TIRE, 0.15, 0.1, (px * 0.8, -0.36, 0.15), 10, (0, math.pi / 2, 0))
            with detail():
                cylinder(YELLOW, 0.13, 0.16, (px, 0.28, 0.27), 10, (0, math.pi / 2, 0))


def estancia():
    """Casco de estancia: a long white house with a tiled gallery, a barn, a wind of eucalyptus, cattle and a tractor."""
    ground(GRASS, 0.15, 0.12)
    with at(-0.012, 0.014, 0.0015):
        width, depth, height = 0.066, 0.021, 0.0125
        block(WHITE, width, depth, height)
        gable_roof(TILE, width, depth, 0.0095, height, WHITE)
        windows(width, height, 0, -depth / 2, 0, FRONT, 7, 1, (0.36, 0.52), sill=CREAM)
        for x in (-0.014, 0.014):
            pane(DOOR, 0.0042, 0.0088, (x, -depth / 2 - PROUD * 2, 0.0045), sheen=0)
        windows(depth, height, width / 2, 0, 0, RIGHT, 2, 1, (0.3, 0.5))
        slab(TILE, [(-width / 2, -0.0185, 0.0096), (width / 2, -0.0185, 0.0096), (width / 2, -0.0105, 0.0128), (-width / 2, -0.0105, 0.0128)])
        block(PAVING, width, 0.0085, 0.0012, 0, -0.0145)
        for i in range(8):
            rod(WHITE, (width * (i / 7 - 0.5) * 0.97, -0.0178, 0), (width * (i / 7 - 0.5) * 0.97, -0.0178, 0.0097), 0.0006, 5)
        block(WHITE, 0.0036, 0.0036, 0.013, 0.02, 0.004, height)
        with at(-0.041, 0.006, 0, RIGHT):
            block(WHITE, 0.03, 0.016, 0.0105)
            gable_roof(TILE, 0.03, 0.016, 0.0075, 0.0105, WHITE)
    with at(0.05, 0.026, 0.0015, 0.12):
        block(SHEET_RED, 0.022, 0.028, 0.0125)
        with at(turn=RIGHT):
            gable_roof(ZINC, 0.028, 0.022, 0.0065, 0.0125, SHEET_RED)
        pane(STEEL_DARK, 0.012, 0.01, (0, -0.0142, 0.005), sheen=0)
    for i in range(6):
        height = 0.034 + (i * 7 % 5) * 0.003
        tree(-0.062 + i * 0.0215, 0.05 - (i % 2) * 0.004, height, 0.001, LEAF_DARK if i % 2 else LEAF, 0.8)
    tree(-0.052, -0.012, 0.026, 0.001, JACARANDA)
    fence([(-0.068, -0.05), (0.066, -0.05), (0.066, -0.004), (0.002, -0.012), (-0.03, -0.022), (-0.068, -0.03)])
    for x, y, turn, colour in ((0.03, -0.03, 0.6, BLACK), (0.046, -0.022, 2.2, LOG_DARK), (0.012, -0.038, -1.2, WHITE), (0.05, -0.04, 1.2, BLACK),
                               (-0.012, -0.034, 0.3, LOG_DARK)):
        animal(x, y, colour, turn)
    tractor(0.03, 0.004, 0.9)


def rancho():
    """Rancho of the north-west: thick adobe under a straw roof, a clay oven, a stone corral of llamas and cardons."""
    ground(SOIL, 0.11, 0.1)
    with at(-0.01, 0.012, 0.0015):
        block(ADOBE, 0.044, 0.019, 0.0125, round_=0.0008)
        side_profile(THATCH, [(-0.0195, 0.0112), (0.0115, 0.0158), (0.0115, 0.0172), (-0.0195, 0.0128)], 0.05, jitter=0.1)
        for i in range(4):
            rod(TRUNK, (-0.0225 + i * 0.015, -0.0178, 0), (-0.0225 + i * 0.015, -0.0178, 0.0115), 0.0006, 5)
        pane(DOOR, 0.005, 0.0088, (-0.002, -0.0095 - PROUD, 0.0045), sheen=0)
        for x in (-0.014, 0.011):
            pane(PAINTED_BLUE, 0.0048, 0.0044, (x, -0.0095 - PROUD, 0.0068), sheen=0)
        with at(0.028, 0.002):
            block(ADOBE_DARK, 0.013, 0.015, 0.01)
            slab(THATCH, [(-0.0075, -0.0085, 0.0102), (0.0075, -0.0085, 0.0102), (0.0075, 0.0085, 0.012), (-0.0075, 0.0085, 0.012)])
    dome(ADOBE, 0.0058, 0.0066, 0.03, -0.013, 0.0015, 10, 3)
    pane(BLACK, 0.003, 0.003, (0.03, -0.0189, 0.0032), sheen=0)
    corral = [(math.cos(a) * 0.021 - 0.02, math.sin(a) * 0.012 - 0.031) for a in (i * math.tau / 16 for i in range(16))]
    for i, (x, y) in enumerate(corral):
        if i != 3:
            box(STONE if i % 2 else STONE_DARK, (0.0082, 0.0032, 0.0044), (x, y, 0.0032), (0, 0, i * math.tau / 16 + RIGHT), 0.0008, 0.12)
    for x, y, turn, colour in ((-0.026, -0.03, 0.8, CREAM), (-0.013, -0.033, 2.4, LOG), (-0.02, -0.026, -1.0, WHITE)):
        animal(x, y, colour, turn, 0.0052, 0.65)
    for x, y, height in ((0.042, 0.03, 0.034), (-0.044, 0.034, 0.028), (0.04, -0.034, 0.022)):
        cardon(x, y, height, 0.001)
    with detail():
        for x, y in ((0.018, -0.04), (0.048, 0.004), (-0.046, 0.0)):
            ball(GRASS_DRY, 0.003, (x, y, 0.002), (1, 1, 0.8), 1, 0.2)


def cabin():
    """Lake-district cabin: logs under a steep sheet roof, a woodpile, a boat and tall conifers."""
    ground(GRASS, 0.1, 0.1)
    with at(-0.004, 0.006, 0.0015, 0, 1.45):
        cabin_house(0.023, 0.02, LOG, SHEET_GREEN)
    for x, y, height in ((-0.036, 0.03, 0.062), (0.034, 0.034, 0.072), (0.04, 0.004, 0.05), (-0.04, -0.002, 0.044)):
        conifer(x, y, height, 0.001, 4, 9)
    for row in range(3):
        for i in range(4 - row):
            cylinder(LOG, 0.0016, 0.012, (0.024, -0.012 + i * 0.0034 + row * 0.0017, 0.0031 + row * 0.0028), 6, (0, math.pi / 2, 0))
    with at(-0.026, -0.03, 0.0015, 0.9):
        loft(RED, [[(-0.0034 * s, y, z), (0.0034 * s, y, z), (0.0034 * s, y, z + 0.0026), (-0.0034 * s, y, z + 0.0026)]
                   for y, s, z in ((0.009, 0.8, 0.0004), (-0.003, 1, 0.0), (-0.0105, 0.1, 0.0012))])
        slab(CREAM, [(-0.0024, 0.008, 0.0032), (-0.0024, -0.004, 0.0032), (0.0024, -0.004, 0.0032), (0.0024, 0.008, 0.0032)])
    fence([(-0.044, -0.042), (0.044, -0.042)], 0.005)


def stilt_house():
    """Timber house of the north-east on red soil, with palms and rows of yerba mate."""
    ground(SOIL_RED, 0.11, 0.1)
    with at(-0.012, 0.012, 0.0015, 0, 1.4):
        timber_house(0.027, 0.0165, PAINTED_BLUE)
    for x, y, height in ((0.026, 0.034, 0.05), (-0.044, 0.026, 0.042), (0.014, 0.038, 0.036)):
        palm(x, y, height, 0.001, 8)
    for row in range(4):
        y = -0.018 - row * 0.0085
        for i in range(8):
            x = -0.036 + i * 0.0102
            ball(LEAF if (i + row) % 2 else LEAF_DARK, 0.0036, (x, y, 0.0032), (1.25, 0.9, 0.8), 1, 0.12, 0.1)
    tree(0.042, 0.004, 0.034, 0.001, LEAF_DARK)


def windmill():
    """Molino of the pampas: a tapered lattice tower with its vane, a round tank and a trough; the wheel is apart."""
    top, foot, height = 0.0052, 0.02, 0.2

    def half(z):
        return foot - (foot - top) * z / height

    for sx in (-1, 1):
        for sy in (-1, 1):
            rod(STEEL, (sx * foot, sy * foot, 0), (sx * top, sy * top, height), 0.0013, 4)
    levels = (0.0, 0.05, 0.095, 0.135, 0.17, height)
    for low, high in zip(levels, levels[1:]):
        a, b = half(low), half(high)
        for turn in (FRONT, RIGHT, BACK, LEFT):
            with at(turn=turn):
                rod(STEEL, (-b, -b, high), (b, -b, high), 0.0008, 4)
                rod(STEEL, (-a, -a, low), (b, -b, high), 0.0006, 3)
                with detail():
                    rod(STEEL, (a, -a, low), (-b, -b, high), 0.0006, 3)
    box(STEEL_DARK, (0.008, 0.012, 0.007), (0, -0.003, 0.207), round_=0.001)
    rod(STEEL, (0, 0, 0.208), (0, 0.044, 0.208), 0.001, 4)
    slab(RED, [(0, 0.032, 0.201), (0, 0.06, 0.196), (0, 0.06, 0.222), (0, 0.032, 0.214)])
    slab(RED, [(0, 0.032, 0.214), (0, 0.06, 0.222), (0, 0.06, 0.196), (0, 0.032, 0.201)])
    lathe(ZINC, [(0.0285, 0), (0.0285, 0.022), (0.0265, 0.022), (0.0265, 0.019)], 0.06, 0.004, 0, 20)
    cylinder(WATER, 0.0265, 0.001, (0.06, 0.004, 0.0185), 20)
    rod(STEEL, (0.004, 0, 0.03), (0.036, 0.003, 0.03), 0.0011, 4)
    block(CONCRETE, 0.036, 0.009, 0.006, 0.058, -0.036)
    for x, y, turn, colour in ((0.05, -0.052, BACK, BLACK), (0.072, -0.054, BACK + 0.4, LOG_DARK), (0.03, -0.04, -1.2, WHITE)):
        animal(x, y, colour, turn, 0.014)


def windmill_rotor():
    """The windmill wheel, centred on its hub: curved blades between two rims."""
    cylinder(STEEL_DARK, 0.0045, 0.012, (0, 0.004, 0), 10, (math.pi / 2, 0, 0))
    for radius in (0.0155, 0.031):
        torus(STEEL, radius, 0.0008, (0, 0, 0), (math.pi / 2, 0, 0), 18, 3)
    for i in range(18):
        with_turn = i * math.tau / 18
        c, s = math.cos(with_turn), math.sin(with_turn)

        def spot(along, radius, lift):
            return (c * along + s * radius, lift, -s * along + c * radius)

        blade = [spot(-0.0016, 0.011, 0.0015), spot(0.0016, 0.011, -0.0015), spot(0.0046, 0.033, -0.0028), spot(-0.0046, 0.033, 0.0028)]
        emit(blade, [(0, 1, 2, 3), (2, 1, 0, 3)], ZINC if i % 6 else RED, jitter=0.05)


def wind_turbine():
    """Wind turbine: a tall tapered tower and its nacelle; the rotor is apart so the map can spin it."""
    cylinder(CONCRETE, 0.012, 0.004, (0, 0, 0.001), 16)
    lathe(WHITE, [(0.0062, 0), (0.0052, 0.1), (0.0036, 0.26)], sides=12, smooth=65)
    side_profile(WHITE, [(-0.0075, 0.2585), (0.018, 0.2585), (0.0205, 0.2625), (0.0195, 0.2695), (-0.0075, 0.2695)], 0.0095, smooth=FLAT)
    pane(STEEL_DARK, 0.0032, 0.007, (0, -0.0064, 0.0065), sheen=0)
    with detail():
        block(STEEL_DARK, 0.004, 0.004, 0.002, 0, 0.014, 0.2695)
        rod(STEEL, (0.002, 0.017, 0.2695), (0.002, 0.017, 0.276), 0.0003, 4)
        block(GENDARME_GREEN, 0.008, 0.006, 0.006, 0.02, -0.006)


def wind_rotor():
    """Three twisted, tapering blades on a nose cone, centred on the hub."""
    ball(WHITE, 0.0066, (0, -0.0015, 0), (1, 1.35, 1), 2)
    outline = ((0.006, 0.0022, 0.0022, 0.0), (0.024, 0.0052, 0.0014, 0.35), (0.07, 0.0034, 0.0009, 0.16), (0.125, 0.0008, 0.0004, 0.04))
    for blade in range(3):
        angle = blade * math.tau / 3
        rings = []
        for reach, chord, thick, twist in outline:
            points = []
            for px, py in ((-1, 0), (0, -1), (1.3, 0), (0, 1)):
                along = px * chord * math.cos(twist) - py * thick * math.sin(twist)
                lift = px * chord * math.sin(twist) + py * thick * math.cos(twist)
                points.append((along * math.cos(angle) + reach * math.sin(angle), lift, reach * math.cos(angle) - along * math.sin(angle)))
            rings.append(points)
        loft(WHITE, rings, 75, jitter=0.01)
        loft(RED, [[tuple(a + (b - a) * t for a, b in zip(p, q)) for p, q in zip(rings[2], rings[3])] for t in (0.8, 1.0)], 75)


def silo():
    """Grain elevator: ribbed steel bins with conical lids, a leg with its catwalk, a shed and a truck at the weighbridge."""
    ground(PAVING, 0.13, 0.1, 0.06)
    for x, y, radius, height in ((-0.04, 0.02, 0.0165, 0.05), (-0.004, 0.02, 0.0165, 0.05), (0.032, 0.02, 0.0165, 0.05), (-0.044, -0.014, 0.0105, 0.034)):
        with at(x, y, 0.0015):
            lathe(ZINC, [(radius, 0), (radius, height)], sides=20, smooth=65)
            lathe(STEEL, [(radius * 1.06, height), (radius * 0.16, height + radius * 0.62), (radius * 0.16, height + radius * 0.75)], sides=20, smooth=30)
            with detail():
                for i in range(1, 7):
                    torus(STEEL, radius, 0.0005, (0, 0, height * i / 7), segments=20, sides=3)
                rod(STEEL_DARK, (0, -radius - 0.0008, 0), (0, -radius - 0.0008, height), 0.0005, 4)
    tower_x, top = 0.056, 0.082
    for sx in (-1, 1):
        for sy in (-1, 1):
            rod(STEEL_DARK, (tower_x + sx * 0.004, 0.02 + sy * 0.004, 0), (tower_x + sx * 0.004, 0.02 + sy * 0.004, top), 0.0007, 4)
    for i in range(7):
        rod(STEEL_DARK, (tower_x - 0.004, 0.016, i * 0.0117), (tower_x + 0.004, 0.016, (i + 1) * 0.0117), 0.0005, 3)
    block(RED, 0.0105, 0.0105, 0.008, tower_x, 0.02, top)
    box(STEEL, (0.104, 0.0042, 0.0026), (0.006, 0.02, 0.0655))
    for x in (-0.04, -0.004, 0.032):
        rod(YELLOW, (x, 0.02, 0.0655), (x, 0.02, 0.0605), 0.0012, 5)
    with detail():
        for side in (-1, 1):
            rod(YELLOW, (-0.045, 0.02 + side * 0.0022, 0.0695), (tower_x, 0.02 + side * 0.0022, 0.0695), 0.0003, 3)
    with at(0.028, -0.014, 0.0015):
        block(WHITE, 0.022, 0.014, 0.0105)
        gable_roof(SHEET_GREEN, 0.022, 0.014, 0.004, 0.0105, WHITE)
        windows(0.022, 0.0105, 0, -0.007, 0, FRONT, 3)
    truck(-0.008, -0.036, 0.0015, RIGHT, RED, length=0.036)
    truck(0.038, -0.036, 0.0015, RIGHT, BLUE, length=0.036)


def oil_pump():
    """Pumpjack: walking beam with its curved horse head on an A-frame, cranks with counterweights, wellhead and tank."""
    ground(SOIL, 0.1, 0.14, 0.12)
    box(CONCRETE, (0.024, 0.1, 0.004), (0, 0, 0.002))
    pivot = (0, 0.004, 0.066)
    for sx in (-1, 1):
        for y in (-0.014, 0.018):
            beam(STEEL_DARK, (sx * 0.009, y, 0.004), (sx * 0.0024, pivot[1], pivot[2]), 0.0026)
        with detail():
            beam(STEEL_DARK, (sx * 0.0058, -0.005, 0.034), (sx * 0.0058, 0.011, 0.034), 0.0014)
    beam(YELLOW, (0, -0.041, 0.0595), (0, 0.04, 0.0745), 0.0052, 0.0072)
    head = [(0.036, 0.057), (0.05, 0.052), (0.0555, 0.066), (0.0545, 0.081), (0.047, 0.092), (0.038, 0.09)]
    side_profile(YELLOW, head, 0.0062)
    rod(STEEL, (0, 0.0555, 0.062), (0, 0.0555, 0.012), 0.0006, 4)
    lathe(RED, [(0.0034, 0), (0.0034, 0.006), (0.0018, 0.007), (0.0018, 0.013)], 0, 0.0555, 0.002, 8)
    box(STEEL_DARK, (0.013, 0.018, 0.018), (0, -0.034, 0.013), round_=0.001)
    for sx in (-1, 1):
        beam(STEEL_DARK, (sx * 0.0086, -0.034, 0.017), (sx * 0.0086, -0.049, 0.007), 0.0026, 0.0052)
        box(YELLOW, (0.004, 0.0105, 0.0115), (sx * 0.0104, -0.046, 0.0092), (0.6, 0, 0), 0.001)
        rod(YELLOW, (sx * 0.0086, -0.044, 0.0105), (sx * 0.0034, -0.04, 0.0595), 0.0011, 4)
    box(BLUE, (0.011, 0.01, 0.009), (0, -0.0585, 0.0085), round_=0.001)
    for y in (-0.03, 0.0):
        lathe(ZINC, [(0.0095, 0), (0.0095, 0.019), (0.001, 0.0215)], 0.036, y, 0.0015, 14, 30)
    rod(STEEL, (0.0, 0.0555, 0.0045), (0.036, 0.01, 0.0045), 0.0008, 4)


def water_tower():
    """The tank on legs that marks every small town."""
    ground(GRASS, 0.05, 0.05)
    for i in range(6):
        angle = i * math.tau / 6
        x, y = math.cos(angle) * 0.011, math.sin(angle) * 0.011
        rod(CONCRETE, (x * 1.18, y * 1.18, 0), (x, y, 0.062), 0.0013, 5)
    for z in (0.022, 0.044):
        torus(CONCRETE, 0.012, 0.0009, (0, 0, z), segments=6, sides=4)
    cylinder(CONCRETE, 0.0024, 0.062, (0, 0, 0.031), 8)
    lathe(WHITE, [(0.006, 0.056), (0.0165, 0.064), (0.0165, 0.08), (0.015, 0.083), (0.003, 0.088)], sides=16, smooth=40)
    lathe(SKY, [(0.0168, 0.069), (0.0168, 0.0745)], sides=16, smooth=65)
    with detail():
        rod(STEEL, (0, -0.0175, 0), (0, -0.0175, 0.08), 0.0005, 4)
        rod(STEEL, (0, 0, 0.088), (0, 0, 0.1), 0.0004, 4)


def vineyard():
    """Vineyard at the foot of the Andes: trained rows, a poplar windbreak and an adobe winery."""
    ground(SOIL, 0.15, 0.12)
    for row in range(9):
        y = -0.05 + row * 0.0082
        steps_ = 7
        for i in range(steps_):
            box(LEAF if (i + row) % 2 else LEAF_LIGHT, (0.0148, 0.0034, 0.0046), (-0.018 + (i - 3) * 0.0155, y, 0.0058), jitter=0.14)
        with detail():
            for i in range(steps_ + 1):
                rod(LOG_DARK, (-0.018 + (i - 3.5) * 0.0155, y, 0.001), (-0.018 + (i - 3.5) * 0.0155, y, 0.009), 0.0004, 4)
    with at(0.03, 0.041, 0.0015):
        block(CREAM, 0.05, 0.018, 0.0125)
        gable_roof(TILE, 0.05, 0.018, 0.0075, 0.0125, CREAM)
        arches(DOOR, 5, 0.046, 0.0088, 0, -0.009, 0.0004, fill=0.55)
        block(CREAM, 0.012, 0.012, 0.024, -0.029, 0)
        with at(-0.029):
            hip_roof(TILE, 0.012, 0.012, 0.006, 0.024)
        arches(GLASS, 1, 0.01, 0.006, -0.029, -0.006, 0.0165, fill=0.5)
    for i in range(6):
        x = -0.066 + i * 0.0115
        lathe(LEAF if i % 2 else LEAF_LIGHT, [(0.0012, 0), (0.0036, 0.01), (0.0034, 0.024), (0.0006, 0.038)], x, 0.046, 0.002, 7, SMOOTH, jitter=0.08)
    with detail():
        for y in (-0.03, -0.013, 0.004):
            for x in (0.052, 0.062):
                cylinder(LOG, 0.0022, 0.0046, (x, y, 0.0038), 8, (RIGHT, 0, 0))
    tractor(0.056, -0.042, 0.2, SHEET_GREEN)


def dam():
    """Hydroelectric dam: a concrete wall with open spillways, buttresses, a roadway, the powerhouse and pylons."""
    block(WATER, 0.17, 0.052, 0.018, 0, 0.034, -0.001)
    block(WATER, 0.17, 0.05, 0.0035, 0, -0.034, -0.001, jitter=0.0)
    side_profile(CONCRETE, [(-0.016, 0), (0.008, 0), (0.008, 0.026), (0.001, 0.026)], 0.17)
    box(CONCRETE, (0.174, 0.0105, 0.0018), (0, 0.0035, 0.0268))
    for i in range(7):
        x = -0.03 + i * 0.0135
        side_profile(STONE, [(-0.0235, 0), (0.002, 0), (0.002, 0.0265), (-0.0035, 0.0265)], 0.0026, x)
        if i < 6:
            slab(WHITE, [(x + 0.0016, -0.0225, 0.0038), (x + 0.0119, -0.0225, 0.0038), (x + 0.0119, -0.0005, 0.0215), (x + 0.0016, -0.0005, 0.0215)],
                 0.02)
            pane(RED, 0.0098, 0.004, (x + 0.00675, -0.0012, 0.0245), sheen=0)
            ball(WHITE, 0.005, (x + 0.00675, -0.026, 0.0035), (1.1, 1.3, 0.5), 1, 0.15)
    with at(-0.058, -0.024):
        block(CREAM, 0.044, 0.018, 0.0155)
        windows(0.044, 0.0155, 0, -0.009, 0, FRONT, 6, 1, (0.6, 0.55))
        parapet(WHITE, 0.044, 0.018, 0.0155)
    for i in range(9):
        with detail():
            rod(STEEL, (-0.08 + i * 0.02, 0.0085, 0.0275), (-0.08 + i * 0.02, 0.0085, 0.0355), 0.0004, 4)
    for x in (0.066, 0.08):
        pylon(x, -0.05, 0.05)


def pylon(x, y, height):
    """High-voltage tower."""
    with at(x, y, 0, 0, height):
        for sx in (-1, 1):
            for sy in (-1, 1):
                rod(STEEL, (sx * 0.12, sy * 0.12, 0), (sx * 0.025, sy * 0.025, 1), 0.014, 3)
        for z, reach in ((0.68, 0.26), (0.84, 0.2)):
            box(STEEL, (reach * 2, 0.03, 0.025), (0, 0, z))


MODELS = (
    estancia, rancho, cabin, stilt_house, windmill, windmill_rotor, wind_turbine, wind_rotor, silo, oil_pump, water_tower,
    vineyard, dam,
)
