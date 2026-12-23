"""Ports: the container ship and the quay with its gantry crane."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

BOX = (0.0056, 0.0142, 0.0056)


def stack(x, y, z, levels, seed, size=BOX):
    for level in range(levels):
        colour = CONTAINERS[(seed * 3 + level * 2) % len(CONTAINERS)]
        box(colour, size, (x, y, z + size[2] * (level + 0.5)), jitter=0.05)
        with detail():
            for end in (-1, 1):
                pane(tuple(c * 0.8 for c in colour), size[0] * 0.86, size[2] * 0.84, (x, y + end * size[1] / 2, z + size[2] * (level + 0.5)),
                     BACK if end > 0 else FRONT, sheen=0)
            for i in range(5):
                offset = (i - 2) * size[1] * 0.19
                box(tuple(c * 0.86 for c in colour), (size[0] * 1.015, size[1] * 0.05, size[2] * 0.86), (x, y + offset, z + size[2] * (level + 0.5)))


def section(y, half, keel, top, flare):
    """Half-breadths of the hull at one station, from the port rail under the keel to starboard."""
    side = [(1.0, top), (flare, (keel + top) * 0.5), (flare * 0.86, keel + 0.0012), (0.0, keel)]
    return [(-half * u, y, z) for u, z in side] + [(half * u, y, z) for u, z in side[-2::-1]]


def ship():
    """Container ship: a flared hull with its red waterline, box bays, a tall aft bridge and a funnel."""
    stations = [(0.083, 0.0135, 0.004, 0.0215, 0.8), (0.07, 0.0165, 0.0, 0.021, 0.95), (0.03, 0.0172, 0.0, 0.0205, 1.0), (-0.035, 0.0172, 0.0, 0.0205, 1.0),
                (-0.06, 0.0142, 0.0, 0.0215, 0.78), (-0.08, 0.0082, 0.0, 0.0235, 0.5), (-0.096, 0.0012, 0.003, 0.0262, 0.4)]
    # The keel sits under the water: the sea hides the first millimetres of red.
    rings = [section(*station) for station in stations]
    loft(BLUE, rings, 40, (True, True), closed=False, jitter=0.02)
    low = [[(x * 1.012, y, min(z, 0.0048)) for x, y, z in points] for points in rings]
    loft(RED, low, 40, (False, False), closed=False, jitter=0.02)
    for (y0, half0, _, top0, _), (y1, half1, _, top1, _) in zip(stations, stations[1:]):
        slab(STONE_DARK, [(-half0, y0, top0 - 0.0008), (-half1, y1, top1 - 0.0008), (half1, y1, top1 - 0.0008), (half0, y0, top0 - 0.0008)])
    for side in (-1, 1):
        for (y0, half0, _, top0, _), (y1, half1, _, top1, _) in zip(stations, stations[1:]):
            beam(WHITE, (side * half0, y0, top0), (side * half1, y1, top1), 0.0008)
    for bay in range(7):
        y = 0.041 - bay * 0.0156
        for column in range(5):
            if bay == 6 and column in (0, 4):
                continue
            stack((column - 2) * 0.0062, y, 0.0205, 2 + (bay * 5 + column * 3) % 3, bay * 5 + column)
    with at(0, 0.0625, 0.0205):
        block(WHITE, 0.03, 0.0125, 0.021)
        windows(0.03, 0.019, 0, -0.00625, 0.001, FRONT, 7, 4, (0.5, 0.4))
        windows(0.03, 0.019, 0, 0.00625, 0.001, BACK, 7, 4, (0.5, 0.4))
        block(WHITE, 0.0355, 0.0085, 0.0056, 0, -0.001, 0.021)
        windows(0.0345, 0.0056, 0, -0.00525, 0.021, FRONT, 9, 1, (0.86, 0.5))
        rod(WHITE, (0, 0, 0.0266), (0, 0, 0.039), 0.0007, 5)
        box(ORANGE, (0.0042, 0.0095, 0.0036), (0.0166, 0.001, 0.0135), round_=0.001)
        with detail():
            box(WHITE, (0.0085, 0.0008, 0.0008), (0, 0, 0.0345))
            box(ORANGE, (0.0042, 0.0095, 0.0036), (-0.0166, 0.001, 0.0135), round_=0.001)
            ball(WHITE, 0.0016, (0.006, 0, 0.0285))
    with at(0, 0.0755, 0.0205):
        block(BLUE, 0.0085, 0.0085, 0.0225, round_=0.0008)
        block(WHITE, 0.0088, 0.0088, 0.0036, z=0.0145)
        block(BLACK, 0.0068, 0.0068, 0.0016, z=0.0225)
    rod(YELLOW, (0, -0.079, 0.0225), (0, -0.079, 0.036), 0.0007, 5)


def crane():
    """Container quay: a ship-to-shore gantry with its long boom, over stacks, a reach truck and a warehouse."""
    block(CONCRETE, 0.15, 0.13, 0.014, 0, 0.025, -0.0125, jitter=0.02)
    legs_x, near, far, deck_z = 0.021, -0.028, 0.006, 0.066
    for sx in (-1, 1):
        for y in (near, far):
            beam(RED, (sx * legs_x, y, 0.0015), (sx * legs_x * 0.9, y, deck_z), 0.0042)
            box(BLACK, (0.007, 0.004, 0.0032), (sx * legs_x, y, 0.0032))
        beam(RED, (sx * legs_x * 0.96, near, 0.026), (sx * legs_x * 0.96, far, 0.026), 0.0034)
        beam(RED, (sx * legs_x, near, 0.026), (sx * legs_x * 0.92, far, deck_z), 0.0022)
        beam(RED, (sx * 0.006, 0.05, deck_z + 0.002), (sx * 0.006, -0.112, deck_z + 0.002), 0.0028, 0.0042)
        beam(RED, (sx * legs_x * 0.9, near, deck_z), (sx * 0.004, near, 0.094), 0.0028)
        rod(STEEL, (sx * 0.004, near, 0.094), (sx * 0.006, -0.106, deck_z + 0.004), 0.0007, 4)
        rod(STEEL, (sx * 0.004, near, 0.094), (sx * 0.006, -0.066, deck_z + 0.004), 0.0007, 4)
        rod(STEEL, (sx * 0.004, near, 0.094), (sx * 0.006, 0.046, deck_z + 0.004), 0.0007, 4)
    for y in (near, far):
        beam(RED, (-legs_x * 0.92, y, deck_z), (legs_x * 0.92, y, deck_z), 0.004)
    with detail():
        for i in range(11):
            y = 0.046 - i * 0.0155
            beam(RED, (-0.006, y, deck_z + 0.002), (0.006, y - 0.007, deck_z + 0.002), 0.001)
        for sx in (-1, 1):
            deck(YELLOW, 0.0012, 0.12, 0.0018, sx * legs_x + 0.004, 0.025)
    box(WHITE, (0.016, 0.018, 0.009), (0, 0.034, deck_z + 0.0085), round_=0.0008)
    box(WHITE, (0.0068, 0.0068, 0.0058), (0.0095, -0.058, deck_z - 0.004))
    pane(GLASS, 0.0056, 0.0034, (0.0095, -0.0614 - PROUD, deck_z - 0.004))
    for sx in (-1, 1):
        rod(BLACK, (sx * 0.002, -0.066, deck_z), (sx * 0.002, -0.066, 0.036), 0.0004, 3)
    stack(0, -0.066, 0.029, 1, 2)
    for row in range(3):
        for column in range(4):
            stack(-0.066 + column * 0.0066, 0.004 + row * 0.0168, 0.0015, 1 + (row * 5 + column * 3) % 4, row * 4 + column)
            stack(0.037 + column * 0.0066, 0.004 + row * 0.0168, 0.0015, 1 + (row * 3 + column * 5) % 4, row * 4 + column + 7)
    with at(0.004, 0.073, 0.0015):
        block(STUCCO, 0.1, 0.022, 0.014)
        gable_roof(ZINC, 0.1, 0.022, 0.0055, 0.014, STUCCO)
        windows(0.1, 0.014, 0, -0.011, -0.0014, FRONT, 6, 1, (0.6, 0.66), colour=STEEL_DARK)
    truck(-0.004, -0.0115, 0.0015, RIGHT, WHITE, CONTAINERS[1], 0.03)


def islet():
    """A low river island, flat on top, where an army with no room ashore makes its camp."""
    def shore(radius, z, seed):
        points = []
        for i in range(36):
            angle = i * math.tau / 36
            wave = 1 + 0.07 * math.sin(angle * 3 + 1.1) + 0.045 * math.sin(angle * 5 + 0.4) + 0.02 * math.sin(angle * 9 + seed)
            points.append((math.cos(angle) * radius * wave * 1.12, math.sin(angle) * radius * wave * 0.94, z))
        return points

    loft(SOIL, [shore(0.265, -0.012, 0), shore(0.25, 0.002, 0), shore(0.232, 0.01, 1)], 60, (False, False), jitter=0.02)
    loft(GRASS_DRY, [shore(0.232, 0.01, 1), shore(0.215, 0.022, 2)], 60, (False, False), jitter=0.03)
    loft(GRASS, [shore(0.215, 0.022, 2), shore(0.195, 0.0275, 3), shore(0.1, 0.0285, 3)], 60, (False, True), jitter=0.03)
    for i in range(16):
        angle = i * 2.399963
        reach = 0.19 + (i % 3) * 0.012
        x, y = math.cos(angle) * reach * 1.1, math.sin(angle) * reach * 0.92
        if y < -0.06:
            continue
        tree(x, y, 0.024 + (i % 4) * 0.004, 0.022, spread=1.2)


MODELS = (ship, crane, islet)
