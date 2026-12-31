"""What each city is known for. Every model fills one block of its town, on its own ground."""
import math

from .blocks import kerb_trees
from .city import horseman
from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403


def flag_monument():
    """Rosario: the great prow-shaped tower of the flag, its stairs down to the river and the columned hall."""
    lot(TRAVERTINE)
    with at(0, 0, 0.0015):
        for i in range(9):
            block(TRAVERTINE if i % 2 else CREAM, 0.05, 0.036 - i * 0.0036, 0.0009, 0, -0.004 - i * 0.0018 + 0.004, i * 0.0009)
        with at(0, -0.0265):
            outline = [(-0.0085, 0.009), (-0.0085, -0.004), (0, -0.0125), (0.0085, -0.004), (0.0085, 0.009)]
            rings = [[(x * grow, y * grow, z) for x, y in outline] for grow, z in ((1.35, 0), (1.3, 0.006), (1, 0.0065), (0.8, 0.078), (0.62, 0.0785), (0.6, 0.086))]
            loft(TRAVERTINE, rings, FLAT, jitter=0.02)
            for side in (-1, 1):
                for i in range(5):
                    pane(STEEL_DARK, 0.0012, 0.0085, (side * (0.0086 - i * 0.00028), 0.0025, 0.017 + i * 0.0125), RIGHT * side, sheen=0)
                box(BRONZE, (0.0026, 0.008, 0.0056), (side * 0.0088, 0.001, 0.0095))
            block(GOLD, 0.0032, 0.0032, 0.0026, 0, 0.002, 0.086)
        with at(0, 0.0315, 0.0075):
            block(STONE, 0.062, 0.02, 0.0075, z=-0.0075)
            for x in range(8):
                for y in (-0.0075, 0.0075):
                    block(TRAVERTINE, 0.0028, 0.0028, 0.0175, -0.026 + x * 0.00743, y)
            block(STONE_DARK, 0.044, 0.008, 0.0172)
            block(TRAVERTINE, 0.0605, 0.0195, 0.0036, z=0.0175)
        ball(ORANGE, 0.0014, (0, 0.0135, 0.0105), (1, 1, 1.6), jitter=0.1)
        for side in (-1, 1):
            for i in range(6):
                tree(side * 0.039, -0.037 + i * 0.0148, 0.0135, 0, spread=0.9)
            deck(GRASS, 0.011, 0.084, 0.0003, side * 0.0385, 0)
            for i in range(3):
                flagpole(side * 0.0305, -0.018 - i * 0.0085, 0.024)


