"""Warships at the waterline. They all face -Y, and the sea is at height zero."""
import math

from .common import *  # noqa: F403
from .harbour import section
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

NAVY = (0.56, 0.60, 0.63)
NAVY_LIGHT = (0.66, 0.70, 0.72)
NAVY_DECK = (0.36, 0.39, 0.42)
HULL_BLACK = (0.13, 0.14, 0.16)
CASING = (0.20, 0.21, 0.23)
FOAM = (0.86, 0.92, 0.94)


def house_ring(half, front, back, height, lean, rake, t, grow=0.0):
    """Outline at fraction `t` of a deckhouse whose sides lean in, as they do on ships built to hide from radar."""
    x, y0, y1 = half - lean * t + grow, front + rake * t - grow, back - rake * 0.4 * t + grow
    return [(-x, y1, height * t), (-x, y0, height * t), (x, y0, height * t), (x, y1, height * t)]


def deckhouse(colour, half, front, back, z, height, lean=0.002, rake=0.004, glass=None):
    """A sloped block; `glass` is the (from, to) fractions of its height that the windows band takes."""
    shape = (half, front, back, height, lean, rake)
    with at(0, 0, z):
        loft(colour, [house_ring(*shape, t) for t in (0, 1)], jitter=0.02)
        if glass:
            loft(GLASS, [house_ring(*shape, t, PROUD) for t in glass], caps=(False, False), jitter=0.04)


def destroyer():
    """Guided-missile destroyer: clipper bow, sloped grey superstructure, one mast, a bow gun and a helideck."""
    stations = [(0.098, 0.0098, 0.002, 0.0112, 0.86), (0.07, 0.0118, 0.0, 0.0112, 0.92), (0.0, 0.0124, 0.0, 0.0118, 0.94),
                (-0.045, 0.0106, 0.0, 0.0134, 0.78), (-0.075, 0.0064, 0.0, 0.0154, 0.52), (-0.102, 0.0008, 0.003, 0.018, 0.4)]
    rings = [section(*station) for station in stations]
    loft(NAVY, rings, 40, closed=False, jitter=0.02)
    loft(HULL_BLACK, [[(x * 1.014, y, min(z, 0.0036)) for x, y, z in points] for points in rings], 40, (False, False), closed=False)
    for (y0, half0, _, top0, _), (y1, half1, _, top1, _) in zip(stations, stations[1:]):
        slab(NAVY_DECK, [(-half0, y0, top0 - 0.0005), (-half1, y1, top1 - 0.0005), (half1, y1, top1 - 0.0005), (half0, y0, top0 - 0.0005)])
        for side in (-1, 1):
            beam(NAVY_LIGHT, (side * half0, y0, top0), (side * half1, y1, top1), 0.0006)
    superstructure()
    foredeck()
    helideck()


def superstructure():
    deckhouse(NAVY_LIGHT, 0.0108, -0.041, 0.002, 0.0118, 0.0082, rake=0.005)
    deckhouse(NAVY_LIGHT, 0.0092, -0.0335, -0.008, 0.02, 0.0066, glass=(0.45, 0.8))
    deckhouse(NAVY, 0.0052, -0.024, -0.0115, 0.0266, 0.0135, 0.0032, 0.0045)
    ball(WHITE, 0.0026, (0, -0.0165, 0.0415), subdivisions=1)
    box(NAVY_DECK, (0.017, 0.0009, 0.0009), (0, -0.0155, 0.036))
    rod(NAVY_DECK, (0, -0.0135, 0.039), (0, -0.0125, 0.055), 0.0005, 5)
    deckhouse(NAVY_LIGHT, 0.0088, 0.0155, 0.0335, 0.0112, 0.0062)
    deckhouse(NAVY, 0.0055, 0.018, 0.031, 0.0174, 0.0092, 0.0014, 0.004)
    deckhouse(BLACK, 0.0038, 0.0226, 0.0288, 0.0264, 0.0015, 0.0004, 0.0008)
    for side in (-1, 1):
        for i in range(2):
            rod(NAVY_DECK, (side * -0.0035, 0.0055 + i * 0.0045, 0.0135), (side * 0.0088, 0.0055 + i * 0.0045, 0.0172), 0.0016, 6)
    with detail():
        for side in (-1, 1):
            box(ORANGE, (0.0018, 0.009, 0.0018), (side * 0.0102, 0.0245, 0.0128), round_=0.0005)
            pane(NAVY_DECK, 0.0046, 0.0052, (side * 0.0021, -0.0222, 0.0335), sheen=0)
            rod(NAVY_DECK, (side * 0.0075, -0.0155, 0.036), (side * 0.0075, -0.0155, 0.0405), 0.0003, 3)
            for i in range(5):
                box(NAVY_DECK, (0.0004, 0.0024, 0.0016), (side * 0.0101, -0.029 + i * 0.006, 0.0158))


