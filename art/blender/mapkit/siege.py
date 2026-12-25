"""What a war leaves on the map: the camp of a besieging force and a bombed city block."""
import math

from .blocks import FLOOR, LOT, STOREY
from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403
from .vehicles import cab, wheel

CANVAS = (0.56, 0.54, 0.38)
CANVAS_DARK = (0.42, 0.42, 0.29)
SACK = (0.70, 0.62, 0.45)
CHARRED = (0.17, 0.16, 0.155)
SCORCHED = (0.27, 0.25, 0.23)
DUST = (0.58, 0.55, 0.50)
RUST = (0.42, 0.25, 0.17)


def patch(colour, reach_x, reach_y, z, wobble=0.12, points=18, thickness=None, x=0, y=0):
    """An irregular stain or worn patch of ground; `thickness` gives it an edge down to `z`."""
    outline = [
        (x + math.cos(a) * reach_x * wave, y + math.sin(a) * reach_y * wave)
        for a in (i * math.tau / points for i in range(points))
        for wave in (1 + wobble * math.sin(a * 5 + x * 90 + 0.7) + wobble * 0.6 * math.sin(a * 3 + 2),)
    ]
    if thickness:
        prism(colour, outline, thickness, (0, 0, z))
    else:
        slab(colour, [(px, py, z) for px, py in outline])


def scatter(count, reach_x, reach_y, colours, size=0.0022, x=0, y=0, z=0.0):
    """Broken masonry thrown about a spot, thicker toward its middle."""
    for i in range(count):
        angle, reach = i * 2.399963, math.sqrt((i + 0.5) / count)
        edge = size * (0.6 + (i * 7 % 5) * 0.2)
        box(colours[i % len(colours)], (edge * 1.5, edge, edge * 0.8), (x + math.cos(angle) * reach * reach_x, y + math.sin(angle) * reach * reach_y, z + edge * 0.3),
            (0.3 * math.sin(i), 0.35 * math.cos(i * 3), angle), jitter=0.1)


def tent(colour, width=0.036, length=0.044, height=0.026):
    """Army ridge tent: low walls, a sagging ridge and an open door toward -Y."""
    half, eave = width / 2, height * 0.34
    rings = []
    for t in (1, 0.5, 0):
        sag = 0.0012 * (1 - abs(2 * t - 1))
        rings.append([(x, length * (t - 0.5), z) for x, z in ((-half * 0.92, 0), (half * 0.92, 0), (half, eave), (0, height - sag), (-half, eave))])
    loft(colour, rings, jitter=0.04)
    front = -length / 2 - PROUD
    slab(BLACK, [(-width * 0.17, front, 0.0004), (width * 0.17, front, 0.0004), (0, front, height * 0.84)], jitter=0)
    with detail():
        for side in (-1, 1):
            flap = [(side * width * 0.17, front, 0.0004), (side * width * 0.34, front - 0.005, 0.0004), (0, front - 0.0004, height * 0.86)]
            slab(CANVAS_DARK, flap if side > 0 else flap[::-1])
            for y in (-0.42, 0, 0.42):
                rod(SAND, (side * half, y * length, eave), (side * (half + 0.007), y * length, 0), 0.00025, 3)
        rod(TIMBER, (0, front, height - 0.001), (0, front, height + 0.003), 0.0006, 4)


def sandbags(length, rows, bags):
    """A sandbag wall along X, each course laid over the joints of the one below."""
    pitch = length / bags
    for row in range(rows):
        for i in range(bags - row % 2):
            x = (i + 0.5 + (row % 2) * 0.5) * pitch - length / 2
            box(SACK, (pitch * 1.02, 0.0062, 0.0036), (x, 0, 0.0017 + row * 0.0031), (0, 0, 0.12 * math.sin(i * 3 + row)), round_=0.0011, jitter=0.08)


