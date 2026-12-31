"""City blocks that tell one town from another: downtowns, housing estates, parks, works and railway yards."""
import math
from contextlib import nullcontext

from .blocks import FLATS, FLOOR, STOREY, around, finish_block, flat_roof, flats, garden, glass_tower, kerb_trees
from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

BALCONY = (0.90, 0.90, 0.88)


def point_tower(width, depth, floors, colour, trim=BALCONY):
    """A residential tower with balconies on every side."""
    height = floors * STOREY
    block(STONE_DARK, width * 0.86, depth * 0.86, STOREY)
    with at(0, 0, STOREY):
        block(colour, width, depth, height)
        all_around(width, depth, height, columns=(2, 2), floors=floors, fill=(0.7, 0.56))
        for floor in range(floors):
            block(trim, width * 1.17, depth * 0.62, 0.0016, 0, 0, STOREY * floor + 0.0003)
            with detail():
                box(trim, (width * 0.62, depth * 1.17, 0.0016), (0, 0, STOREY * floor + 0.0011))
        flat_roof(ROOFING, width, depth, height)
        block(colour, width * 0.46, depth * 0.46, 0.0062, 0, 0, height)
        with detail():
            water_tank(width * 0.1, 0, height + 0.0062, 0.0018)
            block(STEEL, width * 0.2, depth * 0.12, 0.0016, -width * 0.32, depth * 0.3, height)


def tower_brick():
    """New riverside neighbourhood: brick and white residential towers set in gardens with a pool."""
    lot(GRASS)
    deck(PAVING, 0.092, 0.012, 0.0017, 0, -0.04)
    deck(PAVING, 0.012, 0.08, 0.0017, 0.004, 0.004)
    for x, y, floors, colour, size in ((-0.024, 0.018, 17, BRICK_DARK, 0.022), (0.027, 0.024, 13, SAND, 0.021), (0.026, -0.014, 15, BRICK_DARK, 0.02)):
        with at(x, y, 0.0015):
            block(PAVING, size * 1.45, size * 1.45, 0.0012)
            point_tower(size, size, floors, colour)
    with at(-0.024, -0.017, 0.0015):
        deck(PAVING, 0.03, 0.018, 0.0003)
        deck(WATER, 0.018, 0.008, 0.0006)
    for i, (x, y) in enumerate(((-0.04, -0.004), (-0.04, 0.037), (-0.006, 0.039), (0.041, 0.004), (0.041, 0.041), (-0.007, -0.028), (0.04, -0.031), (0.011, 0.04))):
        tree(x, y, 0.013 + i % 3 * 0.002, 0.0015, spread=1.2)
    kerb_trees()


def grid_slab(width, depth, floors, colour, bays):
    """An office slab of the sixties: a concrete grid over dark glass."""
    height = floors * STOREY
    block(GLASS_DARK, width * 0.97, depth * 0.94, height)
    for turn, wall, off, count in ((FRONT, width, depth, bays), (BACK, width, depth, bays)):
        with at(0, 0, 0, turn):
            for floor in range(floors + 1):
                ledge(colour, wall, 0.0016, 0.0017, -off / 2 - 0.0008, floor * STOREY - 0.0008)
            with detail() if turn == BACK else nullcontext():
                for i in range(count + 1):
                    box(colour, (0.0009, 0.0018, height), (wall * (i / count - 0.5) * 0.99, -off / 2, height / 2))
    for side in (-1, 1):
        block(colour, 0.0016, depth, height + 0.0008, side * width / 2)
    flat_roof(ROOFING, width, depth, height + 0.0006)
    block(colour, width * 0.4, depth * 0.5, 0.006, width * 0.12, 0, height)
    with detail():
        rod(STEEL, (-width * 0.3, 0, height), (-width * 0.3, 0, height + 0.013), 0.0003, 4)
        block(STEEL, width * 0.14, depth * 0.3, 0.0018, -width * 0.1, 0, height)


