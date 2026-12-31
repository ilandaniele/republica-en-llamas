"""Football grounds, each of another shape. They stand on a lot of their own, larger than a city block."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

LOT = 0.15
SIDES = 36
PITCH = (0.066, 0.046)


def oval(rx, ry, z, power=0.62):
    """A ring between an ellipse (power 1) and a rectangle (power 0)."""
    return [
        (math.copysign(abs(math.cos(a)) ** power, math.cos(a)) * rx, math.copysign(abs(math.sin(a)) ** power, math.sin(a)) * ry, z)
        for a in (i * math.tau / SIDES for i in range(SIDES))
    ]


def skins(rings, colours, smooth=40):
    """Skins each pair of rings in its own colour: a wall going up, terraces going down and in."""
    for low, high, colour in zip(rings, rings[1:], colours):
        loft(colour, [low, high], smooth, (False, False), jitter=0.04)


def between(ring_, other, t):
    """The ring that is `t` of the way from one to another."""
    return [tuple(a + (b - a) * t for a, b in zip(p, q)) for p, q in zip(ring_, other)]


def seating(top, foot, colours, rows=3, aisle=3):
    """A bank of seats from its top ring down to its foot: rows of uneven colour cut by flights of steps."""
    edges = [between(top, foot, i / rows) for i in range(rows + 1)]
    for row in range(rows):
        loft(colours[row % len(colours)], [edges[row], edges[row + 1]], FLAT, (False, False), jitter=0.1)
    with detail():
        for i in range(0, len(top), aisle):
            j = (i + 1) % len(top)
            up = 0.00025
            quad = [between([top[i]], [top[j]], 0.0)[0], between([foot[i]], [foot[j]], 0.0)[0],
                    between([foot[i]], [foot[j]], 0.16)[0], between([top[i]], [top[j]], 0.16)[0]]
            slab(CONCRETE, [(x, y, z + up) for x, y, z in quad])


def openings(low, high, colour=STEEL_DARK, every=1, fill=(0.6, 0.7)):
    """Gates and galleries: a dark opening in each bay of a wall that goes from one ring up to another."""
    n = len(low)
    for i in range(0, n, every):
        j = (i + 1) % n
        across, up = (1 - fill[0]) / 2, (1 - fill[1]) / 2
        corner = lambda s, t: tuple(  # noqa: E731
            (low[i][k] * (1 - s) + low[j][k] * s) * (1 - t) + (high[i][k] * (1 - s) + high[j][k] * s) * t for k in range(3))
        quad = [corner(across, up), corner(1 - across, up), corner(1 - across, 1 - up), corner(across, 1 - up)]
        slab(colour, [(x * 1.006, y * 1.006, z) for x, y, z in quad], jitter=0.08)


def pitch(z=0.003, apron=GRASS, reach=(0.088, 0.064)):
    """Mown stripes, white lines and goals."""
    width, depth = PITCH
    if apron:
        deck(apron, *reach, z - 0.0003)
    for i in range(8):
        deck(TURF if i % 2 else TURF_LIGHT, width / 8 + 0.0001, depth + 0.003, z, width * ((i + 0.5) / 8 - 0.5))
    with detail():
        line = z + 0.0003
        for side in (-1, 1):
            deck(WHITE, width, 0.0005, line, 0, side * depth / 2)
            deck(WHITE, 0.0005, depth, line, side * width / 2)
            deck(WHITE, 0.0005, 0.022, line, side * (width / 2 - 0.0095))
            box(WHITE, (0.0005, 0.0056, 0.0018), (side * (width / 2 + 0.0004), 0, z + 0.0009))
        deck(WHITE, 0.0005, depth, line)
        torus(WHITE, 0.0066, 0.0002, (0, 0, line), segments=16, sides=3)


def floodlight(x, y, height=0.072):
    rod(STEEL, (x, y, 0), (x, y, height), 0.0009, 5, 0.0006)
    box(WHITE, (0.011, 0.0012, 0.0062), (x, y, height + 0.0015), (0.35 if y < 0 else -0.35, 0, math.copysign(0.5, x * y)))


def forecourt(trees):
    """Cars and trees around the ground."""
    for x, y in trees:
        tree(x, y, 0.015, 0.0015, spread=1.2)
    with detail():
        for i in range(9):
            car(-0.05 + i * 0.012, -0.0705, 0.0015, 0 if i % 2 else BACK, length=0.0062)


CORNERS = [(sx * x, sy * y) for sx in (-1, 1) for sy in (-1, 1) for x, y in ((0.069, 0.066), (0.058, 0.069), (0.07, 0.054))]


def stadium():
    """A steep blue and gold horseshoe closed by one tall straight stand of boxes, wedged among streets."""
    lot(PAVING, LOT)
    skins([oval(0.066, 0.052, 0.001), oval(0.068, 0.054, 0.02), oval(0.07, 0.056, 0.036)], (SEATS_GOLD, STADIUM_BLUE))
    tiers = [oval(0.07, 0.056, 0.036), oval(0.0625, 0.049, 0.0285), oval(0.061, 0.0475, 0.0255), oval(0.053, 0.0395, 0.0165),
             oval(0.0515, 0.038, 0.0135), oval(0.044, 0.0315, 0.003)]
    for tier, seats in ((0, STADIUM_BLUE), (2, SEATS_GOLD), (4, STADIUM_BLUE)):
        seating(tiers[tier], tiers[tier + 1], (seats,), 2)
    skins(tiers[1:3], (CONCRETE,))
    skins(tiers[3:5], (CONCRETE,))
    openings(oval(0.0662, 0.0522, 0.002), oval(0.0672, 0.0532, 0.012), fill=(0.42, 0.8))
    openings(oval(0.0682, 0.0542, 0.0215), oval(0.0692, 0.0552, 0.031), fill=(0.7, 0.42))
    pitch(apron=GRASS, reach=(0.094, 0.068))
    block(CONCRETE, 0.09, 0.012, 0.05, 0, 0.056)
    windows(0.09, 0.042, 0, 0.05, 0.007, FRONT, 12, 4, (0.8, 0.62))
    for floor in range(5):
        box(SEATS_GOLD if floor % 2 else STADIUM_BLUE, (0.091, 0.0135, 0.0014), (0, 0.0555, 0.007 + floor * 0.0105))
    box(WHITE, (0.094, 0.026, 0.0012), (0, 0.047, 0.054), (0.08, 0, 0))
    for i in range(24):
        angle = i * math.tau / 24
        if math.sin(angle) < 0.7:
            x = math.copysign(abs(math.cos(angle)) ** 0.62, math.cos(angle)) * 0.0685
            y = math.copysign(abs(math.sin(angle)) ** 0.62, math.sin(angle)) * 0.0545
            with detail():
                rod(WHITE, (x, y, 0), (x * 1.035, y * 1.035, 0.036), 0.0009, 4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            floodlight(sx * 0.064, sy * 0.05)
    forecourt(CORNERS[::2])


def open_bowl(seats, canopy):
    """A great open bowl round a running track: ribbed concrete outside, banded seats, a canopy over some of them."""
    lot(PAVING, LOT)
    bowl = lambda grow, z: oval(0.072 * grow, 0.064 * grow, z, 0.88)  # noqa: E731
    skins([bowl(0.93, 0.001), bowl(0.95, 0.012), bowl(1.0, 0.029)], (STONE, CONCRETE))
    seating(bowl(1.0, 0.029), bowl(0.87, 0.0205), (seats, WHITE, seats), 3)
    skins([bowl(0.87, 0.0205), bowl(0.86, 0.0165)], (CONCRETE,))
    openings(bowl(0.864, 0.0172), bowl(0.868, 0.0198), fill=(0.7, 0.8))
    seating(bowl(0.86, 0.0165), bowl(0.73, 0.008), (WHITE, seats, WHITE), 3)
    skins([bowl(0.73, 0.008), bowl(0.72, 0.004)], (CONCRETE,))
    openings(bowl(0.932, 0.0015), bowl(0.95, 0.011), fill=(0.62, 0.8))
    openings(bowl(0.96, 0.0145), bowl(0.99, 0.0265), fill=(0.66, 0.6))
    skins([bowl(0.72, 0.004), bowl(0.6, 0.0035)], (TRACK,))
    prism(GRASS, [(x, y) for x, y, _ in bowl(0.6, 0)], 0.0025, (0, 0, 0.0008))
    pitch(0.0036, None)
    for i in range(36):
        angle = i * math.tau / 36
        x, y = (math.copysign(abs(f(angle)) ** 0.88, f(angle)) for f in (math.cos, math.sin))
        beam(CONCRETE, (x * 0.069, y * 0.0612, 0.0), (x * 0.0735, y * 0.0652, 0.029), 0.0016, 0.0022)
    roof = [i for i in range(SIDES) if canopy[0] <= i <= canopy[1]]
    outer, inner = bowl(1.03, 0.041), bowl(0.8, 0.0365)
    for thick, order in ((0.0, 1), (0.0009, -1)):
        for a, b in zip(roof, roof[1:]):
            quad = [(*outer[a][:2], 0.041 - thick), (*outer[b][:2], 0.041 - thick), (*inner[b][:2], 0.0365 - thick), (*inner[a][:2], 0.0365 - thick)]
            slab(WHITE, quad[::order], jitter=0.015)
    with detail():
        for i in roof:
            rod(STEEL, (outer[i][0] * 0.97, outer[i][1] * 0.97, 0.028), outer[i], 0.0006, 4)
    for sx in (-1, 1):
        floodlight(sx * 0.066, -0.056, 0.066)
        floodlight(sx * 0.07, 0.05, 0.066)
    forecourt(CORNERS[::3])


def stadium_oval():
    """The great bowl in red and white, with one long canopy."""
    open_bowl(SEATS_RED, (4, 14))


def stadium_oval_sky():
    """The great bowl in sky blue and white, roofed most of the way round."""
    open_bowl(SEATS_SKY, (0, 24))


def stadium_roofed():
    """A new arena: a round pale skin of fins that floats over its glass foot, and a roof all round the pitch."""
    lot(PAVING, LOT)
    drum = lambda r, z: oval(r, r * 0.88, z, 0.84)  # noqa: E731
    skins([drum(0.062, 0.001), drum(0.062, 0.0085)], (GLASS,))
    skins([drum(0.0665, 0.0085), drum(0.071, 0.02), drum(0.0695, 0.037)], (WHITE, SAND))
    skins([drum(0.0695, 0.037), drum(0.066, 0.0405), drum(0.045, 0.0375)], (WHITE, ROOFING))
    skins([drum(0.045, 0.0375), drum(0.045, 0.0362)], (WHITE,))
    seating(drum(0.064, 0.034), drum(0.055, 0.0215), (SEATS_BLUE, SEATS_BLUE, WHITE), 3)
    skins([drum(0.055, 0.0215), drum(0.0535, 0.0185)], (WHITE,))
    seating(drum(0.0535, 0.0185), drum(0.0445, 0.0035), (SEATS_BLUE, WHITE, SEATS_BLUE), 3)
    prism(GRASS, [(x, y) for x, y, _ in drum(0.0447, 0)], 0.0018, (0, 0, 0.0008))
    pitch(apron=None)
    for i in range(48):
        angle = i * math.tau / 48
        x, y = (math.copysign(abs(f(angle)) ** 0.84, f(angle)) for f in (math.cos, math.sin))
        beam(GOLD if i % 6 == 0 else WHITE, (x * 0.0675, y * 0.0594, 0.0085), (x * 0.0712, y * 0.0627, 0.036), 0.0009, 0.0016)
        if i % 2 == 0:
            with detail():
                beam(STEEL, (x * 0.066, y * 0.0581, 0.0409), (x * 0.0455, y * 0.04, 0.0379), 0.0006, 0.0006)
    forecourt(CORNERS)


def twin_circles(radius, apart, z, wave=0.0):
    """Outline of two circles side by side that overlap; `wave` lifts every other point."""
    points = []
    for i in range(48):
        a = i * math.tau / 48
        reach = apart * abs(math.cos(a)) + math.sqrt(max(0.0, radius**2 - (apart * math.sin(a)) ** 2))
        points.append((math.cos(a) * reach, math.sin(a) * reach, z + (wave if i % 4 == 0 else 0)))
    return points


def stadium_domes():
    """Two overlapping circles under a white tent roof that rises in peaks around the open middle."""
    lot(PAVING, LOT)
    skins([twin_circles(0.054, 0.0165, 0.001), twin_circles(0.056, 0.0165, 0.02)], (BRICK,))
    seating(twin_circles(0.055, 0.0165, 0.02), twin_circles(0.0385, 0.0125, 0.0035), (SEATS_BLUE, WHITE, SEATS_BLUE, SEATS_BLUE), 4)
    prism(GRASS, [(x, y) for x, y, _ in twin_circles(0.0387, 0.0125, 0)], 0.0018, (0, 0, 0.0008))
    openings(twin_circles(0.0541, 0.0165, 0.002), twin_circles(0.0558, 0.0165, 0.018), GLASS, 2, (0.55, 0.75))
    peaks = [twin_circles(0.0575, 0.0165, 0.0225), twin_circles(0.05, 0.016, 0.032, 0.012), twin_circles(0.0415, 0.0145, 0.0305, 0.003)]
    skins(peaks, (MEMBRANE, MEMBRANE), 25)
    skins([[(x, y, z - 0.0007) for x, y, z in ring_] for ring_ in peaks[::-1]], (MEMBRANE, MEMBRANE), 25)
    pitch(apron=None)
    masts = twin_circles(0.0505, 0.016, 0.0)
    for i in range(0, 48, 4):
        x, y, _ = masts[i]
        rod(WHITE, (x, y, 0.02), (x, y, 0.05), 0.0009, 5, 0.0005)
        with detail():
            rod(STEEL, (x, y, 0.0495), (x * 1.14, y * 1.14, 0.0235), 0.0003, 3)
    for i in range(24):
        x, y, _ = twin_circles(0.0562, 0.0165, 0.0)[i * 2]
        block(CREAM, 0.0016, 0.0016, 0.0205, x, y)
    forecourt(CORNERS)


def stand(width, depth, height, seats, roofed=False):
    """A straight bank of terraces facing +Y from the origin, open underneath."""
    side_profile(CONCRETE, [(-depth, 0), (-depth + 0.002, 0), (0, 0.002), (0, 0.0035), (-depth, height)], width)
    rows = 4
    for row in range(rows):
        near, far = row / rows, (row + 0.86) / rows
        level = lambda t: 0.0036 + (height - 0.0035) * t  # noqa: E731
        slab(seats[row % len(seats)], [(-width / 2, -depth * near, level(near)), (-width / 2, -depth * far, level(far)),
                                       (width / 2, -depth * far, level(far)), (width / 2, -depth * near, level(near))][::-1])
    windows(width, height * 0.7, 0, -depth, 0.001, FRONT, round(width / 0.007), 1, (0.55, 0.6), colour=STEEL_DARK)
    if roofed:
        box(ZINC, (width * 1.02, depth * 0.95, 0.0009), (0, -depth * 0.56, height + 0.0105), (0.14, 0, 0))
        for i in range(6):
            x = width * (i / 5 - 0.5) * 0.96
            rod(STEEL, (x, -depth * 0.96, height * 0.9), (x, -depth * 0.96, height + 0.009), 0.0006, 4)


def stadium_stands():
    """The old neighbourhood ground: four separate banks of terraces, tall lamps and eucalyptus behind the goals."""
    lot(GRASS, LOT)
    deck(PAVING, 0.146, 0.012, 0.0017, 0, -0.0665)
    pitch(0.0032, GRASS_DRY, (0.08, 0.058))
    for turn, width, reach, depth, height, seats, roofed in (
        (BACK, 0.074, 0.031, 0.021, 0.021, (SEATS_RED, CONCRETE), True),
        (FRONT, 0.066, 0.031, 0.015, 0.013, (CONCRETE, STONE), False),
        (RIGHT, 0.046, 0.043, 0.019, 0.017, (CONCRETE, SEATS_RED), False),
        (LEFT, 0.046, 0.043, 0.013, 0.01, (STONE, CONCRETE), False),
    ):
        with at(0, 0, 0.001, turn):
            with at(0, -reach):
                stand(width, depth, height, seats, roofed)
    for sx in (-1, 1):
        for sy in (-1, 1):
            floodlight(sx * 0.049, sy * 0.041, 0.055)
        for i in range(5):
            tree(sx * 0.0695, -0.045 + i * 0.024, 0.019 + i % 2 * 0.003, 0.001, spread=1.1)
    for i in range(6):
        tree(-0.055 + i * 0.022, 0.0685, 0.018 + i % 3 * 0.002, 0.001, spread=1.1)
    with detail():
        for i in range(10):
            car(-0.056 + i * 0.0125, -0.066, 0.0018, BACK if i % 3 else 0, length=0.0062)


MODELS = (stadium, stadium_oval, stadium_oval_sky, stadium_roofed, stadium_domes, stadium_stands)
