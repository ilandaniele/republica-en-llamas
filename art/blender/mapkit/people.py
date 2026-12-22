"""People: squads of soldiers and rebels, gendarmes and the march."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403

FIGHTER = 0.044
#: How the members of a squad hold their rifle.
PATROL, AIM = "patrol", "aim"


def person(shirt, trousers, skin, boots=BLACK, stride=0.1, arms=None):
    """A standing figure one unit tall, facing -Y; `arms` are (elbow, hand) for the left and right side."""
    for side in (-1, 1):
        hip, foot = (side * 0.065, 0, 0.5), (side * 0.085, side * stride, 0.04)
        knee = (side * 0.08, side * stride * 0.4 - 0.03, 0.27)
        rod(trousers, hip, knee, 0.066, 6, 0.052)
        rod(trousers, knee, foot, 0.052, 6, 0.042)
        box(boots, (0.085, 0.17, 0.07), (foot[0], foot[1] - 0.03, 0.035))
    waist = [(-0.12, 0.05), (-0.12, -0.05), (0, -0.075), (0.12, -0.05), (0.12, 0.05), (0, 0.075)]
    loft(shirt, [[(x * sx, y * sy, z) for x, y in waist] for sx, sy, z in ((0.95, 1, 0.47), (1, 1, 0.6), (1.35, 1.25, 0.76), (0.8, 0.8, 0.84))],
         55, jitter=0.02)
    rod(skin, (0, 0, 0.82), (0, -0.005, 0.88), 0.04, 6)
    ball(skin, 0.072, (0, -0.012, 0.93), (0.9, 1, 1.12), 1)
    for side, (elbow, hand) in zip((-1, 1), arms or (((-0.2, 0.02, 0.62), (-0.2, -0.05, 0.47)), ((0.2, 0.02, 0.62), (0.2, -0.05, 0.47)))):
        rod(shirt, (side * 0.155, 0, 0.785), elbow, 0.046, 6, 0.04)
        rod(shirt, elbow, hand, 0.04, 6, 0.032)
        with detail():
            ball(skin, 0.034, hand)


def rifle(start, end, stock=BLACK):
    rod(BLACK, start, end, 0.013, 5)
    along = Vector(end) - Vector(start)
    middle = Vector(start) + along * 0.3
    beam(stock, start, middle, 0.028, 0.06)
    with detail():
        beam(BLACK, middle, Vector(start) + along * 0.55, 0.03, 0.04)
        box(BLACK, (0.02, 0.04, 0.09), tuple(Vector(start) + along * 0.36 + Vector((0, 0, -0.06))))


def fighter(stance=PATROL, shirt=UNIFORM, trousers=UNIFORM, vest=OLIVE_DARK, skin=SKIN, stock=BLACK):
    """An armed figure one unit tall, without headgear."""
    if stance == AIM:
        person(shirt, trousers, skin, stride=0.15, arms=(((-0.16, -0.2, 0.68), (-0.02, -0.36, 0.79)), ((0.2, -0.1, 0.66), (0.07, -0.16, 0.77))))
        rifle((0.07, -0.04, 0.8), (0.03, -0.62, 0.84), stock)
    else:
        person(shirt, trousers, skin, arms=(((-0.21, -0.03, 0.62), (-0.08, -0.17, 0.6)), ((0.21, -0.02, 0.6), (0.13, -0.15, 0.5))))
        rifle((0.17, -0.13, 0.47), (-0.2, -0.21, 0.77), stock)
    loft(vest, [[(x * s, y * s, z) for x, y in ((-0.13, 0.09), (-0.13, -0.09), (0.13, -0.09), (0.13, 0.09))] for s, z in ((0.95, 0.56), (1.12, 0.78))])


def helmet(colour=OLIVE_DARK):
    lathe(colour, [(0.1, 0.915), (0.092, 0.965), (0.068, 1.005), (0.02, 1.025)], sides=8, smooth=80)


def soldier():
    """Army fire team: four soldiers in helmets and vests, two covering while two advance."""
    for x, y, turn, stance in ((-0.02, -0.014, 0.25, AIM), (0.018, -0.02, -0.2, PATROL), (-0.012, 0.017, 0.1, PATROL), (0.026, 0.014, -0.45, AIM)):
        with at(x, y, 0, turn, FIGHTER):
            fighter(stance)
            helmet()
            box(OLIVE, (0.2, 0.11, 0.24), (0, 0.14, 0.7))
            with detail():
                box(UNIFORM, (0.24, 0.07, 0.06), (0, 0.14, 0.86))
                for px in (-0.07, 0, 0.07):
                    box(OLIVE, (0.055, 0.03, 0.08), (px, -0.115, 0.62))
                rod(BLACK, (0.08, 0.17, 0.8), (0.1, 0.19, 1.15), 0.006, 3)


def rebel():
    """Rebel band: three civilians with rifles and covered faces round a red and black flag."""
    for index, (x, y, turn, stance) in enumerate(((-0.019, -0.012, 0.35, AIM), (0.02, -0.014, -0.25, PATROL), (0.002, 0.018, 0, PATROL))):
        shirt = ((0.62, 0.44, 0.24), (0.36, 0.40, 0.48), (0.55, 0.28, 0.22))[index]
        with at(x, y, 0, turn, FIGHTER):
            fighter(stance, shirt, TROUSERS[index], LOG_DARK, SKINS[index], TIMBER)
            lathe(RED if index != 1 else BLACK, [(0.05, 0.84), (0.082, 0.875), (0.08, 0.93)], sides=8, smooth=60)
            if index == 1:
                lathe(OLIVE_DARK, [(0.082, 0.955), (0.084, 0.985), (0.05, 1.02)], sides=8)
                with detail():
                    box(OLIVE_DARK, (0.11, 0.09, 0.012), (0, -0.1, 0.965))
            else:
                ball(BLACK if index else TRUNK, 0.075, (0, 0.012, 0.965), (0.98, 1, 0.8), 1)
    rod(TIMBER, (0.008, 0.012, 0.012), (0.012, 0.03, 0.092), 0.0011, 5)
    flag(0.012, 0.03, 0.064, 0.038, 0.026, (RED, BLACK))


def marcher(x, y, index):
    """A demonstrator of the crowd: a few triangles from afar, arms and hair up close."""
    shirt = CLOTHES[index * 5 % len(CLOTHES)]
    with at(x, y, 0, sketch.rng.uniform(-0.3, 0.3), 0.021 * (1 + (index * 7 % 5) * 0.04)):
        cylinder(TROUSERS[index % 3], 0.1, 0.5, (0, 0, 0.25), 4, radius2=0.12)
        cylinder(shirt, 0.12, 0.36, (0, 0, 0.66), 5, radius2=0.18)
        lathe(SKINS[index % 3], [(0.02, 0.84), (0.105, 0.95), (0.02, 1.06)], sides=5, smooth=SMOOTH)
        with detail():
            ball((0.16, 0.11, 0.08), 0.105, (0, 0.03, 0.985), (1, 1, 0.9), 0)
            for side in (-1, 1):
                raised = (index + side) % 4 == 0
                rod(shirt, (side * 0.17, 0, 0.8), (side * 0.24, -0.08, 1.16 if raised else 0.52), 0.045, 4)


def banner(x, y, width, height, cloth, lettering):
    """A cloth between two poles, leaning back to face the high camera; bars stand in for painted letters."""
    for side in (-1, 1):
        rod(TIMBER, (x + side * width / 2, y, 0), (x + side * width / 2, y + 0.004, height), 0.0005, 4)
    lean = (-0.6, 0, 0)
    box(cloth, (width, 0.0006, 0.0115), (x, y, height - 0.004), lean, jitter=0.01)
    letters = int(width / 0.007)
    for i in range(letters):
        if i % 4 != 3:
            box(lettering, (0.0044, 0.0008, 0.0052 + (i % 2) * 0.001), (x + (i - (letters - 1) / 2) * 0.0066, y - 0.0002, height - 0.004), lean)


def protest():
    """A march filling the street: a dense column behind painted banners, with Argentine flags and a drum."""
    index = 0
    for row in range(8):
        for column in range(8):
            if row == 0 and column in (0, 7):
                continue
            jitter = sketch.rng.uniform(-0.002, 0.002)
            marcher(-0.056 + column * 0.0155 + (row % 2) * 0.005 + jitter, -0.036 + row * 0.0122 - jitter, index)
            index += 1
    banner(0, -0.046, 0.108, 0.02, WHITE, RED)
    banner(-0.026, -0.004, 0.052, 0.04, RED, WHITE)
    banner(0.032, 0.022, 0.046, 0.042, BLUE, WHITE)
    for x, y, width in ((0.05, -0.024, 0.026), (-0.054, 0.02, 0.026), (0.006, 0.042, 0.022)):
        rod(TIMBER, (x, y, 0), (x, y, 0.058), 0.0006, 4)
        flag(x, y, 0.041, width, 0.0165)
    for x, y in ((-0.014, -0.054), (0.026, -0.054)):
        marcher(x, y, index)
        index += 1
        with detail():
            cylinder(WHITE, 0.0042, 0.0046, (x + 0.001, y - 0.005, 0.0125), 10, (0.5, 0, 0))
            cylinder(BLUE, 0.0044, 0.003, (x + 0.001, y - 0.005, 0.0125), 10, (0.5, 0, 0))


MODELS = (soldier, rebel, protest)