def crate(x, y, z, size, turn=0.0, colour=OLIVE_DARK):
    with at(x, y, z, turn):
        block(colour, size * 1.5, size, size * 0.8, jitter=0.06)
        with detail():
            for px in (-0.5, 0.5):
                box(TIMBER, (size * 0.12, size * 1.04, size * 0.84), (px * size, 0, size * 0.4))


def campfire():
    for i in range(8):
        angle = i * math.tau / 8
        ball(STONE_DARK, 0.0019, (math.cos(angle) * 0.0072, math.sin(angle) * 0.0072, 0.0012), (1.2, 1, 0.8), 0, 0.1)
    for i in range(4):
        angle = i * math.pi / 4 + 0.3
        rod(LOG_DARK, (math.cos(angle) * 0.0056, math.sin(angle) * 0.0056, 0.001), (-math.cos(angle) * 0.0018, -math.sin(angle) * 0.0018, 0.0052), 0.0009, 5)
    for x, y, radius, height, colour in ((0, 0, 0.0036, 0.0125, ORANGE), (0.0019, -0.0012, 0.0023, 0.0085, YELLOW), (-0.0021, 0.0004, 0.002, 0.0072, (1.0, 0.62, 0.16))):
        lathe(colour, [(radius * 0.7, 0.001), (radius, height * 0.28), (radius * 0.45, height * 0.68), (0.0001, height)], x, y, 0, 6, SMOOTH, jitter=0.02)


def army_truck():
    """Canvas-backed supply truck."""
    for y in (-0.024, 0.0125, 0.0265):
        for side in (-1, 1):
            wheel(side * 0.0142, y, 0.0066, 0.005)
    side_profile(OLIVE, [(-0.039, 0.0068), (-0.0085, 0.0068), (-0.0085, 0.0185), (-0.022, 0.0185), (-0.0375, 0.0165), (-0.039, 0.0145)], 0.0278)
    cab(OLIVE, [(-0.0235, 0.0185), (-0.0085, 0.0185), (-0.0085, 0.0278), (-0.0185, 0.0278)], 0.025, 0.0258, (-0.0195, -0.0078, 0.0281))
    box(OLIVE, (0.0288, 0.043, 0.0064), (0, 0.0148, 0.0132))
    arch_ = [(math.cos(i * math.pi / 6) * 0.0138, 0.0236 + math.sin(i * math.pi / 6) ** 0.7 * 0.0078) for i in range(7)]
    loft(CANVAS_DARK, [[(x, y, z) for x, z in arch_] + [(-0.0138, y, 0.0164), (0.0138, y, 0.0164)] for y in (0.0362, -0.0062)], 40)
    with detail():
        box(BLACK, (0.021, 0.0012, 0.005), (0, -0.0392, 0.0115))
        for side in (-1, 1):
            pane(YELLOW, 0.0032, 0.003, (side * 0.0112, -0.0393, 0.0148), sheen=0.3)


def siege_camp():
    """The camp of a besieging force: three tents, a truck, crates and a fire behind a bend of sandbags."""
    patch(SOIL, 0.086, 0.066, -0.0012, 0.07, 24, 0.002)
    patch((0.50, 0.42, 0.30), 0.03, 0.022, 0.001, y=-0.012)
    for x, y, turn, colour in ((-0.047, 0.012, 0.75, CANVAS), (-0.008, 0.032, 0.08, CANVAS_DARK), (0.034, 0.028, -0.42, CANVAS)):
        with at(x, y, 0.0008, turn):
            tent(colour)
    with at(0.05, -0.016, 0.0008, 0.5, 0.92):
        army_truck()
    for x, y, turn in ((-0.036, -0.04, -0.5), (-0.003, -0.05, 0.0)):
        with at(x, y, 0.0008, turn):
            sandbags(0.032, 3, 5)
    with at(-0.002, -0.014, 0.0008):
        campfire()
        with detail():
            for angle in (0.6, 2.6):
                x, y = math.cos(angle) * 0.015, math.sin(angle) * 0.013
                rod(LOG, (x - y * 0.35, y + x * 0.35, 0.0016), (x + y * 0.35, y - x * 0.35, 0.0016), 0.0016, 6)
    for x, y, z, size, turn in ((0.021, -0.034, 0.0008, 0.0078, 0.3), (0.0245, -0.0345, 0.007, 0.0066, 0.1), (0.018, -0.0445, 0.0008, 0.0064, -0.2)):
        crate(x, y, z, size, turn)
    for x, y in ((-0.026, -0.021), (-0.0215, -0.025)):
        lathe(OLIVE, [(0.0032, 0), (0.0032, 0.0085)], x, y, 0.0008, 10, 50)