def independence_house():
    """Tucumán: the low white house of the Independence, its twisted columns, green doors and tiled patios."""
    lot()
    with at(0, -0.016, 0.0015):
        block(WHITE, 0.078, 0.017, 0.0115)
        with at(0, 0):
            gable_roof(TILE, 0.078, 0.017, 0.0048, 0.0115, WHITE, 0.0016)
        block(WHITE, 0.0215, 0.004, 0.0165, 0, -0.0095)
        gable = [(-0.0115, 0), (0.0115, 0), (0.0088, 0.0032), (0.004, 0.0042), (0, 0.0066), (-0.004, 0.0042), (-0.0088, 0.0032)]
        prism(WHITE, gable, 0.004, (0, -0.0075, 0.0165), (math.pi / 2, 0, 0))
        arch(SHUTTER, 0.0066, 0.0118, (0, -0.0116, 0), sides=8)
        for side in (-1, 1):
            block(STONE, 0.0036, 0.0036, 0.0022, side * 0.0068, -0.0125)
            for i in range(9):
                cylinder(CREAM, 0.00125 + (i % 2) * 0.0003, 0.00125, (side * 0.0068 + math.sin(i * 1.6) * 0.0003, -0.0125, 0.0028 + i * 0.00125), 8)
            block(CREAM, 0.004, 0.004, 0.0013, side * 0.0068, -0.0125, 0.0138)
            for x in (0.0185, 0.0305):
                with at(side * x, -0.0085):
                    block(CREAM, 0.0066, 0.0008, 0.0086, 0, -0.0001, 0.0012)
                    pane(SHUTTER, 0.0046, 0.0068, (0, -0.0009, 0.0054), sheen=0)
                    with detail():
                        for i in range(5):
                            rod(STEEL_DARK, (-0.002 + i * 0.001, -0.0016, 0.0018), (-0.002 + i * 0.001, -0.0016, 0.009), 0.00015, 3)
    with at(0, 0.018, 0.0015):
        for x in (-0.034, 0, 0.034):
            block(WHITE, 0.0095, 0.048, 0.0092, x)
            with at(x, 0, 0, RIGHT):
                gable_roof(TILE, 0.048, 0.0095, 0.0034, 0.0092, WHITE, 0.0012)
        block(WHITE, 0.078, 0.009, 0.0092, 0, 0.0225)
        with at(0, 0.0225):
            gable_roof(TILE, 0.078, 0.009, 0.0034, 0.0092, WHITE, 0.0012)
        for x in (-0.017, 0.017):
            deck(TILE_DARK, 0.0235, 0.036, 0.0004, x, -0.003)
            deck(GRASS, 0.011, 0.018, 0.0006, x, -0.004)
            lathe(STONE, [(0.002, 0), (0.002, 0.002)], x, 0.0095, 0.0004, 8)
            tree(x, -0.0045, 0.013, 0.0005, LEAF_DARK)
    kerb_trees(3)


