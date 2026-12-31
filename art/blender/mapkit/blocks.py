"""Argentine city blocks: homes shoulder to shoulder around the pavement and a green heart of yards inside.

Each model fills one square of a town's street grid (LOT wide) except `suburb`, which frays the edge of a town.
"""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

LOT = 0.092
#: Where the fronts stand, behind the pavement.
FRONT_LINE = 0.0425
DEPTH = 0.027
STOREY = 0.0058
FLOOR = 0.0015

MODERN = (WHITE, SAND, STUCCO, CREAM, BRICK, CONCRETE, WHITE, (0.80, 0.72, 0.62))
FLATS = (CREAM, WHITE, BRICK, SAND, STUCCO, CONCRETE, (0.74, 0.66, 0.56), WHITE)


def around(front, side, build):
    """Calls `build(index, width, depth)` for every parcel of a block, facing its street from the origin."""
    index = 0
    flank = 2 * (FRONT_LINE - DEPTH)
    for turn, count, length in ((FRONT, front, 2 * FRONT_LINE), (RIGHT, side, flank), (BACK, front, 2 * FRONT_LINE), (LEFT, side, flank)):
        width = length / count
        for i in range(count):
            with at(0, 0, FLOOR, turn):
                with at(width * (i + 0.5) - length / 2, -FRONT_LINE):
                    build(index, width, DEPTH)
            index += 1


def heart(colour, trees, seed=0.0, height=0.011, leaves=None):
    """The yards in the middle of a block, with the crowns that show over the roofs."""
    half = FRONT_LINE - DEPTH * 0.45
    deck(colour, half * 2, half * 2, FLOOR + 0.0002)
    for i in range(trees):
        angle, reach = seed + i * 2.399963, half * 0.82 * math.sqrt((i + 0.4) / trees)
        tree(math.cos(angle) * reach, math.sin(angle) * reach, height * (0.8 + (i * 37 % 10) * 0.05), FLOOR,
             leaves[i % len(leaves)] if leaves else None, 1.25)


def kerb_trees(count=4, height=0.0095):
    """The shade trees every Argentine pavement has."""
    with detail():
        for side, turn in enumerate((FRONT, RIGHT, BACK, LEFT)):
            with at(0, 0, 0, turn):
                for i in range(count):
                    tree(((i + 0.5 + 0.13 * side) / count - 0.5) * 0.082, -0.0442, height, FLOOR, spread=1.1)


def flat_roof(colour, width, depth, z):
    """A roof slab inside the rim that the walls leave around it."""
    deck(colour, width - 0.0018, depth - 0.0018, z + 0.0002)
    with detail():
        for side in (-1, 1):
            box(STUCCO, (width, 0.0006, 0.0009), (0, side * (depth / 2 - 0.0003), z + 0.0004))


def row_house(index, width, depth, colour, roof=None, floors=1):
    """A home between party walls: one or two storeys, its yard behind."""
    reach = depth * (0.62 + (index * 5 % 4) * 0.07)
    height = STOREY * floors + 0.0012
    set_back = (index * 3 % 4) * 0.0011
    with at(0, set_back + reach / 2):
        block(colour, width * 0.97, reach, height)
        windows(width * 0.94, height, 0, -reach / 2, 0, FRONT, 2, floors, (0.5, 0.5))
        if roof:
            with at(0, 0, 0, RIGHT if index % 3 == 0 else 0):
                across, along = (reach, width * 0.97) if index % 3 == 0 else (width * 0.97, reach)
                hip_roof(roof, across, along, 0.0036, height, 0.0008)
        else:
            flat_roof(ROOFING if index % 3 else (0.63, 0.42, 0.34), width * 0.97, reach, height)
            if index % 2:
                block(colour, width * 0.4, reach * 0.3, 0.0036, width * 0.2, reach * 0.22, height)
        with detail():
            pane(DOOR, 0.0024, 0.0045, (width * 0.02, -reach / 2 - PROUD * 2, 0.0023), sheen=0)
            windows(width * 0.94, height, 0, reach / 2, 0, BACK, 2, floors, (0.42, 0.42))
            water_tank(-width * 0.24, reach * 0.3, height + (0.002 if roof else 0), 0.0011)
            box(GRASS if index % 2 else TILE_DARK, (width * 0.9, max(set_back, 0.0004), 0.0004), (0, -reach / 2 - set_back / 2, 0.0002))