def bomb_site():
    """A city block after an air raid: a torn-open building, heaps of rubble, scorched ground and a burnt car."""
    lot()
    patch(DUST, 0.041, 0.039, FLOOR + 0.0002, 0.05)
    patch(SCORCHED, 0.03, 0.021, FLOOR + 0.0005, 0.16, x=0.008, y=-0.014)
    patch(CHARRED, 0.014, 0.0105, FLOOR + 0.0008, 0.2, x=0.01, y=-0.016)
    with at(-0.0125, 0.0215, FLOOR):
        torn_building()
    with at(-0.031, -0.0245, FLOOR):
        gutted_house()
    heap(0.024, 0.022, 0.018, 0.0095)
    heap(0.004, 0.0, 0.013, 0.0045)
    scatter(30, 0.034, 0.03, (CONCRETE, STONE, BRICK, STONE_DARK, STUCCO), 0.0026, 0.008, -0.006, FLOOR)
    with at(0.024, -0.034, FLOOR, 1.9):
        burnt_car()
    with detail():
        scatter(46, 0.042, 0.041, (STONE, BRICK, CHARRED, CONCRETE), 0.0014, 0, -0.002, FLOOR)
        rod(STEEL_DARK, (0.041, -0.006, FLOOR), (0.0405, -0.006, 0.011), 0.0005, 5)
        rod(STEEL_DARK, (0.0405, -0.006, 0.011), (0.034, -0.012, 0.0165), 0.0005, 5)


#: How far each floor of the torn building still reaches to the right, from the ground up, and its bays that keep a front wall.
TORN = ((0.05, 3), (0.046, 3), (0.036, 2), (0.031, 2), (0.021, 1))
BAY = 0.0115


def torn_building():
    """Five storeys with one side blown off: bare floors, columns, painted rooms and what is left of the front."""
    depth, left = 0.029, -0.026
    storey = STOREY * 1.12
    rooms = ((0.78, 0.66, 0.52), (0.56, 0.68, 0.70), STUCCO, (0.80, 0.62, 0.56), CREAM)
    for floor, (reach, bays) in enumerate(TORN):
        z = floor * storey
        above = TORN[floor + 1][0] if floor + 1 < len(TORN) else reach * 0.72
        with at(left, 0, z):
            broken_floor(above, depth, storey, floor)
            box(rooms[floor], (reach * 0.94, 0.0011, storey), (reach * 0.47, depth / 2 - 0.0006, storey / 2))
            box(BRICK, (0.0011, depth, storey), (0.0006, 0, storey / 2), jitter=0.05)
            for i in range(1, int(reach / BAY) + 1):
                box(CONCRETE, (0.0014, 0.0014, storey), (i * BAY, -depth / 2 + 0.0012, storey / 2))
            box(rooms[(floor + 2) % 5], (0.0007, depth * 0.62, storey), (BAY * bays, depth * 0.17, storey / 2))
            for bay in range(bays):
                front_bay(bay * BAY, -depth / 2, storey, black=(floor + bay) % 3 == 1)
            with detail():
                windows(reach * 0.94, storey, reach * 0.47, depth / 2, 0, BACK, 4, 1, (0.45, 0.5), BLACK)