def foredeck():
    with at(0, -0.066, 0.0138):
        cylinder(NAVY, 0.0045, 0.0014, (0, 0, 0.0007), 12)
        turret = ((0.0034, 0.0044, -0.0042, 0.0012), (0.0032, 0.0042, -0.0032, 0.0042), (0.0018, 0.003, -0.0004, 0.0062))
        loft(NAVY_LIGHT, [[(-x, back, z), (-x, front, z), (x, front, z), (x, back, z)] for x, back, front, z in turret])
        rod(NAVY_DECK, (0, -0.003, 0.0036), (0, -0.0175, 0.0056), 0.0007, 6)
    box(NAVY_LIGHT, (0.0115, 0.0098, 0.0012), (0, -0.0505, 0.0142))
    with detail():
        for column in range(4):
            for row in range(3):
                box(NAVY_DECK, (0.0021, 0.0024, 0.0004), (-0.0039 + column * 0.0026, -0.0535 + row * 0.003, 0.0149))
        for side in (-1, 1):
            rod(BLACK, (side * 0.0012, -0.082, 0.0162), (side * 0.0012, -0.092, 0.0172), 0.0004, 4)


def helideck():
    deckhouse(NAVY_LIGHT, 0.0104, 0.0375, 0.0605, 0.0112, 0.0092, rake=0.002)
    pane(NAVY_DECK, 0.0125, 0.0068, (0, 0.0606, 0.0148), BACK, sheen=0)
    lathe(WHITE, [(0.0022, 0), (0.002, 0.0026), (0.0016, 0.0046), (0.0004, 0.0056)], 0, 0.047, 0.0204, 8)
    deck(CASING, 0.0186, 0.0335, 0.0112, 0, 0.0795)
    outer, inner = ring(0.0072, 20), ring(0.0063, 20)
    for i in range(20):
        j = (i + 1) % 20
        slab(WHITE, [(x, 0.0795 + y, 0.0114) for x, y in (inner[i], outer[i], outer[j], inner[j])], jitter=0)
    for x in (-0.0021, 0.0021):
        deck(WHITE, 0.0011, 0.0066, 0.0114, x, 0.0795)
    deck(WHITE, 0.0034, 0.0011, 0.0114, 0, 0.0795)
    rod(STEEL, (0, 0.0972, 0.0108), (0, 0.0985, 0.0205), 0.0005, 5)
    flag(0, 0.0982, 0.0142, 0.0095, 0.006, turn=RIGHT)