def finish_block(seed, trees=6, leaves=None, ground=GRASS, height=0.011):
    heart(ground, trees, seed, height, leaves)
    kerb_trees()


def house():
    """Modern neighbourhood: flat roofs, terraces and tanks, a pool in the heart of the block."""
    lot()
    around(5, 2, lambda i, w, d: row_house(i, w, d, MODERN[i % 8], None if i % 4 else TILE, 1 + (i * 7 % 5 < 2)))
    finish_block(0.4)
    deck(WATER, 0.007, 0.0045, FLOOR + 0.0006, 0.006, -0.003)


def chalet():
    """Pampas neighbourhood: low houses under tiled and sheet roofs."""
    lot()
    roofs = (TILE, TILE_DARK, ZINC, TILE, None, SLATE, TILE)
    around(4, 2, lambda i, w, d: row_house(i, w * 0.86, d, MODERN[(i * 3) % 8], roofs[i % 7]))
    finish_block(1.1, 7, height=0.0125)


def adobe_block():
    """Town of the north-west: rendered houses with flat mud roofs round dusty patios with cacti."""
    lot(SOIL)
    walls = (WHITE, ADOBE, PAINTED_YELLOW, ADOBE, CREAM, PAINTED_PINK, ADOBE_DARK)
    around(4, 2, lambda i, w, d: row_house(i, w, d, walls[i % 7], TILE if i % 4 == 0 else None))
    finish_block(0.2, 3, (LEAF, GRASS_DRY), SOIL, 0.009)
    for x, y in ((0.008, 0.004), (-0.007, -0.006)):
        cardon(x, y, 0.009, FLOOR)


def cardon(x, y, height, z=0.0):
    """Candelabra cactus."""
    cylinder(CACTUS, height * 0.07, height, (x, y, z + height / 2), 6, radius2=height * 0.055)
    for side in (-1, 1):
        elbow = (x + side * height * 0.22, y, z + height * (0.44 + side * 0.06))
        rod(CACTUS, (x, y, elbow[2] - height * 0.04), elbow, height * 0.045, 5)
        rod(CACTUS, elbow, (elbow[0], y, elbow[2] + height * 0.36), height * 0.05, 5, height * 0.035)


def timber_block():
    """Town of the north-east: painted houses under zinc roofs, palms and red soil."""
    lot(SOIL_RED)
    walls = (PAINTED_BLUE, WHITE, PAINTED_YELLOW, TIMBER, PAINTED_PINK, CREAM)
    roofs = (ZINC, SHEET_RED, ZINC, TILE_DARK, SHEET_GREEN)
    around(4, 1, lambda i, w, d: row_house(i, min(w * 0.8, 0.018), d, walls[i % 6], roofs[i % 5]))
    finish_block(0.9, 7, (LEAF_DARK, LEAF), height=0.013)
    for x, y in ((0.012, 0.008), (-0.013, -0.004), (0.002, -0.012)):
        palm(x, y, 0.017, FLOOR)


def cabin_block():
    """Patagonian town: steep sheet roofs among conifers."""
    lot(GRASS_DRY)
    walls = (LOG, TIMBER, WHITE, LOG, STONE, CREAM)
    roofs = (SHEET_GREEN, SHEET_RED, SLATE, ZINC, SLATE)

    def home(index, width, depth):
        wide, deep, height = min(width * 0.74, 0.0165), depth * 0.6, 0.0062
        with at(0, depth * 0.42, 0, RIGHT if index % 2 else 0):
            block(walls[index % 6], wide, deep, height)
            gable_roof(roofs[index % 5], wide, deep, 0.0068, height, walls[index % 6], 0.0012, 0.0006)
            windows(wide, height, 0, -deep / 2, 0, FRONT, 2, 1, (0.45, 0.5))
            with detail():
                block(STONE, 0.002, 0.002, 0.012, wide * 0.3, deep * 0.2)
                windows(wide, height, 0, deep / 2, 0, BACK, 2, 1, (0.45, 0.5))

    around(4, 1, home)
    deck(GRASS, 0.05, 0.05, FLOOR + 0.0002)
    for i in range(9):
        angle, reach = i * 2.399963, 0.019 * math.sqrt((i + 0.5) / 9)
        conifer(math.cos(angle) * reach, math.sin(angle) * reach, 0.013 + (i % 3) * 0.003, FLOOR, 3, 6)
    with detail():
        for x, y in ((-0.041, -0.041), (0.041, 0.04), (0.04, -0.041), (-0.04, 0.041)):
            conifer(x, y, 0.013, FLOOR, 3, 6)