def broken_floor(reach, depth, z, seed):
    """A concrete slab with a ragged edge and its bent steel."""
    edge = [(reach + 0.0035 * math.sin(i * 2.1 + seed * 1.7), depth * (i / 5 - 0.5)) for i in range(6)]
    prism(CONCRETE, [(0, -depth / 2), *edge, (0, depth / 2)], 0.0011, (0, 0, z - 0.0011))
    # A fine top keeps the baked shadows at the walls instead of smearing them over the whole floor.
    shares = (0.004, 0.12, 0.5, 0.88, 0.998)
    top = [(x * share, y, z + 0.0002) for x, y in edge for share in shares]
    n = len(shares)
    emit(top, [(r * n + c, r * n + c + 1, (r + 1) * n + c + 1, (r + 1) * n + c) for r in range(len(edge) - 1) for c in range(n - 1)], DUST, SMOOTH)
    with detail():
        for x, y in edge[1:5]:
            rod(RUST, (x - 0.001, y, z - 0.0005), (x + 0.0035, y + 0.0006, z - 0.0022), 0.0002, 3)


def front_bay(x, y, storey, black):
    """One bay of the street front round an empty window, sooty where the fire came out."""
    wall = (0.44, 0.41, 0.37) if black else STUCCO
    with at(x, y):
        box(wall, (BAY, 0.0012, storey * 0.36), (BAY / 2, 0, storey * 0.18), jitter=0.05)
        box(wall, (BAY, 0.0012, storey * 0.16), (BAY / 2, 0, storey * 0.92), jitter=0.05)
        for px in (0.14, 0.86):
            box(wall, (BAY * 0.28, 0.0012, storey * 0.5), (BAY * px, 0, storey * 0.6), jitter=0.05)


def gutted_house():
    """Roofless walls of a low house, burnt inside."""
    width, depth = 0.02, 0.022
    deck(CHARRED, width, depth, 0.0009)
    walls = (([(-0.01, 0), (0.01, 0), (0.01, 0.0048), (0.004, 0.0068), (0.001, 0.0035), (-0.005, 0.0074), (-0.01, 0.0066)], (0, -depth / 2 + 0.0012), FRONT, STUCCO),
             ([(-0.011, 0), (0.011, 0), (0.011, 0.0082), (0.004, 0.0088), (0.0, 0.0062), (-0.011, 0.0066)], (-width / 2, 0), LEFT, PAINTED_YELLOW),
             ([(-0.01, 0), (0.01, 0), (0.01, 0.0078), (0.002, 0.0092), (-0.01, 0.0045)], (0, depth / 2), BACK, STUCCO))
    for outline, (x, y), turn, colour in walls:
        prism(colour, outline, 0.0012, (x, y, 0), (RIGHT, 0, turn), jitter=0.05)
    pane(BLACK, 0.0036, 0.003, (-0.0056, -depth / 2 - PROUD, 0.0034), sheen=0)
    beam(CHARRED, (-0.009, 0.006, 0.0068), (0.007, -0.003, 0.001), 0.0011)
    beam(CHARRED, (-0.009, -0.002, 0.0066), (0.004, 0.008, 0.001), 0.0011)


def heap(x, y, radius, height):
    """A low uneven mound of rubble with slabs lying on it."""
    rings = []
    for share, rise in ((1, 0), (0.8, 0.5), (0.52, 0.8), (0.24, 0.95)):
        rings.append([(x + math.cos(a) * radius * share * (1 + 0.16 * math.sin(a * 4 + share * 9)), y + math.sin(a) * radius * share * (1 + 0.13 * math.sin(a * 3 + share * 7)),
                       FLOOR + height * rise * (1 + 0.22 * math.sin(a * 3 + share * 11))) for a in (i * math.tau / 11 for i in range(11))])
    loft(DUST, rings, caps=(False, True), jitter=0.12)
    for i in range(18):
        angle, share = i * 2.4, 0.12 + (i % 5) * 0.19
        size = radius * (0.14 + (i % 3) * 0.07)
        box((CONCRETE, BRICK, STONE_DARK, STUCCO)[i % 4], (size * 1.5, size, size * 0.3),
            (x + math.cos(angle) * radius * share, y + math.sin(angle) * radius * share, FLOOR + height * (1 - share ** 3) * 0.95 + size * 0.08),
            (0.32 * math.sin(i * 2), 0.32 * math.cos(i * 1.3), angle), jitter=0.08)


