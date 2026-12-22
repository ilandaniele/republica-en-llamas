"""Troop and police vehicles, and the barricade that stops them. They all face -Y."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .people import FIGHTER, fighter
from .sketch import *  # noqa: F403

ACROSS = (0, RIGHT, 0)


def wheel(x, y, radius, width, hub=STEEL_DARK, sides=12):
    cylinder(TIRE, radius, width, (x, y, radius), sides, ACROSS)
    with detail():
        cylinder(hub, radius * 0.55, width * 1.12, (x, y, radius), 8, ACROSS)


def tank():
    """Medium battle tank: long tracks over seven road wheels, raked nose, wedge turret set back and a sleeved gun."""
    track = [(-0.047, 0.006), (-0.038, 0.0), (0.04, 0.0), (0.05, 0.0075), (0.05, 0.0135), (0.043, 0.0165), (-0.045, 0.0165), (-0.0525, 0.012)]
    for side in (-1, 1):
        x = side * 0.0198
        side_profile(TIRE, track, 0.0098, x)
        for i in range(6):
            cylinder(OLIVE_DARK, 0.0056, 0.0108, (x, -0.034 + i * 0.0142, 0.0062), 10, ACROSS)
        for y in (-0.0465, 0.0455):
            cylinder(OLIVE_DARK, 0.0036, 0.0108, (x, y, 0.0112), 8, ACROSS)
        with detail():
            for i in range(20):
                box(STEEL_DARK, (0.0102, 0.0012, 0.0008), (x, -0.036 + i * 0.004, 0.0168))
        box(OLIVE, (0.0112, 0.096, 0.0014), (x, 0, 0.0186), jitter=0.02)
        box(OLIVE, (0.0008, 0.086, 0.0052), (side * 0.0252, 0.002, 0.016), jitter=0.05)
    hull = [(-0.05, 0.0085), (0.048, 0.0085), (0.05, 0.0215), (-0.018, 0.0215), (-0.0545, 0.0125)]
    side_profile(OLIVE, hull, 0.0295, jitter=0.02)
    with detail():
        for i in range(5):
            box(OLIVE_DARK, (0.022, 0.0016, 0.0006), (0, 0.032 + i * 0.0032, 0.0217))
        for side in (-1, 1):
            box(YELLOW, (0.0022, 0.001, 0.0014), (side * 0.0115, -0.047, 0.0165))
            box(OLIVE_DARK, (0.006, 0.02, 0.003), (side * 0.02, 0.026, 0.0205))
        beam(STEEL_DARK, (-0.012, 0.05, 0.0165), (0.012, 0.05, 0.0165), 0.0012)
    with at(0, 0.006, 0.0215):
        low = [(-0.0165, 0.017), (-0.0165, -0.004), (-0.0075, -0.0195), (0.0075, -0.0195), (0.0165, -0.004), (0.0165, 0.017), (0.011, 0.025), (-0.011, 0.025)]
        loft(OLIVE, [[(x, y, z) for x, y in low] if s == 1 else [(x * s, 0.004 + (y - 0.004) * s, z) for x, y in low]
                     for s, z in ((1, 0.0012), (1, 0.0062), (0.8, 0.0128))], jitter=0.03)
        cylinder(OLIVE_DARK, 0.0125, 0.0014, (0, 0.002, 0.0006), 14)
        box(OLIVE_DARK, (0.0085, 0.007, 0.0072), (0, -0.0195, 0.0066), round_=0.001)
        rod(OLIVE, (0, -0.02, 0.007), (0, -0.069, 0.0088), 0.0018, 8, 0.0015)
        rod(OLIVE_DARK, (0, -0.043, 0.0078), (0, -0.05, 0.0081), 0.0024, 8)
        rod(OLIVE_DARK, (0, -0.069, 0.0088), (0, -0.0725, 0.0089), 0.0021, 8)
        lathe(OLIVE_DARK, [(0.0052, 0), (0.0048, 0.0022)], 0.006, 0.004, 0.0126, 10, 30)
        cylinder(OLIVE_LIGHT, 0.0036, 0.0008, (-0.0062, 0.006, 0.0132), 10)
        with detail():
            rod(BLACK, (0.006, 0.002, 0.0168), (0.006, -0.013, 0.0178), 0.0006, 5)
            box(BLACK, (0.0018, 0.006, 0.002), (0.006, 0.001, 0.0166))
            for side in (-1, 1):
                for i in range(4):
                    rod(OLIVE_DARK, (side * 0.0145, -0.002 + i * 0.0024, 0.0075), (side * 0.0185, -0.0036 + i * 0.0024, 0.0098), 0.0009, 5)
            box(OLIVE_DARK, (0.02, 0.005, 0.0044), (0, 0.0245, 0.0068))
            rod(STEEL_DARK, (-0.011, 0.018, 0.011), (-0.012, 0.02, 0.036), 0.0003, 3)
            rod(STEEL_DARK, (0.011, 0.018, 0.011), (0.0115, 0.021, 0.03), 0.0003, 3)


def apc():
    """Eight-wheeled armoured carrier: boat-shaped hull, side hatches and a small cannon turret."""
    for side in (-1, 1):
        for i, y in enumerate((-0.034, -0.0145, 0.0105, 0.03)):
            wheel(side * 0.0185, y, 0.0082, 0.0066)
    lower = [(-0.045, 0.0125), (-0.034, 0.0065), (0.042, 0.0065), (0.05, 0.014), (0.05, 0.0165), (-0.053, 0.0165)]
    side_profile(OLIVE_DARK, lower, 0.03)
    rings = [
        [(-0.02, 0.05, 0.0165), (-0.02, -0.0525, 0.0165), (0.02, -0.0525, 0.0165), (0.02, 0.05, 0.0165)],
        [(-0.021, 0.05, 0.0195), (-0.021, -0.047, 0.0195), (0.021, -0.047, 0.0195), (0.021, 0.05, 0.0195)],
        [(-0.0145, 0.048, 0.0305), (-0.0145, -0.023, 0.0305), (0.0145, -0.023, 0.0305), (0.0145, 0.048, 0.0305)],
    ]
    loft(OLIVE, rings, jitter=0.03)
    with at(0, 0.0, 0.0305):
        lathe(OLIVE_DARK, [(0.0092, 0), (0.0092, 0.0012)], sides=12)
        loft(OLIVE_LIGHT, [[(x * s, y * s, z) for x, y in ((-0.0085, 0.009), (-0.0085, -0.006), (-0.004, -0.0105), (0.004, -0.0105), (0.0085, -0.006), (0.0085, 0.009))]
                           for s, z in ((1, 0.001), (0.78, 0.0085))])
        rod(OLIVE_DARK, (0, -0.009, 0.005), (0, -0.034, 0.0066), 0.0009, 6)
        rod(BLACK, (0, -0.034, 0.0066), (0, -0.0365, 0.0068), 0.0013, 6)
    for x in (-0.0065, 0.0065):
        box(OLIVE_DARK, (0.0085, 0.0105, 0.001), (x, 0.0265, 0.0309))
        pane(GLASS, 0.0062, 0.0026, (x * 1.1, -0.0405, 0.0235), sheen=0.2)
    with detail():
        for side in (-1, 1):
            box(OLIVE_DARK, (0.0012, 0.017, 0.0075), (side * 0.0182, 0.024, 0.0245), (0, side * -0.54, 0))
            box(YELLOW, (0.003, 0.001, 0.0016), (side * 0.015, -0.0508, 0.0182))
            rod(STEEL_DARK, (side * 0.0125, 0.042, 0.0305), (side * 0.013, 0.046, 0.054), 0.0003, 3)
            for i in range(3):
                rod(OLIVE_DARK, (side * 0.0075, -0.001 + i * 0.0022, 0.0355), (side * 0.0108, -0.002 + i * 0.0022, 0.0378), 0.0007, 4)
        box(OLIVE_DARK, (0.028, 0.0012, 0.0062), (0, -0.0488, 0.0215), (-0.9, 0, 0))


def cab(colour, outline, width, glass_width, roof):
    """A car cabin: glass all round under a painted roof (front, back, height)."""
    side_profile(GLASS, outline, glass_width)
    front, back, z = roof
    box(colour, (width, back - front, 0.0011), (0, (front + back) / 2, z), round_=0.0004)


def police_car():
    """Argentine police pickup: white with blue flanks, light bar, bull bar and a crew cab."""
    for y in (-0.0265, 0.0255):
        for side in (-1, 1):
            wheel(side * 0.0158, y, 0.0066, 0.005, STEEL)
    body = [(-0.0435, 0.0055), (0.0445, 0.0055), (0.0445, 0.0165), (0.019, 0.0172), (-0.0175, 0.0172), (-0.0405, 0.0152), (-0.0435, 0.012)]
    side_profile(WHITE, body, 0.033, jitter=0.01)
    box(BLUE, (0.0334, 0.082, 0.0034), (0, 0.001, 0.0118))
    cab(WHITE, [(-0.0195, 0.0172), (0.0165, 0.0172), (0.0145, 0.0262), (-0.0085, 0.0262)], 0.0272, 0.0284, (-0.0098, 0.0152, 0.0266))
    for y in (-0.0025, 0.0155):
        box(WHITE, (0.0289, 0.0016, 0.0092), (0, y, 0.0216))
    box(BLACK, (0.027, 0.0225, 0.0006), (0, 0.031, 0.0173))
    for side in (-1, 1):
        box(WHITE, (0.0024, 0.0255, 0.003), (side * 0.0152, 0.0315, 0.0184))
        box(RED if side < 0 else BLUE, (0.0092, 0.0042, 0.0028), (side * 0.0052, 0.001, 0.0286), round_=0.0006)
        pane(YELLOW, 0.0052, 0.0026, (side * 0.0122, -0.0424, 0.0136), sheen=0.3)
        with detail():
            box(WHITE, (0.0022, 0.0016, 0.0022), (side * 0.0172, -0.0145, 0.0186))
            pane(RED, 0.003, 0.004, (side * 0.0146, 0.0447, 0.0135), BACK, sheen=0)
            rod(BLACK, (side * 0.011, 0.0185, 0.0172), (side * 0.011, 0.0185, 0.0268), 0.0008, 5)
            box(BLACK, (0.0004, 0.004, 0.0005), (side * 0.0168, 0.002, 0.0155))
    box(STEEL_DARK, (0.031, 0.0022, 0.0034), (0, -0.0442, 0.0075), round_=0.0006)
    pane(BLACK, 0.016, 0.0028, (0, -0.0432, 0.0136), sheen=0)
    with detail():
        rod(BLACK, (-0.011, 0.0185, 0.0268), (0.011, 0.0185, 0.0268), 0.0008, 5)
        for x in (-0.006, 0.006):
            rod(BLACK, (x, -0.0452, 0.006), (x, -0.0452, 0.0145), 0.0007, 5)
        rod(BLACK, (-0.0095, -0.0452, 0.0145), (0.0095, -0.0452, 0.0145), 0.0007, 5)
        rod(BLACK, (0.01, 0.012, 0.027), (0.011, 0.014, 0.043), 0.0002, 3)


def gendarme():
    """Gendarmeria patrol: a green canvas-backed 4x4 truck and two gendarmes in berets."""
    with at(-0.008):
        for y in (-0.0275, 0.0155, 0.0315):
            for side in (-1, 1):
                wheel(side * 0.0152, y, 0.0074, 0.0056)
        side_profile(GENDARME_GREEN, [(-0.044, 0.0075), (-0.0095, 0.0075), (-0.0095, 0.0205), (-0.0245, 0.0205), (-0.0425, 0.0185), (-0.044, 0.016)], 0.0305)
        cab(GENDARME_GREEN, [(-0.0265, 0.0205), (-0.0095, 0.0205), (-0.0095, 0.0308), (-0.0205, 0.0308)], 0.0272, 0.0282, (-0.0218, -0.0088, 0.0312))
        box(GENDARME_GREEN, (0.0286, 0.0022, 0.0104), (0, -0.0106, 0.0256))
        box(STEEL_DARK, (0.024, 0.052, 0.003), (0, 0.0165, 0.0095))
        box(GENDARME_GREEN, (0.0315, 0.05, 0.0068), (0, 0.0175, 0.0145))
        box(WHITE, (0.0319, 0.05, 0.0016), (0, 0.0175, 0.0145))
        arch_ = [(math.cos(i * math.pi / 8) * 0.0152, math.sin(i * math.pi / 8) ** 0.7 * 0.0082) for i in range(9)]
        rings = [[(x, y, 0.0178 + z + 0.007) for x, z in arch_] + [(-0.0152, y, 0.0178), (0.0152, y, 0.0178)] for y in (0.0425, -0.0072)]
        loft(OLIVE_LIGHT, rings, 40, jitter=0.03)
        with detail():
            for i in range(4):
                y = -0.004 + i * 0.0145
                loft(OLIVE, [[(x * 1.02, y + dy, 0.0178 + z * 1.04 + 0.007) for x, z in arch_] for dy in (0.0006, -0.0006)], 40, (False, False))
            box(BLACK, (0.024, 0.0014, 0.0055), (0, -0.0442, 0.0125))
            for side in (-1, 1):
                rod(BLACK, (side * 0.0165, -0.022, 0.024), (side * 0.0165, -0.022, 0.028), 0.0008, 4)
        for side in (-1, 1):
            pane(YELLOW, 0.0036, 0.0034, (side * 0.0125, -0.0444, 0.0165), sheen=0.3)
        box(BLUE, (0.013, 0.003, 0.0022), (0, -0.0155, 0.0326), round_=0.0005)
    for x, y, turn in ((0.024, -0.028, -0.3), (0.028, 0.008, 0.35)):
        with at(x, y, 0, turn, FIGHTER * 0.92):
            fighter(shirt=OLIVE_LIGHT, trousers=OLIVE, vest=GENDARME_GREEN)
            lathe(GENDARME_GREEN, [(0.078, 0.955), (0.112, 0.985), (0.06, 1.012)], 0.02, 0.0, 0, 9, 60)


def barricade():
    """Picket: stacked tyres, pallets, a drum, a torn road sign and rubble over a scorched street."""
    scorch = [(math.cos(i * math.tau / 14) * 0.066 * (1 + 0.14 * math.sin(i * 5.1)), math.sin(i * math.tau / 14) * 0.036 * (1 + 0.16 * math.sin(i * 3.3)))
              for i in range(14)]
    prism((0.2, 0.19, 0.18), scorch, 0.0012, (0, 0, -0.0004))
    for x, y, height in ((-0.04, 0.004, 4), (-0.018, -0.004, 5), (0.006, 0.002, 3), (0.03, -0.004, 4), (-0.029, 0.018, 2), (0.018, 0.016, 2)):
        for level in range(height):
            tone = TIRE if level % 2 else (0.2, 0.2, 0.21)
            torus(tone, 0.0074, 0.0032, (x + math.sin(level * 2.4 + x * 90) * 0.0012, y + math.cos(level * 1.9) * 0.0012, 0.0034 + level * 0.0052), segments=9, sides=4)
    torus(TIRE, 0.0074, 0.0032, (0.05, 0.012, 0.0095), (1.25, 0, 0.7), 9, 4)
    for x, y, turn, lean in ((-0.004, -0.0175, 0.15, 1.1), (0.043, -0.016, -0.35, 0.95)):
        with at(x, y, 0.0085, turn):
            for i in range(5):
                offset = -0.0088 + i * 0.0044
                box(TIMBER, (0.024, 0.0008, 0.003), (0, -offset * math.cos(lean), offset * math.sin(lean)), (lean - RIGHT, 0, 0), jitter=0.12)
            for px in (-0.0105, 0, 0.0105):
                beam(LOG_DARK, (px, 0.0098 * math.cos(lean) + 0.001, -0.0098 * math.sin(lean)),
                     (px, -0.0098 * math.cos(lean) + 0.001, 0.0098 * math.sin(lean)), 0.0014)
    lathe(BLUE, [(0.0052, 0), (0.0052, 0.0048), (0.0055, 0.005), (0.0052, 0.0054), (0.0052, 0.0135)], 0.055, -0.007, 0.0008, 12, 50)
    beam(TIMBER, (-0.05, -0.012, 0.003), (0.0, 0.01, 0.027), 0.0022, 0.0036)
    beam(LOG_DARK, (0.052, 0.014, 0.002), (0.012, -0.004, 0.026), 0.002, 0.0032)
    rod(STEEL, (-0.052, 0.012, 0.002), (-0.03, 0.002, 0.034), 0.0008, 5)
    cylinder(RED, 0.0068, 0.0007, (-0.0296, 0.0008, 0.034), 8, (1.2, 0, 0.4))
    with detail():
        cylinder(WHITE, 0.0056, 0.0008, (-0.0296, 0.0006, 0.034), 8, (1.2, 0, 0.4))
        cylinder(RED, 0.005, 0.0009, (-0.0296, 0.0005, 0.034), 8, (1.2, 0, 0.4))
        for i in range(16):
            angle = i * 2.4
            size = 0.0018 + (i % 4) * 0.0007
            box(STONE if i % 3 else BRICK, (size * 1.4, size, size), (math.cos(angle) * (0.03 + i * 0.0018), math.sin(angle) * (0.02 + i * 0.0006), size / 2),
                (0.2, 0.1, angle), jitter=0.12)


def grain_truck():
    """The truck that carries the harvest to the ports."""
    truck(0, 0, length=0.07)


def coach():
    """Long-distance coach."""
    bus(0, 0, colour=BLUE, length=0.052)


MODELS = (tank, apc, police_car, gendarme, barricade, grain_truck, coach)