def civic_centre():
    """Bariloche: green stone halls with steep slate roofs around a square, and the clock tower."""
    lot(STONE)
    stone = (0.55, 0.58, 0.50)

    def hall(width, depth, height, x, y, turn=0.0):
        with at(x, y, 0.0015, turn):
            block(stone, width, depth, height)
            arches(STEEL_DARK, max(2, round(width / 0.0062)), width * 0.96, 0.0058, 0, -depth / 2, 0.0003, fill=0.66)
            windows(width * 0.96, height * 0.42, 0, -depth / 2, height * 0.56, FRONT, max(2, round(width / 0.0058)), 1, (0.42, 0.62))
            gable_roof(SLATE, width, depth, depth * 0.62, height, LOG_DARK, 0.0018)
            for i in range(max(1, round(width / 0.013))):
                px = width * ((i + 0.5) / max(1, round(width / 0.013)) - 0.5)
                block(LOG, 0.0036, 0.0052, 0.0034, px, -depth * 0.32, height + depth * 0.12)
                pane(GLASS, 0.0022, 0.0022, (px, -depth * 0.32 - 0.0026 - PROUD, height + depth * 0.12 + 0.0017))

    hall(0.052, 0.0155, 0.0125, 0.008, 0.031)
    hall(0.044, 0.0145, 0.0115, -0.0345, -0.001, RIGHT)
    hall(0.038, 0.0145, 0.0115, 0.0345, -0.0015, LEFT)
    with at(-0.0235, 0.0295, 0.0015):
        block(stone, 0.0115, 0.0115, 0.0345)
        for turn in (FRONT, RIGHT, LEFT, BACK):
            with at(0, 0, 0, turn):
                cylinder(WHITE, 0.0029, 0.0006, (0, -0.0058, 0.029), 12, (math.pi / 2, 0, 0))
                arch(STEEL_DARK, 0.0036, 0.0062, (0, -0.00575, 0.0172), sides=5)
        loft(SLATE, [[(sx * half, sy * half, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for half, z in ((0.0072, 0.0342), (0.0044, 0.0415), (0.0002, 0.0515))], FLAT)
    deck((0.62, 0.62, 0.58), 0.05, 0.05, 0.0018, 0, -0.012)
    block(GRANITE, 0.0075, 0.0095, 0.0062, 0, -0.012, 0.0015)
    with at(0, -0.012):
        horseman(0.0077)
    for i, (x, y) in enumerate(((-0.018, -0.04), (-0.007, -0.041), (0.008, -0.04), (0.02, -0.041), (0.041, 0.04), (-0.041, 0.041), (-0.041, -0.04), (0.041, -0.04))):
        conifer(x, y, 0.017 + i % 3 * 0.003, 0.0015, 3, 7)


def lighthouse():
    """The beacon at the end of the country: a banded tower on its rock, the keeper's house and the boat ramp."""
    lot(GRASS_DRY)
    for i, (x, y, size) in enumerate(((0, 0.006, 0.026), (-0.018, -0.008, 0.016), (0.019, -0.004, 0.017), (0.006, 0.026, 0.017), (-0.014, 0.022, 0.013))):
        ball(GRANITE, size, (x, y, 0.0), (1, 0.85, 0.36), 2, 0.1, 0.08, FLAT)
    with at(0, 0.006, 0.0085):
        lathe(STONE, [(0.0085, 0), (0.008, 0.003)], sides=14)
        bands = (WHITE, SHEET_RED, WHITE, SHEET_RED, WHITE)
        for i, colour in enumerate(bands):
            low, high = 0.0064 - i * 0.0006, 0.0064 - (i + 1) * 0.0006
            lathe(colour, [(low, 0), (high, 0.0105)], z=0.003 + i * 0.0105, sides=14)
        for i in range(4):
            pane(GLASS_DARK, 0.0014, 0.0026, (0, -0.0062 + i * 0.0006, 0.0085 + i * 0.0125))
        lathe(STEEL_DARK, [(0.0052, 0), (0.0052, 0.0008)], z=0.0555, sides=14)
        lathe(GLASS, [(0.0026, 0), (0.0026, 0.0052)], z=0.0563, sides=10)
        lathe(SHEET_RED, [(0.0036, 0), (0.0022, 0.0022), (0.0002, 0.0038)], z=0.0615, sides=10)
        with detail():
            torus(STEEL_DARK, 0.0051, 0.0002, (0, 0, 0.0582), segments=14, sides=3)
    with at(0.028, -0.026, 0.0015):
        block(WHITE, 0.019, 0.0115, 0.0068)
        gable_roof(SHEET_RED, 0.019, 0.0115, 0.0048, 0.0068, WHITE, 0.001)
        windows(0.019, 0.0068, 0, -0.00575, 0, FRONT, 4, 1, (0.4, 0.5))
        block(WHITE, 0.002, 0.002, 0.0125, 0.005, 0.002)
    with at(-0.0285, -0.029, 0.0015):
        block(SHEET_GREEN, 0.0125, 0.0095, 0.0055)
        gable_roof(ZINC, 0.0125, 0.0095, 0.0036, 0.0055, SHEET_GREEN, 0.001)
    deck(SAND, 0.004, 0.026, 0.0018, 0.004, -0.034)


def casino():
    """Mar del Plata: the twin brick and stone palaces of the promenade with slate mansards, and the beach tents."""
    lot(PAVING)

    def palace(x):
        with at(x, 0.0155, 0.0015):
            block(STONE, 0.0365, 0.046, 0.0068)
            block(BRICK_DARK, 0.0365, 0.046, 0.0145, z=0.0068)
            for turn, wall, off, count in ((FRONT, 0.0365, 0.023, 6), (RIGHT, 0.046, 0.01825, 8), (LEFT, 0.046, 0.01825, 8), (BACK, 0.0365, 0.023, 6)):
                with at(0, 0, 0, turn):
                    arches(STEEL_DARK, count, wall * 0.96, 0.0056, 0, -off, 0.0004, fill=0.66)
                    windows(wall * 0.96, 0.0145, 0, -off, 0.0068, FRONT, count, 2, (0.44, 0.64))
                    with detail():
                        for i in range(count + 1):
                            block(CREAM, 0.0012, 0.0008, 0.0145, wall * 0.96 * (i / count - 0.5), -off - 0.0003, 0.0068)
            for z in (0.0068, 0.0213):
                box(CREAM, (0.038, 0.0475, 0.0011), (0, 0, z))
            loft(SLATE, [[(sx * w, sy * d, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for w, d, z in ((0.0182, 0.0228, 0.0216), (0.0142, 0.0188, 0.0305), (0.0135, 0.0181, 0.0309))], FLAT)
            for i in range(4):
                px = 0.03 * ((i + 0.5) / 4 - 0.5)
                block(CREAM, 0.0034, 0.003, 0.0052, px, -0.0208, 0.0218)
                pane(GLASS, 0.002, 0.0032, (px, -0.0223 - PROUD, 0.0242))
            block(CREAM, 0.0142, 0.0042, 0.0225, 0, -0.024)
            arches(GLASS, 3, 0.0135, 0.0125, 0, -0.0261, 0.0074, fill=0.6)
            pediment(CREAM, 0.0152, 0.005, 0.0042, -0.024, 0.0225)

    palace(-0.0245)
    palace(0.0245)
    with at(0, 0.02, 0.0015):
        columns(CREAM, 4, 0.011, 0.0105, 0, -0.008, 0, 0.0009)
        block(CREAM, 0.013, 0.0052, 0.0022, 0, -0.008, 0.0105)
    deck(SAND, 0.092, 0.027, 0.0018, 0, -0.0325)
    for row in range(3):
        for i in range(11):
            with at(-0.0385 + i * 0.0077, -0.026 - row * 0.0068, 0.0018):
                emit([(-0.0024, -0.0018, 0), (0.0024, -0.0018, 0), (0.0024, 0.0018, 0), (-0.0024, 0.0018, 0), (0, 0, 0.0036)],
                     [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], (WHITE, SKY, WHITE, YELLOW)[(i + row) % 4], jitter=0.05)


def city_arch():
    """Córdoba: the stone gate with two battlemented towers astride the avenue."""
    lot(PAVING)
    deck(ASPHALT, 0.026, 0.0925, 0.0018)
    stone = (0.80, 0.72, 0.60)
    with at(0, 0.004, 0.0015):
        for side in (-1, 1):
            with at(side * 0.0195, 0):
                lathe(stone, [(0.0088, 0), (0.0088, 0.0022), (0.0078, 0.003), (0.0074, 0.0335), (0.0086, 0.0352), (0.0086, 0.0378)], sides=16)
                for i in range(8):
                    angle = i * math.tau / 8 + 0.2
                    with at(math.cos(angle) * 0.0078, math.sin(angle) * 0.0078, 0.0378, angle):
                        block(stone, 0.0018, 0.0034, 0.0024)
                for level in range(3):
                    for a in (-RIGHT, -RIGHT + 0.8, -RIGHT - 0.8):
                        pane(STEEL_DARK, 0.0014, 0.0042, (math.cos(a) * 0.0079, math.sin(a) * 0.0079, 0.0085 + level * 0.0095), a + RIGHT, sheen=0)
        block(stone, 0.027, 0.0105, 0.0112, 0, 0, 0.0205)
        for i in range(9):
            angle, after = i * math.pi / 9, (i + 1) * math.pi / 9
            outer, inner = 0.0135, 0.0112
            for y, order in ((-0.0054, 1), (0.0054, -1)):
                slab(CREAM, [(math.cos(a) * r, y, 0.0085 + math.sin(a) * r) for a, r in ((angle, inner), (angle, outer), (after, outer), (after, inner))][::order])
        for i in range(7):
            block(stone, 0.0022, 0.0102, 0.0022, -0.012 + i * 0.004, 0, 0.0317)
        with detail():
            box(BRONZE, (0.0165, 0.0004, 0.0026), (0, -0.0055, 0.0272))
    for side in (-1, 1):
        deck(GRASS, 0.022, 0.034, 0.0019, side * 0.031, -0.026)
        deck(GRASS, 0.022, 0.028, 0.0019, side * 0.031, 0.031)
        for i in range(6):
            tree(side * (0.023 + i % 2 * 0.015), -0.039 + i * 0.0158, 0.014 + i % 3 * 0.002, 0.0015)
    for x, y, turn in ((-0.006, -0.028, 0), (-0.006, 0.03, 0), (0.006, -0.012, BACK), (0.006, 0.026, BACK)):
        car(x, y, 0.0018, turn, length=0.0068)
    bus(0.0062, -0.034, 0.0018, BACK, SHEET_GREEN, 0.015)


def hanging_bridge():
    """Santa Fe: the suspension bridge over the lagoon, with its lattice towers and the riverside walk."""
    lot(GRASS)
    prism(WATER, [(-0.0465, -0.026), (0.0465, -0.021), (0.0465, 0.024), (0.01, 0.028), (-0.0465, 0.021)], 0.0006, (0, 0, 0.0013))
    for y, side in ((-0.029, -1), (0.032, 1)):
        deck(PAVING, 0.092, 0.0062, 0.0021, 0, y)
        for i in range(6):
            tree(-0.04 + i * 0.016, y + side * 0.0085, 0.0115 + i % 2 * 0.002, 0.0015)
    level = 0.0098
    paint = (0.62, 0.66, 0.66)
    with at(0, 0.001, 0, RIGHT):
        box(ASPHALT, (0.0088, 0.0915, 0.0009), (0, 0, level))
        for side in (-1, 1):
            beam(paint, (side * 0.0047, -0.0458, level + 0.0004), (side * 0.0047, 0.0458, level + 0.0004), 0.0006, 0.0022)
        for y in (-0.0245, 0.0245):
            block(STONE, 0.0145, 0.0052, 0.0062, 0, y, 0.0012)
            for side in (-1, 1):
                for dy in (-0.0014, 0.0014):
                    rod(paint, (side * 0.0058, y + dy, 0.0062), (side * 0.005, y, 0.0405), 0.0006, 4)
            for z in (0.0165, 0.0265, 0.0385):
                box(paint, (0.0112, 0.0016, 0.0012), (0, y, z))
            with detail():
                for z in (0.0165, 0.0265):
                    for side in (-1, 1):
                        beam(paint, (side * 0.0052, y, z), (-side * 0.0052, y, z + 0.0112), 0.0004)
        sag = lambda y: level + 0.0025 + 0.0282 * (y / 0.0245) ** 2 if abs(y) <= 0.0245 else 0.0405 - (abs(y) - 0.0245) / 0.021 * 0.0295  # noqa: E731
        spots = [-0.0455 + i * 0.0035 for i in range(27)]
        for side in (-1, 1):
            for a, b in zip(spots, spots[1:]):
                beam(STEEL_DARK, (side * 0.005, a, sag(a)), (side * 0.005, b, sag(b)), 0.0006, 0.0006)
            with detail():
                for y in spots[1:-1]:
                    rod(STEEL_DARK, (side * 0.005, y, level), (side * 0.005, y, sag(y)), 0.00012, 3)
        car(-0.002, -0.012, level + 0.0005, 0, length=0.006)
        car(0.002, 0.014, level + 0.0005, BACK, length=0.006)
    for x, y in ((-0.022, -0.012), (0.018, 0.012)):
        with at(x, y, 0.002, 0.6):
            loft(WHITE, [[(px * g, py * g, z) for px, py in ((-0.0012, -0.003), (0.0012, -0.003), (0.0014, 0.002), (0, 0.0042), (-0.0014, 0.002))] for g, z in ((0.8, 0), (1, 0.0011))])
            block(TIMBER, 0.0014, 0.0022, 0.0009, 0, -0.0006, 0.0011)


def glory_hill():
    """Mendoza: the hill of glory with its road, and the liberators' monument on a pedestal of rock."""
    lot(GRASS)
    rng = sketch.rng
    levels = []
    for radius, z in ((0.042, 0.0008), (0.034, 0.0085), (0.0245, 0.0175), (0.0145, 0.0245), (0.0095, 0.0265)):
        levels.append([(math.cos(a) * radius * rng.uniform(0.93, 1.05), math.sin(a) * radius * rng.uniform(0.9, 1.02), z) for a in (i * math.tau / 20 for i in range(20))])
    for low, high, colour in zip(levels, levels[1:], (GRASS_DRY, SOIL, SOIL, STONE)):
        loft(colour, [low, high], FLAT, (False, colour is STONE), jitter=0.07)
    path = [(math.cos(-1.9 + i * 0.42) * (0.0405 - i * 0.00185), math.sin(-1.9 + i * 0.42) * (0.0395 - i * 0.0018), 0.003 + i * 0.00142) for i in range(17)]
    for a, b in zip(path, path[1:]):
        beam(PAVING, a, b, 0.0032, 0.0018)
    with at(0, 0, 0.0262):
        ball(GRANITE, 0.0088, (0, 0.001, 0.002), (1.1, 0.9, 0.8), 2, 0.1, 0.08, FLAT)
        block(GRANITE, 0.0095, 0.0075, 0.0105, 0, 0.001, 0.0045)
        for x, y in ((-0.0045, -0.0035), (0.0048, -0.003), (0, -0.0052)):
            box(BRONZE, (0.0018, 0.0046, 0.002), (x, y, 0.0088), (0.2, 0, x * 40), round_=0.0005)
            rod(BRONZE, (x, y, 0.0092), (x, y, 0.0128), 0.0007, 5, 0.0005)
        rod(BRONZE, (0, 0.001, 0.015), (0, 0.001, 0.0245), 0.0016, 6, 0.0009)
        ball(BRONZE, 0.001, (0, 0.001, 0.0256))
        for side in (-1, 1):
            slab(BRONZE, [(0, 0.0015, 0.0205), (side * 0.0074, 0.0025, 0.0262), (side * 0.0052, 0.0022, 0.0192), (0, 0.0015, 0.0178)][::side])
            slab(BRONZE, [(0, 0.0014, 0.0205), (side * 0.0074, 0.0024, 0.0262), (side * 0.0052, 0.0021, 0.0192), (0, 0.0014, 0.0178)][::-side])
        rod(BRONZE, (0.0006, 0.001, 0.0215), (0.0034, -0.0008, 0.0285), 0.0005, 4)
    for i in range(26):
        angle = i * 2.399963
        t = ((i + 0.5) / 26) ** 0.5
        reach = 0.018 + 0.026 * t
        z = max(0.001, 0.0225 - (reach - 0.0165) * 0.85)
        conifer(math.cos(angle) * reach, math.sin(angle) * reach, 0.0125, z - 0.001, 3, 6) if i % 3 else tree(math.cos(angle) * reach, math.sin(angle) * reach, 0.0115, z - 0.001)


def statue_hill():
    """Rio de Janeiro: the statue with open arms on its wooded peak."""
    lot(GRASS)
    levels = [[(math.cos(a) * r * sketch.rng.uniform(0.92, 1.05), math.sin(a) * r * sketch.rng.uniform(0.9, 1.05), z) for a in (i * math.tau / 18 for i in range(18))]
              for r, z in ((0.043, 0.0008), (0.034, 0.014), (0.025, 0.032), (0.0145, 0.052), (0.0065, 0.062))]
    for low, high, colour in zip(levels, levels[1:], (LEAF_DARK, LEAF_DARK, GRANITE, GRANITE)):
        loft(colour, [low, high], FLAT, (False, high is levels[-1]), jitter=0.09)
    with at(0, 0, 0.0615):
        block(STONE, 0.006, 0.005, 0.0055)
        lathe(WHITE, [(0.0022, 0), (0.0018, 0.008), (0.0021, 0.0125), (0.0008, 0.0155)], z=0.0055, sides=8)
        ball(WHITE, 0.0012, (0, 0, 0.0222))
        for side in (-1, 1):
            rod(WHITE, (side * 0.001, 0, 0.0178), (side * 0.0105, 0, 0.0184), 0.0012, 6, 0.0007)
    for i in range(24):
        angle, t = i * 2.399963, (i + 0.5) / 24
        reach = 0.0225 + 0.02 * math.sqrt(t)
        z = 0.037 - (reach - 0.0225) * 1.75
        tree(math.cos(angle) * reach, math.sin(angle) * reach, 0.0125, max(z, 0.0015) - 0.002, LEAF_DARK if i % 2 else LEAF, 1.3)


def twin_congress():
    """Brasilia: two slender office slabs between a dome and a bowl on a long white platform."""
    lot(GRASS)
    deck(WATER, 0.08, 0.018, 0.0018, 0, 0.033)
    with at(0, -0.002, 0.0015):
        block(WHITE, 0.084, 0.026, 0.0062)
        windows(0.082, 0.0062, 0, -0.013, 0, FRONT, 16, 1, (0.84, 0.62), colour=GLASS_DARK)
        dome(WHITE, 0.0112, 0.0072, -0.0265, 0, 0.0062, 20, 4)
        lathe(WHITE, [(0.006, 0), (0.0105, 0.0026), (0.0138, 0.0068)], 0.0245, 0, 0.0062, 20, SMOOTH)
        for x in (-0.0036, 0.0036):
            with at(x, 0.0085):
                block(WHITE, 0.0036, 0.0165, 0.074)
                windows(0.0165, 0.072, 0.0018 if x > 0 else -0.0018, 0, 0.001, RIGHT if x > 0 else LEFT, 1, 18, (0.94, 0.7), colour=CURTAIN_GREEN)
        box(WHITE, (0.0045, 0.006, 0.0016), (0, 0.0085, 0.04))
        with detail():
            box(CONCRETE, (0.0125, 0.034, 0.0008), (0, -0.028, 0.0046), (0.17, 0, 0))
    for i in range(8):
        palm(-0.04 + i * 0.0114, -0.04, 0.014, 0.0015)


def harbour_tower():
    """Montevideo: the eclectic tower of the main square, all turrets and a stepped crown, over its arcades."""
    lot()
    stone = (0.78, 0.70, 0.58)
    with at(0, 0.008, 0.0015):
        block(stone, 0.05, 0.04, 0.0385)
        all_around(0.05, 0.04, 0.0325, z=0.006, columns=(10, 8), floors=6, fill=(0.46, 0.62))
        arches(STEEL_DARK, 8, 0.049, 0.0058, 0, -0.02, 0.0003, fill=0.7)
        parapet(CREAM, 0.0512, 0.0412, 0.0385)
        for sx in (-1, 1):
            for sy in (-1, 1):
                lathe(stone, [(0.0036, 0), (0.0036, 0.0085), (0.0042, 0.009), (0.0024, 0.0125), (0.0003, 0.0165)], sx * 0.0225, sy * 0.0175, 0.0385, 10)
        block(stone, 0.0195, 0.0195, 0.0405, 0, -0.006, 0.0385)
        with at(0, -0.006):
            all_around(0.0195, 0.0195, 0.0385, z=0.039, columns=(4, 4), floors=7, fill=(0.46, 0.62))
            box(CREAM, (0.0225, 0.0225, 0.0013), (0, 0, 0.0785))
            for sx in (-1, 1):
                for sy in (-1, 1):
                    lathe(stone, [(0.0026, 0), (0.0026, 0.0058), (0.0002, 0.0112)], sx * 0.0088, sy * 0.0088, 0.0788, 8)
            lathe(stone, [(0.0072, 0), (0.0072, 0.0088), (0.0082, 0.0094), (0.0056, 0.0155), (0.0032, 0.0175), (0.0032, 0.0225), (0.0002, 0.0315)], z=0.0788, sides=12)
    deck(GRASS, 0.07, 0.016, 0.0018, 0, -0.034)
    for i in range(7):
        palm(-0.036 + i * 0.012, -0.034, 0.017, 0.0015)


MODELS = (flag_monument, independence_house, civic_centre, lighthouse, casino, city_arch, hanging_bridge, glory_hill, statue_hill, twin_congress, harbour_tower)