def burnt_car(length=0.0145):
    with at(scale=length):
        side_profile(RUST, [(-0.5, 0.06), (0.5, 0.06), (0.5, 0.25), (0.44, 0.31), (-0.28, 0.31), (-0.5, 0.23)], 0.42, jitter=0.1)
        side_profile(BLACK, [(-0.27, 0.31), (0.4, 0.31), (0.28, 0.44), (-0.1, 0.44)], 0.35)
        box(CHARRED, (0.36, 0.38, 0.03), (0, 0.09, 0.45), (0.05, 0.06, 0))
        for axle in (-0.3, 0.3):
            cylinder(BLACK, 0.085, 0.43, (0, axle, 0.085), 8, (0, RIGHT, 0))
        with detail():
            box(CHARRED, (0.38, 0.2, 0.02), (0, -0.4, 0.33), (-0.5, 0, 0))


def crater():
    """Where a whole city stood: a glassy bowl, a torn rim, rings of flattened blocks and a few stumps."""
    patch(SCORCHED, 0.125, 0.12, 0.0003, 0.07, 30, 0.0004)
    patch(CHARRED, 0.082, 0.079, 0.0009, 0.08, 26)
    bowl = []
    for radius, height in ((0.056, 0.0008), (0.044, 0.0085), (0.038, 0.0092), (0.026, 0.0035), (0.012, 0.0016), (0.001, 0.0014)):
        bowl.append([(math.cos(a) * radius * (1 + 0.06 * math.sin(a * 5 + radius * 60)), math.sin(a) * radius * (1 + 0.06 * math.sin(a * 5 + radius * 60)),
                      height * (1 + 0.24 * math.sin(a * 7 + 1.3) * (radius > 0.03))) for a in (i * math.tau / 30 for i in range(30))])
    loft((0.24, 0.21, 0.19), bowl, caps=(False, True), jitter=0.1)
    patch((0.36, 0.17, 0.09), 0.013, 0.012, 0.0024, 0.1)
    for i in range(34):
        angle, reach = i * 2.399963, 0.066 + (i % 6) * 0.0095
        width, tall = 0.008 + (i % 4) * 0.0022, 0.0022 + (i * 5 % 7) * 0.0011
        x, y = math.cos(angle) * reach, math.sin(angle) * reach
        box((STONE_DARK, CONCRETE, BRICK, CHARRED)[i % 4], (width, width * 0.7, tall), (x, y, tall * 0.45), (0.1 * math.sin(i), 0.12 * math.cos(i), angle), jitter=0.12)
    for i in range(7):
        angle, reach = 0.5 + i * 0.93, 0.094 + (i % 3) * 0.007
        with at(math.cos(angle) * reach, math.sin(angle) * reach, 0.0006, angle, 0.62 + (i % 3) * 0.16):
            gutted_house() if i % 2 else torn_building()
    scatter(60, 0.115, 0.11, (CONCRETE, STONE, BRICK, STONE_DARK, CHARRED), 0.0028)
    with detail():
        scatter(70, 0.118, 0.114, (STONE, BRICK, CHARRED, CONCRETE), 0.0016, 0.002)
        for i in range(9):
            angle, reach = i * 0.71, 0.08 + (i % 4) * 0.009
            x, y = math.cos(angle) * reach, math.sin(angle) * reach
            rod(RUST, (x, y, 0), (x + 0.004 * math.sin(i), y + 0.003, 0.013), 0.0005, 5)


MODELS = (siege_camp, bomb_site, crater)
