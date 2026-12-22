"""City blocks: each model fills one square of a town's street grid (LOT wide)."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

LOT = 0.092


def balconies(width, y, z, storey, floors, colour=WHITE):
    """Slabs with glass rails across a facade."""
    for floor in range(floors):
        foot = z + storey * (floor + 0.08)
        box(colour, (width, 0.004, 0.0007), (0, y - 0.002, foot))
        with detail():
            box(RAIL, (width, 0.0004, 0.0022), (0, y - 0.0038, foot + 0.0014), jitter=0.05)
            box(WHITE, (width, 0.0005, 0.0003), (0, y - 0.0038, foot + 0.0026))


def curtain_wall(colour, width, depth, height, z, floors, columns=(5, 5), frame=WHITE):
    """Glass tower shaft: panes that catch the sky differently, floor bands and, up close, mullions."""
    block(tuple(c * 0.8 for c in colour), width, depth, height, z=z)
    all_around(width, depth, height, z, columns=columns, floors=floors, fill=(0.94, 0.86), colour=colour)
    with detail():
        for column in range(columns[0] + 1):
            px = width * (column / columns[0] - 0.5)
            for side in (-1, 1):
                box(frame, (0.0006, 0.0008, height), (px, side * depth / 2, z + height / 2))
        for column in range(columns[1] + 1):
            py = depth * (column / columns[1] - 0.5)
            for side in (-1, 1):
                box(frame, (0.0008, 0.0006, height), (side * width / 2, py, z + height / 2))


def roof_plant(z, scale=1.0):
    """Lift room, chillers and mast on top of a tall building."""
    with at(0, 0, z, 0, scale):
        block(CONCRETE, 0.012, 0.009, 0.005, -0.003, 0.003)
        with detail():
            for x in (0.007, 0.0105):
                block(STEEL, 0.0026, 0.004, 0.0024, x, -0.002)
                cylinder(STEEL_DARK, 0.001, 0.0004, (x, -0.002, 0.0026), 8)
            rod(STEEL, (-0.006, 0.004, 0.005), (-0.006, 0.004, 0.018), 0.0003, 4)


def tower():
    """Downtown block: a stepped glass office tower, a slimmer residential one and a planted plaza."""
    lot()
    with at(-0.018, 0.012):
        block(STONE, 0.046, 0.052, 0.012)
        all_around(0.046, 0.052, 0.012, columns=(5, 5), fill=(0.8, 0.62))
        curtain_wall(CURTAIN, 0.034, 0.036, 0.118, 0.012, 11)
        parapet(WHITE, 0.036, 0.038, 0.13)
        curtain_wall(CURTAIN, 0.025, 0.027, 0.034, 0.13, 3, (4, 4))
        parapet(WHITE, 0.027, 0.029, 0.164)
        roof_plant(0.1645)
        side_profile(WHITE, [(-0.0145, 0.164), (-0.0125, 0.164), (-0.0125, 0.178)], 0.002, 0.0125)
    with at(0.027, 0.022):
        block(WHITE, 0.026, 0.028, 0.112)
        windows(0.026, 0.106, 0, -0.014, 0.004, FRONT, 3, 13, (0.8, 0.6))
        windows(0.028, 0.106, 0.013, 0, 0.004, RIGHT, 3, 13, (0.5, 0.5))
        windows(0.028, 0.106, -0.013, 0, 0.004, LEFT, 3, 13, (0.5, 0.5))
        balconies(0.024, -0.014, 0.004, 0.106 / 13, 13)
        parapet(WHITE, 0.026, 0.028, 0.112)
        roof_plant(0.1125, 0.8)
    with at(0.024, -0.026):
        block(GRASS, 0.034, 0.03, 0.0008, z=0.0015)
        for x, y in ((-0.011, -0.008), (0.002, 0.005), (0.012, -0.007)):
            tree(x, y, 0.017, 0.002)
        with detail():
            torus(STONE, 0.0036, 0.0006, (-0.006, 0.007, 0.0028))
            cylinder(WATER, 0.0034, 0.0006, (-0.006, 0.007, 0.0026), 12)
    finish_street_edge()


def finish_street_edge():
    """Street trees and awnings along the front kerb."""
    for x in (-0.036, -0.02):
        tree(x, -0.038, 0.013, 0.0015)
    with detail():
        tree(-0.004, -0.039, 0.012, 0.0015)
        for x in (-0.028, -0.012, 0.004, 0.02, 0.036):
            rod(STEEL_DARK, (x, -0.0435, 0.001), (x, -0.0435, 0.0085), 0.00025, 4)
            box(WHITE, (0.0007, 0.0022, 0.0004), (x, -0.0428, 0.0085))


def flats(width, depth, floors, colour, storey=0.0076, columns=3, is_balconied=True):
    """An apartment building: shop at street level, balconies, blind party walls, tank room."""
    height = floors * storey
    block(STONE_DARK, width, depth, 0.0085)
    windows(width, 0.0085, 0, -depth / 2, 0, FRONT, columns, 1, (0.84, 0.7))
    with at(0, 0, 0.0085):
        block(colour, width, depth, height)
        windows(width, height, 0, -depth / 2, 0, FRONT, columns, floors, (0.72, 0.58))
        with detail():
            windows(width, height, 0, depth / 2, 0, BACK, columns, floors, (0.5, 0.45))
        with detail():
            for turn, side in ((RIGHT, 1), (LEFT, -1)):
                windows(depth, height, side * width / 2, 0, 0, turn, 2, floors, (0.26, 0.4))
        if is_balconied:
            balconies(width * 0.94, -depth / 2, 0, storey, floors)
        parapet(colour, width, depth, height)
        with at(0, 0, height):
            block(STUCCO, width * 0.42, depth * 0.34, 0.006, -width * 0.12, depth * 0.18)
            water_tank(width * 0.25, depth * 0.2, 0, 0.0022)
            with detail():
                water_tank(width * 0.25, depth * 0.02, 0, 0.0022)
                for i in range(3):
                    box(STEEL, (0.003, 0.0022, 0.0018), (-width * 0.3 + i * 0.005, -depth * 0.22, 0.001))
    with detail():
        box(RED, (width * 0.5, 0.004, 0.0006), (-width * 0.15, -depth / 2 - 0.002, 0.0078), (0.25, 0, 0))


def apartment():
    """Residential block: a row of apartment buildings of different heights around a green courtyard."""
    lot()
    for x, floors, colour, width in (
        (-0.0275, 8, CREAM, 0.027), (0.001, 11, WHITE, 0.03), (0.0295, 6, BRICK, 0.027),
    ):
        with at(x, -0.022):
            flats(width, 0.034, floors, colour)
    with at(-0.024, 0.029, turn=BACK):
        flats(0.034, 0.024, 5, SAND, is_balconied=False)
    with at(0.022, 0.029, turn=BACK):
        flats(0.04, 0.024, 9, STUCCO)
    block(GRASS, 0.082, 0.02, 0.001, 0, 0.006, 0.001)
    for x in (-0.03, 0.004, 0.034):
        tree(x, 0.006, 0.016, 0.001)
    with detail():
        for x in (-0.034, -0.012, 0.012, 0.036):
            tree(x, -0.043, 0.012, 0.0015)


def flat_house(width, depth, colour, is_tall=True, trim=WHITE):
    """Modern house: white volumes, big panes, a terrace over the ground floor and a tank."""
    low, high = 0.0105, 0.0095
    block(colour, width, depth, low)
    windows(width * 0.62, low, -width * 0.14, -depth / 2, 0, FRONT, 2, 1, (0.86, 0.6))
    pane(DOOR, 0.0032, 0.0068, (width * 0.34, -depth / 2 - PROUD, 0.0038), sheen=0)
    windows(depth, low, width / 2, 0, 0, RIGHT, 2, 1, (0.5, 0.42))
    windows(depth, low, -width / 2, 0, 0, LEFT, 2, 1, (0.5, 0.42))
    parapet(trim, width, depth, low)
    if is_tall:
        with at(-width * 0.12, depth * 0.12, low):
            block(trim, width * 0.68, depth * 0.66, high)
            all_around(width * 0.68, depth * 0.66, high, columns=(1, 1), fill=(0.72, 0.5))
            parapet(trim, width * 0.68, depth * 0.66, high)
            water_tank(width * 0.16, depth * 0.14, high)
        with detail():
            box(RAIL, (width * 0.94, 0.0003, 0.0022), (0, -depth / 2 + 0.0004, low + 0.0024))
    else:
        water_tank(width * 0.25, depth * 0.25, low)
    with detail():
        box(trim, (width * 0.7, 0.0045, 0.0006), (width * 0.1, -depth / 2 - 0.002, low * 0.86))


def garden(width, depth, colour=GRASS):
    block(colour, width, depth, 0.0012, z=0.001, jitter=0.06)


def pool(x, y, width=0.009, depth=0.0055):
    block(WHITE, width + 0.0016, depth + 0.0016, 0.0009, x, y, 0.0018)
    deck(WATER, width, depth, 0.0029, x, y)


def four_lots(build, colour=PAVING, spread=0.0225):
    """Four homes back to back, facing the two streets of their block."""
    lot(colour)
    for index, (x, y, turn) in enumerate(((-1, -1, FRONT), (1, -1, FRONT), (1, 1, BACK), (-1, 1, BACK))):
        with at(x * spread, y * spread, 0, turn):
            build(index)


def house():
    """Modern residential block: four flat-roofed houses with gardens, pools and parked cars."""

    def home(index):
        garden(0.041, 0.041)
        with at((-0.003, 0.002, -0.002, 0.003)[index], 0.001, 0.0015):
            flat_house(*((0.027, 0.02, WHITE), (0.029, 0.018, SAND), (0.025, 0.021, STUCCO), (0.028, 0.019, BRICK))[index],
                       is_tall=index != 1)
        block(PAVING, 0.006, 0.012, 0.0014, 0.012, -0.0145, 0.001)
        car(0.012, -0.014, 0.0024, colour=CARS[index])
        if index % 2 == 0:
            pool(-0.008, 0.0165)
        tree((-0.016, 0.0165, 0.016, -0.0165)[index], 0.016, 0.014, 0.002)
        with detail():
            tree(-0.0165, -0.0165, 0.01, 0.002)

    four_lots(home)


def chalet_house(width, depth, wall, roof, height=0.0105):
    """Chalet: pitched tile roof, chimney, porch and shutters."""
    block(wall, width, depth, height)
    gable_roof(roof, width, depth, 0.0085, height, wall)
    windows(width * 0.94, height, 0, -depth / 2, 0, FRONT, 3, 1, (0.42, 0.45), sill=WHITE)
    windows(depth, height, width / 2, 0, 0, RIGHT, 1, 1, (0.3, 0.45))
    windows(depth, height, -width / 2, 0, 0, LEFT, 1, 1, (0.3, 0.45))
    pane(DOOR, 0.0034, 0.0072, (0, -depth / 2 - PROUD * 2, 0.0038), sheen=0)
    block(BRICK, 0.0026, 0.0026, 0.011, width * 0.28, depth * 0.18, height)
    with at(0, -depth / 2 - 0.0028):
        with detail():
            for side in (-1, 1):
                rod(WHITE, (side * 0.005, -0.0016, 0), (side * 0.005, -0.0016, 0.0078), 0.0004, 4)
            for pair in (-1, 1):
                for side in (-1, 1):
                    pane(SHUTTER, 0.0011, 0.005, (pair * width * 0.313 + side * width * 0.09, 0.0024, height * 0.52), sheen=0)
        box(roof, (0.013, 0.0068, 0.0008), (0, 0.0002, 0.0082), (0.3, 0, 0))


def hedge(width, y):
    block(LEAF_DARK, width, 0.0014, 0.0026, 0, y, 0.002, jitter=0.12)


def chalet():
    """Pampas neighbourhood: four tiled chalets with lawns, hedges and shade trees."""

    def home(index):
        garden(0.041, 0.041)
        wall, roof = ((WHITE, TILE), (CREAM, TILE_DARK), (BRICK, SLATE), (WHITE, TILE))[index]
        with at((-0.002, 0.002, 0, -0.001)[index], 0.002, 0.0018, turn=(0, 0, RIGHT, 0)[index] if index == 2 else 0):
            chalet_house(0.026, 0.017, wall, roof)
        block(PAVING, 0.004, 0.012, 0.0005, 0, -0.0145, 0.002)
        tree((-0.0155, 0.0155, -0.0145, 0.015)[index], 0.0155, 0.018, 0.002)
        with detail():
            hedge(0.015, -0.0195)
            tree(0.0155, -0.014, 0.011, 0.002)
        if index == 1:
            car(-0.014, -0.012, 0.0022)

    four_lots(home)


def adobe_house(width, depth, colour, trim, is_tiled=False):
    """Colonial house of the north-west: thick rendered walls, a low tile roof or a cornice, narrow windows."""
    height = 0.0115
    block(colour, width, depth, height)
    windows(width, height, 0, -depth / 2, 0, FRONT, 4, 1, (0.34, 0.52), sill=trim)
    pane(DOOR, 0.0042, 0.0085, (0, -depth / 2 - PROUD * 2, 0.0043), sheen=0)
    windows(depth, height, width / 2, 0, 0, RIGHT, 2, 1, (0.26, 0.45))
    windows(depth, height, -width / 2, 0, 0, LEFT, 2, 1, (0.26, 0.45))
    if is_tiled:
        hip_roof(TILE, width, depth, 0.0055, height)
    else:
        parapet(trim, width + 0.001, depth + 0.001, height, floor=ADOBE)
    with detail():
        box(trim, (width + 0.0012, 0.0012, 0.0012), (0, -depth / 2, height * 0.9))
        box(trim, (width, 0.0006, 0.002), (0, -depth / 2, 0.001))


def adobe_block():
    """Town of the north-west: rendered colonial houses with cornices round dusty patios with cardon cacti."""

    def home(index):
        garden(0.041, 0.041, SOIL)
        colour, trim = ((WHITE, ADOBE), (PAINTED_YELLOW, WHITE), (ADOBE, WHITE), (PAINTED_PINK, CREAM))[index]
        with at(0, -0.005, 0.0018):
            adobe_house(0.034, 0.019, colour, trim, is_tiled=index in (0, 3))
        with at(-0.011, 0.0125, 0.0018):
            block(ADOBE, 0.012, 0.011, 0.008)
            slab(THATCH, [(-0.007, -0.0065, 0.0082), (0.007, -0.0065, 0.0082), (0.007, 0.0065, 0.0098), (-0.007, 0.0065, 0.0098)])
        if index % 2:
            cardon(0.011, 0.012, 0.014, 0.002)
        else:
            tree(0.01, 0.012, 0.014, 0.002, LEAF)

    four_lots(home, SOIL)


def cardon(x, y, height, z=0.0):
    """Candelabra cactus."""
    cylinder(CACTUS, height * 0.07, height, (x, y, z + height / 2), 6, radius2=height * 0.055)
    for side in (-1, 1):
        elbow = (x + side * height * 0.22, y, z + height * (0.44 + side * 0.06))
        rod(CACTUS, (x, y, elbow[2] - height * 0.04), elbow, height * 0.045, 5)
        rod(CACTUS, elbow, (elbow[0], y, elbow[2] + height * 0.36), height * 0.05, 5, height * 0.035)


def timber_house(width, depth, colour, roof=ZINC):
    """House of the north-east: painted boards on short stilts, a deep porch and a zinc roof."""
    floor, height = 0.0035, 0.0095
    for x in (-width * 0.42, width * 0.42):
        for y in (-depth * 0.62, depth * 0.42):
            rod(TRUNK, (x, y, 0), (x, y, floor), 0.0006, 4)
    box(TIMBER, (width * 1.04, depth * 1.3, 0.0008), (0, -depth * 0.12, floor))
    block(colour, width, depth, height, z=floor)
    windows(width, height, 0, -depth / 2, floor, FRONT, 3, 1, (0.4, 0.45), sill=WHITE)
    pane(DOOR, 0.0032, 0.007, (0, -depth / 2 - PROUD * 2, floor + 0.0037), sheen=0)
    windows(depth, height, width / 2, 0, floor, RIGHT, 1, 1, (0.3, 0.45))
    windows(depth, height, -width / 2, 0, floor, LEFT, 1, 1, (0.3, 0.45))
    gable_roof(roof, width, depth, 0.0065, floor + height, colour)
    porch = -depth * 0.74
    slab(roof, [(-width * 0.54, porch, floor + 0.0078), (width * 0.54, porch, floor + 0.0078),
                (width * 0.54, -depth * 0.5, floor + 0.0096), (-width * 0.54, -depth * 0.5, floor + 0.0096)])
    for i in range(4):
        rod(WHITE, (width * (i / 3 - 0.5), porch + 0.0006, floor), (width * (i / 3 - 0.5), porch + 0.0006, floor + 0.0079), 0.00035, 4)
    with detail():
        for side in (-1, 1):
            for z in (0.0016, 0.003):
                box(WHITE, (width * 0.32, 0.0004, 0.0004), (side * width * 0.33, porch + 0.0006, floor + z))
        for i in range(3):
            box(TIMBER, (0.004, 0.0014, 0.0005), (0, porch - 0.0012 * (i + 0.4), floor - 0.0011 * (i + 1)))


def timber_block():
    """Town of the north-east: bright timber houses, palms and red soil."""

    def home(index):
        garden(0.041, 0.041, GRASS if index % 2 else SOIL_RED)
        with at((-0.002, 0.003, 0, -0.002)[index], 0.002, 0.0018):
            timber_house(0.025, 0.016, (PAINTED_BLUE, PAINTED_YELLOW, WHITE, PAINTED_PINK)[index],
                         (ZINC, SHEET_RED, ZINC, SHEET_GREEN)[index])
        if index % 2:
            palm(-0.0155, 0.014, 0.026, 0.002)
        else:
            tree(0.0155, 0.0145, 0.02, 0.002, LEAF_DARK)

    four_lots(home, SOIL_RED)


def cabin_house(width, depth, wall, roof):
    """Andean cabin: stone foot, log walls, a steep sheet roof with a gabled front window and a chimney."""
    height = 0.0085
    block(STONE, width + 0.001, depth + 0.001, 0.0022)
    block(wall, width, depth, height, z=0.002)
    top = height + 0.002
    windows(width, height, 0, -depth / 2, 0.002, FRONT, 3, 1, (0.4, 0.5), sill=WHITE)
    pane(DOOR, 0.0034, 0.0068, (0, -depth / 2 - PROUD * 2, 0.0056), sheen=0)
    with at(0, 0, 0, RIGHT):
        gable_roof(roof, depth, width, 0.0145, top, wall, overhang=0.003)
    pane(GLASS, 0.0058, 0.0052, (0, -depth / 2 - PROUD, top + 0.0044))
    block(STONE, 0.003, 0.003, 0.021, width * 0.3, depth * 0.2, 0.002)
    with detail():
        for i in range(5):
            for side in (-1, 1):
                box(LOG_DARK, (width + 0.0016, 0.0006, 0.0004), (0, side * depth / 2, 0.0034 + i * 0.0016))
        box(TIMBER, (width, 0.005, 0.0006), (0, -depth / 2 - 0.0025, 0.0022))
        for i in range(5):
            rod(TIMBER, (width * (i / 4 - 0.5), -depth / 2 - 0.0048, 0.002), (width * (i / 4 - 0.5), -depth / 2 - 0.0048, 0.0052), 0.0003, 4)


def cabin_block():
    """Patagonian town: steep-roofed cabins among conifers."""

    def home(index):
        garden(0.041, 0.041)
        with at((-0.004, 0.004, 0.002, -0.002)[index], 0, 0.0018):
            cabin_house(0.021, 0.019, (LOG, TIMBER, WHITE, LOG)[index],
                        (SHEET_GREEN, SHEET_RED, SLATE, SHEET_GREEN)[index])
        side = -1 if index in (1, 2) else 1
        conifer(side * 0.0155, 0.0125, 0.032, 0.002)
        with detail():
            conifer(side * 0.016, -0.006, 0.02, 0.002)
            for row in range(2):
                for i in range(3 - row):
                    cylinder(LOG_DARK, 0.0008, 0.005, (-side * 0.0165, 0.004 + i * 0.0017 + row * 0.0008, 0.0027 + row * 0.0014), 6,
                             (0, math.pi / 2, 0))

    four_lots(home, GRASS_DRY)


def statehouse():
    """Provincial government house: columned portico, two wings of tall windows, a balustrade and a flag mast."""
    lot()
    block(GRASS, 0.08, 0.026, 0.0008, 0, -0.03, 0.0015)
    block(PAVING, 0.016, 0.028, 0.0011, 0, -0.03, 0.0015)
    with at(0, 0.014, 0.0015):
        for side in (-1, 1):
            with at(side * 0.027):
                block(CREAM, 0.03, 0.036, 0.026)
                all_around(0.03, 0.036, 0.026, columns=(4, 4), floors=2, fill=(0.42, 0.62), sill=WHITE)
                parapet(WHITE, 0.0315, 0.0375, 0.026)
                box(STONE, (0.0306, 0.0366, 0.0008), (0, 0, 0.0132))
        block(CREAM, 0.026, 0.04, 0.031)
        windows(0.024, 0.026, 0, -0.02, 0.002, FRONT, 3, 2, (0.5, 0.66))
        columns(WHITE, 6, 0.024, 0.024, 0, -0.0245, 0.0035, 0.0012)
        block(WHITE, 0.028, 0.012, 0.003, 0, -0.021, 0.0275)
        pediment(WHITE, 0.029, 0.012, 0.0062, -0.021, 0.0305)
        steps(STONE, 0.026, 0.009, 3, -0.02)
        lathe(CREAM, [(0.0085, 0), (0.0085, 0.006)], 0, 0.004, 0.031, 12)
        dome(SLATE, 0.0088, 0.0085, 0, 0.004, 0.037, 12, 3)
        cylinder(WHITE, 0.0012, 0.004, (0, 0.004, 0.0472), 8)
    rod(STEEL, (0, -0.033, 0), (0, -0.033, 0.112), 0.0008, 6, 0.0005)
    ball(GOLD, 0.0014, (0, -0.033, 0.1125))
    cylinder(STONE, 0.004, 0.003, (0, -0.033, 0.003), 8)
    for side in (-1, 1):
        for x in (0.016, 0.034):
            tree(side * x, -0.034, 0.014, 0.002)


def church():
    """Cathedral on its square: two bell towers, a rose window, a tiled nave and a dome over the crossing."""
    lot()
    with at(0, 0.004, 0.0015):
        block(CREAM, 0.024, 0.056, 0.024, 0, 0.006)
        with at(0, 0.006, 0, RIGHT):
            gable_roof(TILE, 0.056, 0.024, 0.009, 0.024, CREAM, 0.0012)
        for side in (-1, 1):
            block(CREAM, 0.01, 0.046, 0.0135, side * 0.0165, 0.009)
            slab(TILE, [(side * 0.0118, -0.0145, 0.0185), (side * 0.0225, -0.0145, 0.0133),
                        (side * 0.0225, 0.0325, 0.0133), (side * 0.0118, 0.0325, 0.0185)][::side])
            windows(0.046, 0.0135, side * 0.0215, 0.009, 0, RIGHT * side, 5, 1, (0.3, 0.6), colour=CURTAIN)
            with at(side * 0.0165, -0.0225):
                block(CREAM, 0.0115, 0.0115, 0.038)
                block(WHITE, 0.013, 0.013, 0.0014, z=0.026)
                windows(0.0115, 0.011, 0, -0.00575, 0.027, FRONT, 1, 1, (0.45, 0.8), colour=STEEL_DARK)
                windows(0.0115, 0.011, 0.00575 * side, 0, 0.027, RIGHT * side, 1, 1, (0.45, 0.8), colour=STEEL_DARK)
                windows(0.0115, 0.02, 0, -0.00575, 0.003, FRONT, 1, 1, (0.28, 0.6), colour=CURTAIN)
                block(WHITE, 0.013, 0.013, 0.0014, z=0.038)
                lathe(SLATE, [(0.0066, 0), (0.0052, 0.004), (0.0014, 0.0075), (0.0008, 0.012)], 0, 0, 0.0394, 8, 30, math.pi / 8)
                cross(0.0512)
        block(CREAM, 0.0235, 0.004, 0.033, 0, -0.0225)
        pediment(WHITE, 0.0235, 0.005, 0.0055, -0.0225, 0.033)
        cylinder(CURTAIN, 0.0034, 0.0006, (0, -0.0247, 0.024), 12, (math.pi / 2, 0, 0))
        pane(DOOR, 0.0062, 0.0115, (0, -0.0245 - PROUD, 0.0068), sheen=0)
        for side in (-1, 1):
            pane(DOOR, 0.0032, 0.0078, (side * 0.0078, -0.0245 - PROUD, 0.005), sheen=0)
        steps(STONE, 0.034, 0.008, 3, -0.0275)
        lathe(CREAM, [(0.0092, 0), (0.0092, 0.0085)], 0, 0.018, 0.029, 12)
        with detail():
            for i in range(8):
                angle = i * math.pi / 4 + math.pi / 8
                with at(math.cos(angle) * 0.009, 0.018 + math.sin(angle) * 0.009, 0.031, angle + math.pi / 2):
                    pane(CURTAIN, 0.0026, 0.005, (0, -PROUD, 0.0025))
        dome(COPPER, 0.0098, 0.0105, 0, 0.018, 0.0375, 12, 4)
        cylinder(WHITE, 0.0018, 0.004, (0, 0.018, 0.0495), 8)
        with at(0, 0.018):
            cross(0.0515)
    for x in (-0.037, 0.037):
        for y in (-0.034, 0.0, 0.032):
            tree(x, y, 0.016, 0.0015)


def cross(z):
    with detail():
        box(GOLD, (0.0005, 0.0005, 0.005), (0, 0, z + 0.0025))
        box(GOLD, (0.0026, 0.0005, 0.0005), (0, 0, z + 0.0034))


def plaza():
    """The square of every town: crossing diagonal paths, lawns, a monument, a fountain and flowering jacarandas."""
    lot()
    for side in (-1, 1):
        for turn in (0, RIGHT):
            with at(0, 0, 0.0012, turn):
                verts = [(-0.032 * side, -0.038 * side), (0.032 * side, -0.038 * side), (0, -0.006 * side)]
                emit([(x, y, 0.0014) for x, y in verts], [(0, 1, 2)], GRASS, jitter=0.06)
    cylinder(STONE, 0.0085, 0.002, (0, 0, 0.0024), 16)
    block(STONE, 0.005, 0.005, 0.009, z=0.003, round_=0.0006)
    horseman(0.012)
    trees = [(0.022, 0.032), (-0.02, 0.031), (0.033, 0.006), (-0.033, 0.012), (0.03, -0.018), (-0.031, -0.02), (0.013, -0.033),
             (-0.012, -0.034)]
    for i, (x, y) in enumerate(trees):
        tree(x, y, 0.019 + (i % 3) * 0.003, 0.0015, JACARANDA if i % 3 == 0 else None)
    with detail():
        for i in range(8):
            angle = i * math.pi / 4 + 0.39
            box(TIMBER, (0.0036, 0.001, 0.0008), (math.cos(angle) * 0.0125, math.sin(angle) * 0.0125, 0.003), (0, 0, angle + RIGHT))
        for sx, sy in ((-1, -1), (1, 1)):
            torus(STONE, 0.0042, 0.0007, (sx * 0.011, sy * 0.022, 0.003))
            cylinder(WATER, 0.004, 0.0006, (sx * 0.011, sy * 0.022, 0.0028), 12)


def horseman(z):
    """Bronze equestrian statue, only a silhouette at this size."""
    with at(0, 0, z):
        box(BRONZE, (0.0022, 0.0062, 0.0024), (0, 0, 0.0042), round_=0.0006)
        for x in (-0.0007, 0.0007):
            for y in (-0.0022, 0.0022):
                rod(BRONZE, (x, y, 0), (x, y * 0.9, 0.0036), 0.0004, 4)
        rod(BRONZE, (0, -0.0024, 0.0046), (0, -0.0042, 0.0076), 0.0008, 5)
        rod(BRONZE, (0, 0.0002, 0.005), (0, 0.0002, 0.0092), 0.0009, 5, 0.0006)
        ball(BRONZE, 0.0008, (0, 0.0002, 0.01))
        rod(BRONZE, (0, 0, 0.0084), (0, -0.0034, 0.0098), 0.0003, 4)


def square(half, z):
    return [(-half, -half, z), (half, -half, z), (half, half, z), (-half, half, z)]


def street():
    """The roadway around one block, with lane marks, crossings and a few cars; blocks sit on it side by side."""
    size = 0.104
    middle = size / 2
    verge = middle + 0.012
    deck(ASPHALT, size, size, 0.0005)
    loft(VERGE, [square(verge, -0.08), square(verge, -0.009), square(middle, 0.0005)], caps=(False, False), jitter=0.01)
    with detail():
        for i in range(6):
            offset = -0.0375 + i * 0.015
            for turn in (0, RIGHT):
                with at(0, 0, 0, turn):
                    deck(WHITE, 0.007, 0.0004, 0.0007, offset, -middle + 0.0002)
        car(-0.022, -0.0488, 0.0005, RIGHT)
        car(0.018, -0.0488, 0.0005, RIGHT)
        car(0.0488, 0.014, 0.0005, BACK)
        car(-0.0488, -0.012, 0.0005, FRONT)


def stadium():
    """Football ground: a steep horseshoe of terraces, one tall straight stand, floodlights and a striped pitch."""
    lot(PAVING, 0.15)
    sides = 28

    def bowl(rx, ry, z):
        return [
            (math.copysign(abs(math.cos(a)) ** 0.62, math.cos(a)) * rx, math.copysign(abs(math.sin(a)) ** 0.62, math.sin(a)) * ry, z)
            for a in (i * math.tau / sides for i in range(sides))
        ]

    outer = [bowl(0.066, 0.052, 0.001), bowl(0.068, 0.054, 0.02), bowl(0.07, 0.056, 0.036)]
    loft(CONCRETE, outer, 40, (False, False))
    tiers = ((0.07, 0.056, 0.036), (0.056, 0.043, 0.02), (0.055, 0.042, 0.0165), (0.042, 0.03, 0.003))
    for (rx, ry, z), (nx, ny, nz), colour in zip(tiers, tiers[1:], (SKY, CONCRETE, WHITE)):
        loft(colour, [bowl(rx, ry, z), bowl(nx, ny, nz)], 40, (False, False), jitter=0.05)
    for i in range(6):
        shade = GRASS if i % 2 else LEAF_LIGHT
        x = -0.03 + i * 0.012
        deck(shade, 0.012, 0.049, 0.0031, x)
    deck(GRASS, 0.086, 0.062, 0.0028)
    block(WHITE, 0.09, 0.008, 0.052, 0, 0.058)
    windows(0.09, 0.044, 0, 0.054, 0.008, FRONT, 10, 4, (0.72, 0.6))
    box(WHITE, (0.094, 0.026, 0.0012), (0, 0.047, 0.054), (0.08, 0, 0))
    for i in range(20):
        angle = i * math.tau / 20
        if math.sin(angle) < 0.7:
            x = math.copysign(abs(math.cos(angle)) ** 0.62, math.cos(angle)) * 0.0685
            y = math.copysign(abs(math.sin(angle)) ** 0.62, math.sin(angle)) * 0.0545
            with detail():
                rod(WHITE, (x, y, 0), (x * 1.035, y * 1.035, 0.036), 0.0009, 4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * 0.064, sy * 0.05
            rod(STEEL, (x, y, 0), (x, y, 0.072), 0.0009, 5, 0.0006)
            box(WHITE, (0.011, 0.0012, 0.0062), (x, y, 0.0735), (-0.35 * sy, 0, sx * sy * 0.5))
    with detail():
        lines = 0.0033
        for width, depth, x, y in ((0.066, 0.0005, 0, 0.023), (0.066, 0.0005, 0, -0.023), (0.0005, 0.046, 0, 0), (0.0005, 0.046, 0.033, 0),
                                   (0.0005, 0.046, -0.033, 0)):
            deck(WHITE, width, depth, lines, x, y)
        torus(WHITE, 0.0066, 0.0002, (0, 0, lines), segments=16, sides=3)


MODELS = (
    tower, apartment, house, chalet, adobe_block, timber_block, cabin_block, statehouse, church, plaza, street, stadium,
)