def flats(width, depth, floors, colour, index=0):
    """An apartment building between party walls: balconies to the street, blind sides, a tank room on top."""
    height = floors * STOREY
    with at(0, depth / 2):
        block(STONE_DARK, width, depth, STOREY)
        with at(0, 0, STOREY):
            block(colour, width, depth, height)
            windows(width, height, 0, -depth / 2, 0, FRONT, 2, floors, (0.74, 0.56))
            flat_roof(ROOFING, width, depth, height)
            block(STUCCO, width * 0.45, depth * 0.32, 0.0045, (index % 3 - 1) * width * 0.2, depth * 0.12, height)
            with detail():
                windows(width, height, 0, depth / 2, 0, BACK, 2, floors, (0.5, 0.45))
                water_tank((index % 3 - 1) * width * 0.2, depth * 0.12, height + 0.0045, 0.0015)
                windows(width, STOREY, 0, -depth / 2, -STOREY, FRONT, 2, 1, (0.86, 0.7))
                if index % 3:
                    for floor in range(floors):
                        box(WHITE, (width * 0.86, 0.0022, 0.0005), (0, -depth / 2 - 0.0011, STOREY * (floor + 0.06)))
                        box(RAIL, (width * 0.86, 0.0003, 0.0015), (0, -depth / 2 - 0.0021, STOREY * (floor + 0.06) + 0.001), jitter=0.05)


def apartment():
    """Dense residential block: apartment buildings of every height around a planted courtyard."""
    lot()
    floors = (6, 3, 8, 5, 2, 7, 4, 9, 3, 6, 5, 2)
    around(4, 2, lambda i, w, d: flats(w * 0.98, d * (0.72 + i % 3 * 0.1), floors[i % 12], FLATS[(i * 3) % 8], i))
    finish_block(0.7, 5)


def glass_tower(width, depth, height, colour, floors, columns=3):
    """Office shaft of glass with floor bands and a plant room."""
    block(tuple(c * 0.75 for c in colour), width, depth, height)
    all_around(width, depth, height, columns=(columns, columns), floors=floors, fill=(0.92, 0.82), colour=colour)
    flat_roof(ROOFING, width, depth, height)
    block(CONCRETE, width * 0.5, depth * 0.5, 0.005, 0, 0, height)
    with detail():
        for i in range(3):
            block(STEEL, 0.0022, 0.0022, 0.0018, width * (i * 0.2 - 0.2), -depth * 0.36, height)
        rod(STEEL, (0, 0, height + 0.005), (0, 0, height + 0.016), 0.0003, 4)


def tower():
    """Downtown block: two glass towers and a white one rising from older apartment buildings."""
    lot()
    tall = {
        1: (0.112, CURTAIN, 17), 5: (0.074, CURTAIN_BRONZE, 11), 8: (0.09, CURTAIN_GREEN, 14),
    }
    floors = (6, 0, 8, 5, 7, 0, 9, 4, 0, 7, 5, 8)

    def building(index, width, depth):
        if index not in tall:
            return flats(width * 0.98, depth * 0.85, floors[index % 12], FLATS[(index * 5) % 8], index)
        height, colour, storeys = tall[index]
        with at(0, 0.0122):
            block(STONE, width * 0.98, 0.024, 0.0075)
            glass_tower(min(width, 0.0215) * 0.86, 0.0185, height, colour, storeys)

    around(4, 2, building)
    finish_block(2.0, 4)