def submarine():
    """Attack submarine on the surface: a long black back, a tall sail and white water where the hull meets the sea."""
    axis = 0.001
    stations = ((0.079, 0.001), (0.066, 0.0042), (0.045, 0.0078), (0.018, 0.0096), (-0.052, 0.0096), (-0.067, 0.0086), (-0.0755, 0.0062), (-0.08, 0.0022))
    angles = [math.radians(-14 + i * 208 / 11) for i in range(12)]
    loft(HULL_BLACK, [[(math.cos(a) * r, y, axis + math.sin(a) * r) for a in angles] for y, r in stations], 60, jitter=0.02)
    with at(0, 0, axis + 0.0088):
        outline = [(-0.0012, 0.046), (-0.0038, 0.036), (-0.0038, -0.056), (-0.0016, -0.066), (0.0016, -0.066), (0.0038, -0.056), (0.0038, 0.036), (0.0012, 0.046)]
        prism(CASING, outline, 0.0014)
    foil(HULL_BLACK, -0.0305, 0.03, 0.0034, 0.0098, 0.0275)
    foil(CASING, -0.028, 0.0235, 0.0024, 0.0273, 0.0282)
    foil(HULL_BLACK, 0.0605, 0.013, 0.001, 0.0, 0.0135)
    box(HULL_BLACK, (0.028, 0.0072, 0.0011), (0, -0.0205, 0.0205), jitter=0.02)
    for y, height, radius in ((-0.0195, 0.0425, 0.0005), (-0.0155, 0.038, 0.0007), (-0.0105, 0.0345, 0.0005)):
        rod(STEEL_DARK, (0, y, 0.027), (0, y, height), radius, 5)
    box(STEEL_DARK, (0.0058, 0.0012, 0.0014), (0, -0.0155, 0.0385))
    with detail():
        pane(GLASS, 0.0022, 0.0016, (0, -0.0302, 0.0245))
        for y in (-0.047, 0.012, 0.03):
            cylinder(HULL_BLACK, 0.002, 0.0005, (0, y, axis + 0.0104), 10)
        for side in (-1, 1):
            for i in range(12):
                box(BLACK, (0.0004, 0.0024, 0.0006), (side * 0.0039, -0.05 + i * 0.0072, axis + 0.0095))
    white_water(stations)


def foil(colour, front, chord, half, low, top):
    """An upright fin with a rounded nose and a sharp tail, a little narrower at the top."""
    outline = [(0, 0), (0.55, 0.06), (1, 0.28), (0.85, 0.6), (0, 1), (-0.85, 0.6), (-1, 0.28), (-0.55, 0.06)]
    loft(colour, [[(x * half * s, front + chord * (y * s + (1 - s) * 0.6), z) for x, y in outline] for s, z in ((1, low), (0.9, top))], 50, jitter=0.02)


def white_water(stations):
    """Foam hugging the hull, wider at the bow, and the wake it leaves behind."""
    shore = [(r, y) for y, r in stations][::-1]
    points = []
    for (r0, y0), (r1, y1) in zip(shore, shore[1:]):
        steps = max(1, round((y1 - y0) / 0.008))
        points += [(r0 + (r1 - r0) * i / steps, y0 + (y1 - y0) * i / steps) for i in range(steps)]
    for side in (-1, 1):
        inner = [(side * x * 0.96, y, 0.0008) for x, y in points]
        outer = [(side * (x + foam_width(i, y)), y + 0.001, 0.0004) for i, (x, y) in enumerate(points)]
        for i in range(len(points) - 1):
            corners = [inner[i], outer[i], outer[i + 1], inner[i + 1]]
            slab(FOAM, corners if side > 0 else corners[::-1], jitter=0.05)
    bow = shore[0][1]
    trail = [(0.003, 0.0745), (0.0046, 0.081), (0.0038, 0.088), (0.0044, 0.094), (0.002, 0.101)]
    for (x0, y0), (x1, y1) in zip(trail, trail[1:]):
        slab(FOAM, [(-x0, y0, 0.0005), (x0, y0, 0.0005), (x1, y1, 0.0004), (-x1, y1, 0.0004)], jitter=0.05)
    slab(FOAM, [(-0.0052, bow + 0.001, 0.0005), (0, bow - 0.0042, 0.0004), (0.0052, bow + 0.001, 0.0005)], jitter=0.02)


def foam_width(index, y):
    return 0.0021 + 0.0011 * math.sin(index * 2.3) + 0.0022 * max(0, -y / 0.08) ** 2


MODELS = (destroyer, submarine)
