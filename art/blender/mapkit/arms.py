"""Heavy weapons and drones that march or fly as one unit. They all face -Y."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .sketch import *  # noqa: F403
from .vehicles import ACROSS

AIRFRAME = (0.70, 0.73, 0.76)
AIRFRAME_DARK = (0.46, 0.49, 0.53)
EARTH = (0.50, 0.42, 0.29)
GUN_LAID = math.radians(26)


def artillery():
    """Self-propelled 155 mm howitzer: a tall slab-sided turret at the rear and a very long barrel that reaches past the bow."""
    track = [(-0.05, 0.007), (-0.041, 0.0), (0.042, 0.0), (0.05, 0.007), (0.05, 0.0125), (0.045, 0.0158), (-0.047, 0.0158), (-0.053, 0.0125)]
    for side in (-1, 1):
        x = side * 0.0196
        side_profile(TIRE, track, 0.0088, x)
        for i in range(7):
            cylinder(OLIVE_DARK, 0.0052, 0.0098, (x, -0.037 + i * 0.0124, 0.0058), 10, ACROSS)
        for y in (-0.0475, 0.0455):
            cylinder(OLIVE_DARK, 0.0034, 0.0098, (x, y, 0.0106), 8, ACROSS)
        box(OLIVE, (0.0104, 0.1, 0.0013), (x, 0, 0.0172), jitter=0.02)
        with detail():
            for i in range(20):
                box(STEEL_DARK, (0.0092, 0.0012, 0.0008), (x, -0.038 + i * 0.004, 0.016))
            box(YELLOW, (0.0022, 0.001, 0.0014), (side * 0.0115, -0.05, 0.0158))
    hull = [(-0.05, 0.0075), (0.049, 0.0075), (0.05, 0.0205), (-0.026, 0.0205), (-0.0555, 0.0125)]
    side_profile(OLIVE, hull, 0.0305, jitter=0.02)
    recoil_spade()
    with at(0, 0.02, 0.0205):
        howitzer_turret()


def recoil_spade():
    """The blade that digs in behind the hull when the gun fires."""
    for side in (-1, 1):
        beam(OLIVE_DARK, (side * 0.0095, 0.049, 0.0125), (side * 0.0095, 0.0605, 0.005), 0.0022, 0.0026)
    box(OLIVE_DARK, (0.03, 0.0016, 0.0085), (0, 0.0612, 0.0042), (0.35, 0, 0))


def howitzer_turret():
    low = [(-0.0205, 0.03), (-0.0205, -0.016), (-0.0115, -0.0265), (0.0115, -0.0265), (0.0205, -0.016), (0.0205, 0.03)]
    top = [(-0.0165, 0.0295), (-0.0165, -0.0085), (-0.0105, -0.0145), (0.0105, -0.0145), (0.0165, -0.0085), (0.0165, 0.0295)]
    loft(EARTH, [[(x, y, z) for x, y in outline] for outline, z in ((low, 0.0006), (low, 0.0092), (top, 0.0215))], jitter=0.03)
    out = (0, -math.cos(GUN_LAID), math.sin(GUN_LAID))
    pivot = (0, -0.017, 0.0105)

    def along(reach):
        return tuple(p + reach * o for p, o in zip(pivot, out))

    box(OLIVE_DARK, (0.0125, 0.015, 0.0105), along(0.002), (-GUN_LAID, 0, 0), round_=0.0014)
    rod(OLIVE_DARK, along(0.006), along(0.024), 0.0034, 10, 0.0028)
    rod(OLIVE, along(0.02), along(0.096), 0.0023, 10, 0.0018)
    rod(OLIVE_DARK, along(0.056), along(0.067), 0.0032, 10)
    rod(OLIVE_DARK, along(0.095), along(0.0992), 0.0033, 8)
    rod(OLIVE_DARK, along(0.1004), along(0.1042), 0.0033, 8)
    rod(BLACK, along(0.099), along(0.1006), 0.002, 6)
    cylinder(OLIVE_DARK, 0.0045, 0.0016, (0.0085, 0.004, 0.0222), 10)
    cylinder(OLIVE, 0.0038, 0.001, (-0.0085, 0.008, 0.0219), 10)
    for side in (-1, 1):
        box(OLIVE_DARK, (0.0014, 0.017, 0.007), (side * 0.021, 0.012, 0.0058))
    with detail():
        rod(BLACK, (0.0085, 0.003, 0.0255), (0.0085, -0.0125, 0.027), 0.0006, 5)
        box(BLACK, (0.0018, 0.006, 0.0024), (0.0085, 0.002, 0.0245))
        for side in (-1, 1):
            for i in range(4):
                rod(OLIVE_DARK, (side * 0.0165, -0.0135 + i * 0.0023, 0.0098), (side * 0.0215, -0.0165 + i * 0.0023, 0.013), 0.0009, 5)
            rod(STEEL_DARK, (side * 0.0135, 0.027, 0.0212), (side * 0.0145, 0.03, 0.045), 0.0003, 3)
        pane(OLIVE_DARK, 0.017, 0.012, (0, 0.0302, 0.0085), BACK, sheen=0)
        for x in (-0.01, 0, 0.01):
            box(OLIVE_DARK, (0.0075, 0.0035, 0.0042), (x, 0.032, 0.018))


def wing(colour, root, tip, thickness=0.0011):
    """A tapered blade between two (x, y, z) mid-chord points; `root` and `tip` end with their chord."""
    rings = []
    for x, y, z, chord, thick in ((*root, thickness), (*tip, thickness * 0.55)):
        rings.append([(x, y - chord / 2, z), (x, y - chord * 0.15, z + thick), (x, y + chord / 2, z), (x, y - chord * 0.15, z - thick * 0.6)])
    loft(colour, rings if tip[0] < root[0] else [points[::-1] for points in rings], 30, jitter=0.02)


def drone():
    """Armed surveillance drone: long thin wings, a bulbous nose, a V tail and a pusher propeller."""
    axis = 0.0082
    sections = ((0.0345, 0.0016, 0.0016, 0.0004), (0.024, 0.0026, 0.0026, 0.0002), (0.004, 0.0034, 0.0034, 0), (-0.016, 0.0037, 0.004, 0.0004),
                (-0.027, 0.0042, 0.0052, 0.0012), (-0.036, 0.0036, 0.0044, 0.0009), (-0.0415, 0.0016, 0.002, 0))
    loft(AIRFRAME, [[(px * w, y, axis + lift + pz * h) for px, pz in ring(1, 10)] for y, w, h, lift in sections], SMOOTH, jitter=0.02)
    for side in (-1, 1):
        wing(AIRFRAME, (side * 0.002, -0.002, axis + 0.0018, 0.0145), (side * 0.07, 0.003, axis + 0.0042, 0.0055))
        wing(AIRFRAME, (side * 0.0008, 0.0275, axis + 0.0012, 0.0105), (side * 0.0165, 0.0325, axis + 0.0142, 0.006))
        for x in (0.0165, 0.0275):
            z = axis + 0.0018 + x * 0.034
            box(AIRFRAME_DARK, (0.0008, 0.005, 0.0024), (side * x, -0.001, z - 0.0014))
            rod(OLIVE_DARK, (side * x, 0.0065, z - 0.0034), (side * x, -0.0095, z - 0.0034), 0.0012, 6)
            with detail():
                rod(BLACK, (side * x, -0.0095, z - 0.0034), (side * x, -0.0115, z - 0.0034), 0.0012, 6, 0.0004)
                for turn in (0.8, -0.8):
                    box(OLIVE_DARK, (0.0046, 0.0018, 0.0003), (side * x, 0.0052, z - 0.0034), (0, turn, 0))
        with detail():
            roundel(side * 0.047, 0.0005, axis + 0.0045)
            ball(RED if side > 0 else SHEET_GREEN, 0.0007, (side * 0.07, 0.001, axis + 0.0044), subdivisions=0)
    ball(BLACK, 0.0027, (0, -0.0315, 0.0026), smooth=SMOOTH)
    cylinder(AIRFRAME_DARK, 0.0029, 0.0026, (0, -0.0315, 0.0044), 10)
    pusher_propeller(0.0355, axis + 0.0004)
    with detail():
        box(AIRFRAME_DARK, (0.003, 0.009, 0.0014), (0, 0.014, axis + 0.0036))
        rod(STEEL_DARK, (0, -0.012, axis + 0.004), (0, -0.0105, axis + 0.0085), 0.0003, 3)


def roundel(x, y, z):
    """The sky-blue, white and sky-blue disc of Argentine military aircraft."""
    for colour, radius, lift in ((SKY, 0.0025, 0), (WHITE, 0.0017, 0.0001), (SKY, 0.0008, 0.0002)):
        cylinder(colour, radius, 0.0003, (x, y, z + lift), 10, jitter=0)


def pusher_propeller(y, z):
    """Pusher propeller: a cone behind the tail and three blades."""
    rod(AIRFRAME_DARK, (0, y - 0.001, z), (0, y + 0.004, z), 0.0016, 8, 0.0004)
    for i in range(3):
        angle = i * math.tau / 3 + 0.5
        reach = (math.cos(angle) * 0.0085, math.sin(angle) * 0.0085)
        beam(BLACK, (0, y + 0.001, z), (reach[0], y + 0.001, z + reach[1]), 0.0005, 0.0016)


def quadcopter(colour):
    """A small attack quadcopter one unit across, its feet at height zero."""
    for x, y, turn in ((-0.34, -0.34, 0.5), (0.34, -0.34, 2.0), (-0.34, 0.34, 1.2), (0.34, 0.34, 2.9)):
        rod(BLACK, (x * 0.25, y * 0.35, 0.25), (x, y, 0.27), 0.032, 4)
        cylinder(STEEL_DARK, 0.055, 0.1, (x, y, 0.29), 6)
        box((0.30, 0.31, 0.33), (0.44, 0.05, 0.016), (x, y, 0.35), (0, 0, turn))
        with detail():
            rod(BLACK, (x * 0.55, y * 0.55, 0.25), (x * 0.62, y * 0.62, 0), 0.018, 4)
    box(colour, (0.24, 0.42, 0.13), (0, 0, 0.27), round_=0.035)
    box(BLACK, (0.15, 0.24, 0.07), (0, 0.03, 0.36))
    rod(OLIVE_DARK, (0, 0.15, 0.13), (0, -0.16, 0.13), 0.055, 6, 0.035)
    with detail():
        ball(BLACK, 0.055, (0, -0.22, 0.21), subdivisions=1)
        for x in (-0.07, 0.07):
            box(RED, (0.03, 0.02, 0.03), (x, 0.212, 0.29))


def swarm():
    """Seven small quadcopters in loose formation, the lowest ones with their feet on the origin."""
    formation = ((0.0, -0.042, 0.012), (-0.035, -0.019, 0.019), (0.034, -0.014, 0.005), (0.001, 0.0, 0.024),
                 (-0.034, 0.027, 0.0), (0.032, 0.027, 0.016), (-0.004, 0.043, 0.008))
    for index, (x, y, z) in enumerate(formation):
        with at(x, y, z, math.sin(index * 2.4) * 0.22, 0.028):
            quadcopter((AIRFRAME, AIRFRAME_DARK, OLIVE_LIGHT)[index % 3])


MODELS = (artillery, drone, swarm)