def tower_slab():
    """Downtown of the sixties: concrete office slabs over a shopping podium among older apartment buildings."""
    lot()
    floors = (5, 0, 7, 4, 6, 0, 8, 5, 3, 7, 0, 6)
    tall = {1: (13, CONCRETE), 5: (9, CREAM), 10: (16, STUCCO)}

    def building(index, width, depth):
        if index not in tall:
            return flats(width * 0.98, depth * 0.86, floors[index], FLATS[(index * 3 + 1) % 8], index)
        storeys, colour = tall[index]
        with at(0, 0.0125):
            block(STONE, width * 0.98, 0.0245, 0.0068)
            windows(width * 0.94, 0.0068, 0, -0.01225, 0, FRONT, 3, 1, (0.8, 0.6))
            with at(0, 0, 0.0068):
                grid_slab(min(width, 0.022) * 0.94, 0.0125, storeys, colour, 6)

    around(4, 2, building)
    finish_block(1.4, 4)


def mansard(width, depth, height, z, colour=SLATE):
    """Steep slate roof with a flat top and round dormers."""
    rings = [[(sx * width / 2 * g, sy * depth / 2 * g, z + h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for g, h in ((1, 0), (0.86, height), (0.8, height * 1.12))]
    loft(colour, rings, FLAT, (False, True), jitter=0.05)
    for turn in (FRONT, BACK):
        with at(0, 0, z, turn), detail():
            for i in range(3):
                block(WHITE, 0.0024, 0.0022, height * 0.7, width * ((i + 0.5) / 3 - 0.5) * 0.9, -depth * 0.47)
                pane(GLASS, 0.0014, height * 0.45, (width * ((i + 0.5) / 3 - 0.5) * 0.9, -depth * 0.47 - 0.0011 - PROUD, height * 0.36))


def belle_epoque(width, depth, floors, colour, index, roofed=True):
    """A French-style building: tall shuttered windows, iron balconies, cornices and a mansard."""
    height = floors * STOREY
    with at(0, depth / 2):
        block(colour, width, depth, height)
        for floor in range(floors):
            windows(width, STOREY, 0, -depth / 2, floor * STOREY, FRONT, 3, 1, (0.42, 0.7 if floor else 0.8))
            with detail():
                box(WHITE, (width + 0.0006, depth + 0.0012, 0.0005), (0, 0, (floor + 1) * STOREY))
                if floor % 2:
                    box(STEEL_DARK, (width * 0.88, 0.0014, 0.0012), (0, -depth / 2 - 0.0008, floor * STOREY + 0.0008))
        with detail():
            windows(width, height, 0, depth / 2, 0, BACK, 2, floors, (0.42, 0.5))
        box(WHITE, (width + 0.0016, depth + 0.002, 0.0009), (0, 0, height))
        if roofed:
            mansard(width, depth, 0.0058, height)
        else:
            flat_roof(ROOFING, width, depth, height)
            with detail():
                water_tank(width * 0.2, depth * 0.1, height, 0.0014)


def apartment_old():
    """The old centre: stone buildings with mansards, and slate domes over the corners."""
    lot()
    floors = (4, 5, 4, 5, 3, 4, 5, 4, 5, 4, 3, 5)
    stone = (TRAVERTINE, CREAM, SAND, STUCCO, (0.80, 0.73, 0.63))
    around(4, 2, lambda i, w, d: belle_epoque(w * 0.985, d * (0.74 + i % 3 * 0.08), floors[i], stone[i % 5], i, i % 3 != 1))
    for sx, sy, colour in ((-1, -1, SLATE), (1, -1, COPPER_DARK), (1, 1, SLATE)):
        with at(sx * 0.0385, sy * 0.0385, FLOOR):
            lathe(CREAM, [(0.0056, 0), (0.0056, 0.0318)], sides=10, phase=0.3)
            for i in range(5):
                for a in range(5):
                    angle = math.atan2(sy, sx) + (a - 2) * 0.62
                    with nullcontext() if a % 2 else detail():
                        pane(GLASS, 0.0017, 0.0036, (math.cos(angle) * 0.0057, math.sin(angle) * 0.0057, 0.0032 + i * STOREY), angle + RIGHT)
            lathe(WHITE, [(0.0063, 0), (0.0063, 0.001)], z=0.0318, sides=10)
            lathe(colour, [(0.0055, 0), (0.0052, 0.003), (0.0036, 0.0066), (0.0012, 0.0088), (0.0009, 0.0112), (0.0002, 0.0148)], z=0.0328, sides=10)
    finish_block(0.5, 5)


def terrace_flats(index, width, depth):
    """A new apartment building: white slabs, glass balustrades, wood screens, the top floors set back."""
    floors = (7, 5, 9, 6, 4, 8, 6, 10, 5, 7, 4, 8)[index]
    colour = (WHITE, (0.86, 0.84, 0.80), BRICK, WHITE, (0.62, 0.62, 0.61), SAND)[index % 6]
    reach = depth * (0.7 + index % 3 * 0.08)
    with at(0, reach / 2):
        block(STONE_DARK, width * 0.96, reach * 0.99, STOREY)
        block(colour, width * 0.97, reach, STOREY * (floors - 3), 0, 0, STOREY)
        block(colour, width * 0.97 * 0.76, reach * 0.76, STOREY * 2, 0, 0, STOREY * (floors - 2))
        for floor in range(floors):
            inset = 0.76 if floor >= floors - 2 else 1
            foot = floor * STOREY
            pane(GLASS, width * 0.8 * inset, STOREY * 0.66, (0, -reach * inset / 2 - PROUD, foot + STOREY * 0.54))
            if floor:
                ledge(WHITE, width * 0.97 * inset, 0.0034, 0.0006, -reach * inset / 2 - 0.0032, foot - 0.0003)
                with detail():
                    box(RAIL, (width * 0.95 * inset, 0.0003, 0.0018), (0, -reach * inset / 2 - 0.003, foot + 0.0011))
                    if (floor + index) % 3 == 0:
                        box(TIMBER, (width * 0.24, 0.0004, STOREY * 0.8), (width * 0.3 * inset, -reach * inset / 2 - 0.0022, foot + STOREY * 0.48))
        with detail():
            windows(width, floors * STOREY, 0, reach / 2, 0, BACK, 2, floors - 2, (0.5, 0.45))
        top = floors * STOREY
        flat_roof(ROOFING if index % 2 else GRASS_DRY, width * 0.74, reach * 0.76, top)
        block(WHITE, width * 0.3, reach * 0.26, 0.004, width * 0.08, reach * 0.12, top)


def apartment_modern():
    """New apartment buildings with long balconies round a garden and its pool."""
    lot()
    around(4, 2, terrace_flats)
    finish_block(1.9, 5)
    deck(WATER, 0.011, 0.005, FLOOR + 0.0006, -0.002, 0.001)


def monoblock():
    """Housing estate: long concrete blocks of flats in lawns, joined by paths, with a football pitch."""
    lot(GRASS_DRY)
    colours = ((0.82, 0.76, 0.66), (0.74, 0.62, 0.52), (0.78, 0.79, 0.76), (0.82, 0.76, 0.66))
    for index, (x, y, turn, length, floors) in enumerate(((-0.024, -0.029, 0, 0.036, 6), (0.024, -0.01, 0, 0.036, 8), (-0.024, 0.007, 0, 0.036, 6), (0.021, 0.031, 0, 0.042, 5))):
        height = floors * STOREY * 0.94
        with at(x, y, 0.0015, turn):
            block(colours[index], length, 0.0105, height)
            windows(length, height, 0, -0.00525, 0, FRONT, 9, floors, (0.5, 0.46))
            with detail():
                windows(length, height, 0, 0.00525, 0, BACK, 9, floors, (0.5, 0.46))
            flat_roof(ROOFING, length, 0.0105, height)
            for i in range(3):
                px = length * ((i + 0.5) / 3 - 0.5)
                block(CONCRETE, 0.0042, 0.0125, height + 0.004, px)
                with detail():
                    water_tank(px, 0, height + 0.004, 0.0013)
                    pane(DOOR, 0.0022, 0.0042, (px, -0.0063 - PROUD, 0.0021), sheen=0)
    deck(PAVING, 0.004, 0.084, 0.0018)
    deck(PAVING, 0.084, 0.003, 0.0018, 0, -0.019)
    deck(TURF, 0.026, 0.014, 0.0019, -0.026, 0.033)
    with detail():
        for side in (-1, 1):
            box(WHITE, (0.0004, 0.004, 0.0014), (-0.026 + side * 0.012, 0.033, 0.0025))
        for i in range(6):
            car(0.008 + i * 0.0062, 0.0115, 0.0018, 0, length=0.0062)
    for i, (x, y) in enumerate(((-0.04, 0.02), (-0.008, 0.021), (0.041, 0.011), (0.01, -0.03), (0.034, -0.034), (-0.006, -0.04), (-0.041, -0.017), (0.007, 0.041))):
        tree(x, y, 0.012 + i % 3 * 0.002, 0.0015)


def park():
    """A town park: a lake with its island, winding paths under old trees, a bandstand and a rose garden."""
    lot(GRASS)
    shore = [(math.cos(a) * (0.0215 + 0.004 * math.sin(3 * a)), math.sin(a) * (0.0125 + 0.0025 * math.cos(2 * a + 1))) for a in (i * math.tau / 22 for i in range(22))]
    with at(-0.008, 0.014, 0.0016):
        prism(SAND, [(x * 1.1, y * 1.14) for x, y in shore], 0.0004)
        prism(WATER, shore, 0.0008)
        prism(GRASS, [(x * 0.2 + 0.006, y * 0.24) for x, y in shore], 0.0014)
        tree(0.006, 0, 0.012, 0.001)
    for turn, bend in ((0, 0.012), (RIGHT, -0.01)):
        with at(0, 0, 0.0017, turn):
            path = [(-0.045 + i * 0.009, math.sin(i * 0.9) * bend - 0.012) for i in range(11)]
            for (ax, ay), (bx, by) in zip(path, path[1:]):
                slab(SAND, [(ax, ay - 0.0013, 0), (bx, by - 0.0013, 0), (bx, by + 0.0013, 0), (ax, ay + 0.0013, 0)])
    with at(0.026, -0.024, 0.0015):
        lathe(STONE, [(0.0062, 0), (0.0062, 0.0014)], sides=8)
        for i in range(8):
            angle = i * math.tau / 8
            rod(WHITE, (math.cos(angle) * 0.0052, math.sin(angle) * 0.0052, 0.0014), (math.cos(angle) * 0.0052, math.sin(angle) * 0.0052, 0.0076), 0.0004, 4)
        lathe(COPPER_DARK, [(0.0068, 0), (0.0036, 0.0026), (0.0004, 0.0046)], z=0.0076, sides=8, smooth=FLAT)
    greens = (LEAF, LEAF_DARK, LEAF_LIGHT, JACARANDA, LEAF_DARK)
    for i in range(30):
        angle, reach = i * 2.399963, 0.0425 * math.sqrt((i + 0.6) / 30)
        x, y = math.cos(angle) * reach, math.sin(angle) * reach
        if ((x + 0.008) / 0.026) ** 2 + ((y - 0.014) / 0.017) ** 2 > 1 and math.hypot(x - 0.026, y + 0.024) > 0.0095:
            tree(x, y, 0.014 + i * 7 % 5 * 0.0018, 0.0015, greens[i % 5], 1.25)
    with detail():
        for i in range(12):
            box((RED, YELLOW, WHITE, PINK)[i % 4], (0.0022, 0.0012, 0.0008), (-0.036 + i % 4 * 0.004, -0.036 + i // 4 * 0.003, 0.0022))


def sawtooth(width, depth, height, bays, wall, roof=ZINC):
    """A factory shed: steep north lights in a row."""
    block(wall, width, depth, height)
    each = width / bays
    for i in range(bays):
        x = -width / 2 + each * i
        verts = [(x, -depth / 2, height), (x + each, -depth / 2, height), (x, -depth / 2, height + each * 0.62),
                 (x, depth / 2, height), (x + each, depth / 2, height), (x, depth / 2, height + each * 0.62)]
        emit(verts, [(0, 1, 2), (4, 3, 5)], wall)
        emit(verts, [(1, 4, 5, 2)], roof, jitter=0.05)
        emit(verts, [(3, 0, 2, 5)], GLASS)
    windows(width, height, 0, -depth / 2, 0, FRONT, bays * 2, 1, (0.6, 0.4))
    windows(depth, height, width / 2, 0, 0, RIGHT, 4, 1, (0.5, 0.4))


def chimney(x, y, height, colour=BRICK, radius=0.0021):
    rod(colour, (x, y, 0), (x, y, height), radius, 10, radius * 0.66)
    for i in range(2):
        cylinder(WHITE, radius * 0.76, 0.0022, (x, y, height * (0.82 + i * 0.1)), 10)


def factory():
    """An industrial block: brick sheds with sawtooth roofs, a tall chimney, silos and lorries in the yard."""
    lot(CONCRETE)
    with at(-0.014, 0.016, 0.0015):
        sawtooth(0.056, 0.044, 0.0095, 5, BRICK)
    with at(-0.022, -0.026, 0.0015):
        block(STUCCO, 0.036, 0.018, 0.0075)
        gable_roof(SHEET_GREEN, 0.036, 0.018, 0.0032, 0.0075, STUCCO, 0.0008)
        windows(0.036, 0.0075, 0, -0.009, 0, FRONT, 6, 1, (0.6, 0.4))
    with at(0.028, 0.034, 0.0015):
        chimney(0, 0, 0.058)
    for i in range(3):
        lathe((0.82, 0.82, 0.80), [(0.0052, 0), (0.0052, 0.021), (0.0028, 0.0245), (0.0005, 0.0252)], 0.03, 0.0205 - i * 0.0115, 0.0015, 14)
    with detail():
        beam(STEEL, (0.03, 0.0205, 0.028), (0.03, -0.0025, 0.028), 0.0012, 0.001)
        for i in range(4):
            block(CONTAINERS[i], 0.0042, 0.0098, 0.0044, 0.012 + i * 0.0056, -0.036, 0.0015)
    truck(0.008, -0.017, 0.0015, RIGHT, WHITE, STEEL, 0.02)
    truck(0.035, -0.02, 0.0015, 0, BLUE, STEEL, 0.02)
    for i in range(4):
        tree(-0.0425, -0.04 + i * 0.026, 0.012, 0.0015)


def sphere_tank(x, y, radius):
    ball(WHITE, radius, (x, y, radius * 1.35), subdivisions=2, jitter=0.02)
    for i in range(6):
        angle = i * math.tau / 6
        rod(STEEL, (x + math.cos(angle) * radius * 0.9, y + math.sin(angle) * radius * 0.9, 0), (x + math.cos(angle) * radius * 0.92, y + math.sin(angle) * radius * 0.92, radius * 1.4), 0.0004, 4)


def refinery():
    """Petrochemical works: distilling columns, round gas tanks, floating-roof tanks, pipe racks and a flare."""
    lot(CONCRETE)
    with at(0, 0, 0.0015):
        for x, y, radius, colour in ((-0.031, 0.03, 0.0105, WHITE), (-0.006, 0.031, 0.0105, (0.85, 0.85, 0.82)), (-0.032, 0.005, 0.0095, WHITE)):
            lathe(colour, [(radius, 0), (radius, 0.0082)], x, y, 0, 20)
            deck_ring = [(x + px, y + py) for px, py in ring(radius * 0.94, 20)]
            prism(STONE, deck_ring, 0.0003, (0, 0, 0.0083))
            with detail():
                for i in range(6):
                    angle = i * 0.26 + 3.6
                    box(STEEL, (0.0016, 0.0008, 0.0004), (x + math.cos(angle) * radius * 1.04, y + math.sin(angle) * radius * 1.04, 0.0014 + i * 0.0013))
        for x, y in ((0.0215, 0.033), (0.037, 0.0335), (0.037, 0.018)):
            sphere_tank(x, y, 0.0056)
        for x, y, height, radius in ((0.004, -0.003, 0.046, 0.0026), (0.0125, -0.004, 0.036, 0.0022), (0.0205, -0.0025, 0.054, 0.0024), (0.029, -0.004, 0.03, 0.003)):
            lathe(ZINC, [(radius * 1.3, 0), (radius * 1.3, 0.003), (radius, 0.0045), (radius, height), (radius * 0.4, height + 0.0018)], x, y, 0, 10)
            with detail():
                for level in range(2, 6):
                    torus(STEEL, radius * 1.45, 0.0003, (x, y, height * level / 6), segments=10, sides=3)
        for i in range(4):
            y = -0.0145 - i * 0.0022
            beam((ZINC, SHEET_RED, ZINC, YELLOW)[i], (-0.042, y, 0.0075), (0.042, y, 0.0075), 0.0011)
        for i in range(8):
            x = -0.04 + i * 0.0114
            box(STEEL_DARK, (0.0008, 0.0102, 0.0008), (x, -0.0178, 0.0066))
            for y in (-0.0128, -0.0228):
                rod(STEEL_DARK, (x, y, 0), (x, y, 0.0066), 0.0004, 4)
        rod(STEEL, (-0.038, -0.034, 0), (-0.038, -0.034, 0.066), 0.0011, 6, 0.0007)
        ball(ORANGE, 0.0021, (-0.038, -0.034, 0.0688), (1, 1, 1.7), jitter=0.1)
        for sx, sy in ((-1, -1), (1, -1), (0, 1)):
            with detail():
                rod(STEEL, (-0.038, -0.034, 0.046), (-0.038 + sx * 0.007, -0.034 + sy * 0.007, 0), 0.0002, 3)
        block(STUCCO, 0.03, 0.01, 0.0072, 0.008, -0.036)
        windows(0.03, 0.0072, 0.008, -0.041, 0, FRONT, 7, 1, (0.6, 0.45))
        deck(ROOFING, 0.029, 0.009, 0.0074, 0.008, -0.036)
    truck(0.038, -0.032, 0.0015, 0, RED, WHITE, 0.02)


def carriage(x, y, colour, length=0.0165):
    box(colour, (0.0036, length, 0.0042), (x, y, 0.0036))
    box(GLASS, (0.0038, length * 0.94, 0.0013), (x, y, 0.0043))
    box(STUCCO, (0.0033, length, 0.0005), (x, y, 0.0059))


def station():
    """The railway station: a brick head house with its clock, and an arched iron shed over the platforms."""
    lot(STONE)
    with at(0, 0, 0.0015):
        for i in range(4):
            x = -0.0195 + i * 0.013
            deck(STONE_DARK, 0.0052, 0.074, 0.0003, x, 0.009)
            with detail():
                for side in (-1, 1):
                    box(STEEL, (0.0003, 0.074, 0.0004), (x + side * 0.0012, 0.009, 0.0006))
            if i < 3:
                block(PAVING, 0.0058, 0.066, 0.0016, x + 0.0065, 0.006)
        for x, y, colour in ((-0.0195, 0.036, SKY), (-0.0195, 0.0185, SKY), (0.0065, 0.03, SHEET_RED), (0.0065, 0.0125, SHEET_RED), (0.0195, 0.037, WHITE)):
            carriage(x, y, colour)
        span = [(math.cos(math.pi - i * math.pi / 12) * 0.027, 0.0085 + math.sin(i * math.pi / 12) * 0.0145) for i in range(13)]
        for (ax, az), (bx, bz) in zip(span, span[1:]):
            for order in (1, -1):
                slab(GLASS if abs(ax + bx) < 0.026 else ZINC, [(ax, -0.0175, az), (bx, -0.0175, bz), (bx, 0.0245, bz), (ax, 0.0245, az)][::-order], jitter=0.06)
        for k in range(5):
            y = -0.0175 + k * 0.0105
            for (ax, az), (bx, bz) in zip(span, span[1:]):
                beam(STEEL_DARK, (ax * 1.01, y, az), (bx * 1.01, y, bz), 0.0008, 0.0008)
            for side in (-1, 1):
                rod(STEEL_DARK, (side * 0.027, y, 0), (side * 0.027, y, 0.0085), 0.0006, 5)
        block(BRICK, 0.076, 0.014, 0.0155, 0, -0.0265)
        windows(0.076, 0.0155, 0, -0.0335, 0, FRONT, 12, 2, (0.42, 0.6))
        with at(0, -0.0265):
            hip_roof(SLATE, 0.076, 0.014, 0.0058, 0.0155)
            block(CREAM, 0.021, 0.0165, 0.0215)
            arches(GLASS, 3, 0.0195, 0.013, 0, -0.00825, 0.001, fill=0.7)
            pediment(WHITE, 0.0225, 0.0175, 0.0045, 0, 0.0215)
            for side in (-1, 1):
                with at(side * 0.036, 0):
                    block(BRICK, 0.0085, 0.0155, 0.0225)
                    windows(0.0085, 0.0225, 0, -0.00775, 0, FRONT, 1, 3, (0.4, 0.55))
                    mansard(0.009, 0.016, 0.006, 0.0225)
            cylinder(WHITE, 0.0026, 0.0006, (0, -0.0086, 0.0185), 12, (math.pi / 2, 0, 0))
    for x in (-0.04, -0.03, 0.03, 0.04):
        tree(x, -0.041, 0.011, 0.0015)
    bus(0.012, -0.0405, 0.0015, RIGHT, BLUE, 0.014)


def skyscraper():
    """A financial centre: one tapering glass giant over a block of lesser towers."""
    lot()
    with at(0.004, 0.006, 0.0015):
        block(STONE, 0.05, 0.05, 0.01)
        windows(0.05, 0.01, 0, -0.025, 0, FRONT, 8, 1, (0.8, 0.6))
        rings = [[(sx * half * w, sy * half, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for half, w, z in ((0.0145, 1, 0.01), (0.0142, 1, 0.1), (0.0105, 1, 0.192))]
        loft(CURTAIN_GREEN, rings, jitter=0.02)
        for floor in range(26):
            t = floor / 26
            half = 0.0145 - 0.0004 * min(1, t * 2) - 0.0037 * max(0, t * 2 - 1)
            box(WHITE, (half * 2 + 0.0006, half * 2 + 0.0006, 0.0008), (0, 0, 0.013 + floor * 0.007))
        for sx in (-1, 1):
            block(STEEL, 0.0012, 0.018, 0.012, sx * 0.0098, 0, 0.192)
    for x, y, height, colour, floors in ((-0.031, -0.03, 0.082, CURTAIN_BRONZE, 12), (0.034, -0.032, 0.066, CURTAIN, 10), (-0.034, 0.03, 0.1, CURTAIN, 15), (0.036, 0.034, 0.07, CURTAIN_GREEN, 10)):
        with at(x, y, 0.0015):
            glass_tower(0.0165, 0.0165, height, colour, floors)
    kerb_trees()


def quinta():
    """Market gardens at the edge of a town: rows of greens, plastic tunnels, a farmhouse and its windbreak."""
    garden(((-0.048, -0.04), (0.0, -0.047), (0.046, -0.041), (0.05, 0.0), (0.045, 0.04), (0.0, 0.047), (-0.046, 0.042), (-0.05, 0.0)), GRASS_DRY)
    for i in range(9):
        deck((LEAF_LIGHT, SOIL, LEAF, SOIL)[i % 4], 0.0046, 0.038, 0.001, -0.041 + i * 0.0048, -0.021)
    for i in range(7):
        deck((SOIL, LEAF_DARK, SOIL)[i % 3], 0.036, 0.0045, 0.0011, 0.023, 0.012 + i * 0.0047)
    for i in range(4):
        with at(0.024, -0.036 + i * 0.0102, 0.0006):
            side_profile((0.86, 0.88, 0.87), [(-0.0038, 0), (0.0038, 0), (0.0028, 0.0028), (0, 0.004), (-0.0028, 0.0028)], 0.034, smooth=ROUNDED)
    with at(-0.026, 0.021, -0.001):
        block(WHITE, 0.0135, 0.0095, 0.0068)
        hip_roof(TILE, 0.0135, 0.0095, 0.0036, 0.0068, 0.001)
        windows(0.0135, 0.0058, 0, -0.00475, 0.001, FRONT, 3, 1, (0.4, 0.5))
        block(ZINC, 0.0085, 0.013, 0.0062, 0.0135, 0.0035)
    for i in range(9):
        tree(-0.045 + i * 0.0072, 0.0385, 0.016 + i % 3 * 0.002, -0.001, LEAF_DARK if i % 2 else LEAF, 0.8)


MODELS = (tower_brick, tower_slab, skyscraper, apartment_old, apartment_modern, monoblock, park, factory, refinery, station, quinta)