def garden(points, colour):
    """A lawn that sinks into the ground around it, so its rim never shows as a step."""
    ring_at = lambda grow, z: [(x * grow, y * grow, z) for x, y in points]  # noqa: E731
    loft(colour, [ring_at(1.22, -0.012), ring_at(1, 0.0006)], SMOOTH, (False, True), jitter=0.02)


#: The leafy edge of a town: the corners of its ground, uneven so that no two neighbours line up.
OUTSKIRTS = ((-0.047, -0.036), (-0.02, -0.049), (0.026, -0.046), (0.049, -0.024), (0.046, 0.022), (0.03, 0.048), (-0.018, 0.045), (-0.049, 0.027))


def suburb():
    """Where a town gives way to the country: homes with gardens along two earth lanes, under plenty of trees."""
    garden(OUTSKIRTS, SUBURB_LAWN)
    deck(SOIL, 0.096, 0.005, 0.0009, 0, -0.004)
    deck(SOIL, 0.005, 0.044, 0.0008, 0.006, 0.02)
    roofs = (TILE, ZINC, TILE, None, TILE_DARK, TILE, None, TILE, ZINC, TILE)
    homes = [(-0.038 + i * 0.0185, -0.0165 - (i % 2) * 0.003, 0) for i in range(5)]
    homes += [(-0.036, 0.0095, BACK), (-0.0165, 0.0105, BACK), (0.0205, 0.0105, BACK), (0.037, 0.0095, BACK), (-0.0055, 0.0315, RIGHT)]
    for index, (x, y, turn) in enumerate(homes):
        wide, deep = 0.0118 + index % 3 * 0.0012, 0.0092
        with at(x, y, 0, turn):
            block(MODERN[(index * 3) % 8], wide, deep, STOREY + 0.012, z=-0.011)
            with at(0, 0, 0.001):
                windows(wide, STOREY, 0, -deep / 2, 0, FRONT, 2, 1, (0.45, 0.45))
                if roofs[index]:
                    hip_roof(roofs[index], wide, deep, 0.0034, STOREY, 0.0008)
                else:
                    flat_roof(ROOFING, wide, deep, STOREY)
            tree((-1) ** index * 0.0088, 0.0095, 0.0105 + index % 3 * 0.0018, -0.001, spread=1.3)
            with detail():
                box(LEAF, (wide * 0.8, 0.0012, 0.0016), (0, -deep / 2 - 0.0035, 0.0012))
                if index % 3 == 0:
                    car(0.0085, -0.0045, 0.0008, RIGHT, length=0.006)
    for index, (x, y) in enumerate(((-0.03, 0.033), (0.026, 0.032), (0.04, 0.03), (-0.017, 0.037), (-0.03, -0.036), (0.012, -0.036), (0.036, -0.033))):
        tree(x, y, 0.013 + index % 3 * 0.002, -0.001, spread=1.35)


def square(half, z):
    return [(-half, -half, z), (half, -half, z), (half, half, z), (-half, half, z)]


def street():
    """The roadway around one block, with lane marks and a few cars; blocks sit on it side by side."""
    size = 0.104
    middle = size / 2
    deck(ASPHALT, size, size, 0.0005)
    loft(VERGE, [square(middle + 0.014, -0.08), square(middle + 0.006, -0.006), square(middle, 0.0005)], caps=(False, False), jitter=0.01)
    with detail():
        for i in range(8):
            offset = -0.0385 + i * 0.011
            for turn in (0, RIGHT):
                with at(0, 0, 0, turn):
                    deck(WHITE, 0.004, 0.0003, 0.0007, offset, -middle + 0.0002)
        for x, y, turn in ((-0.022, -0.0488, RIGHT), (0.018, -0.0488, RIGHT), (0.0488, 0.014, BACK), (-0.0488, -0.012, FRONT), (0.03, 0.0488, LEFT)):
            car(x, y, 0.0005, turn, length=0.0062)


MODELS = (house, chalet, adobe_block, timber_block, cabin_block, apartment, tower, suburb, street)
