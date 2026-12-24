"""The player's own figure on the map, half as tall again as the squads so that it reads as "you". It faces -Y."""
import math

from .common import *  # noqa: F403
from .palette import *  # noqa: F403
from .people import FIGHTER
from .sketch import *  # noqa: F403

HERO = FIGHTER * 1.6
HAIR = (0.20, 0.14, 0.10)
DENIM = (0.27, 0.36, 0.52)
JACKET = (0.24, 0.42, 0.46)
SUIT = (0.13, 0.16, 0.25)
WORN = (0.47, 0.38, 0.27)
CANVAS = (0.74, 0.40, 0.20)
CANVAS_DARK = (0.50, 0.26, 0.14)
TIE = (0.30, 0.42, 0.66)
LAPEL = (0.19, 0.23, 0.34)
STRIPE = 0.0235
SASH = ((0.45, 0.70, 0.92), WHITE, (0.45, 0.70, 0.92))

#: (half-width, half-depth, height) of the torso, hem to neck.
TORSO = ((0.136, 0.092, 0.45), (0.124, 0.08, 0.56), (0.146, 0.094, 0.68), (0.158, 0.09, 0.765), (0.128, 0.07, 0.808), (0.05, 0.046, 0.838))
RELAXED = ((-0.2, 0.02, 0.615), (-0.196, -0.035, 0.465))
#: A hand at the strap or the lapel.
HOLDING = ((-0.205, -0.015, 0.63), (-0.1, -0.135, 0.69))


def torso_size(z):
    for (w0, d0, z0), (w1, d1, z1) in zip(TORSO, TORSO[1:]):
        if z <= z1:
            t = max(0.0, (z - z0) / (z1 - z0))
            return w0 + (w1 - w0) * t, d0 + (d1 - d0) * t
    return TORSO[-1][:2]


def on_torso(x, z, proud=0.008, back=False):
    """The point of the chest (or the back) at `x`, `z`, standing `proud` of the cloth."""
    width, depth = torso_size(z)
    y = depth * math.sqrt(max(0.0, 1 - (x / width) ** 2)) + proud
    return (x, y if back else -y, z)


def halfway(a, b, t):
    return tuple(p + (q - p) * t for p, q in zip(a, b))


def ribbon(colour, left, right, proud=0.008, jitter=0.02):
    """Cloth lying on the chest between two lines of (x, z) points; `left` is on the wearer's right."""
    fine = [[halfway(a, b, i / 3) for a, b in zip(line, line[1:]) for i in range(3)] + [line[-1]] for line in (left, right)]
    rows = [[on_torso(*halfway(a, b, t), proud) for t in (0, 0.5, 1)] for a, b in zip(*fine)]
    if rows[0][0][2] > rows[-1][0][2]:
        rows.reverse()
    verts = [point for row in rows for point in row]
    faces = [(r * 3 + c, r * 3 + c + 1, r * 3 + c + 4, r * 3 + c + 3) for r in range(len(rows) - 1) for c in (0, 1)]
    emit(verts, faces, colour, SMOOTH, jitter)


def shoulder_belt(colour, start, end, offsets, proud):
    """A band from the right shoulder to the left hip, across the chest and up the back; `offsets` are its two edges."""
    steps, edges = 8, []
    for offset in offsets:
        line = [halfway(start, end, i / steps) for i in range(steps + 1)]
        line = [(max(-0.122, min(0.1235, x + offset * 0.8)), min(0.824, z + offset * 0.6)) for x, z in line]
        front, back = ([on_torso(x, z, proud, side) for x, z in line] for side in (False, True))
        over = (front[0][0], 0.0, front[0][2] + 0.022)
        edges.append([over, *front, *back[::-1], over])
    band(colour, *edges)


def band(colour, left, right):
    """A strip of cloth between two edges in space."""
    n = len(left)
    emit([*left, *right], [(i, i + 1, i + 1 + n, i + n) for i in range(n - 1)], colour, 40, 0.01)


def tube(colour, points, radii, sides=8):
    """A sleeve or trouser leg that bends through `points` without a gap at the joints."""
    points = [Vector(point) for point in points]
    rings = []
    for i, (point, radius) in enumerate(zip(points, radii)):
        along = (points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]).normalized()
        across = Vector((0, 1, 0)).cross(along).normalized()
        ahead = along.cross(across)
        rings.append([point + (across * px + ahead * py) * radius for px, py in ring(1, sides, math.pi / sides)])
    loft(colour, rings, 75, jitter=0.02)


def figure(top, trousers, shoes, skin=SKIN, hair=HAIR, right=RELAXED, left=RELAXED):
    """A person one unit tall standing at ease; `right` and `left` are the (elbow, hand) of each arm."""
    for side in (-1, 1):
        x, lead = side * 0.062, side * 0.022
        tube(trousers, [(x * 1.32, lead, 0.035), (x * 1.24, lead * 0.6 - 0.008, 0.27), (x * 0.95, 0, 0.47)], (0.041, 0.049, 0.06))
        shoe = [(x * 1.34 + px * 0.037, lead - 0.03 + py * 0.08) for px, py in ((-1, 1), (-1, -0.5), (-0.55, -1), (0.55, -1), (1, -0.5), (1, 1))]
        prism(shoes, shoe, 0.045)
    loft(top, [[(px * w, py * d, z) for px, py in ring(1, 14, math.pi / 14)] for w, d, z in TORSO], 60, jitter=0.02)
    rod(skin, (0, 0.002, 0.82), (0, -0.004, 0.885), 0.037, 8)
    for side, (elbow, hand) in ((-1, right), (1, left)):
        elbow, hand = (Vector((side * abs(x), y, z)) for x, y, z in (elbow, hand))
        shoulder = Vector((side * 0.143, 0, 0.752))
        cap_ = shoulder + Vector((side * -0.01, 0, 0.038))
        cuff = hand + (elbow - hand).normalized() * 0.018
        tube(top, [cap_, shoulder + Vector((side * 0.002, 0, 0.022)), shoulder.lerp(elbow, 0.2), elbow, cuff], (0.018, 0.041, 0.047, 0.041, 0.034))
        ball(skin, 0.031, hand - Vector((0, 0, 0.012)), (0.8, 1, 1.25))
    head(skin, hair)


def head(skin, hair):
    with at(0, -0.008, 0.93, scale=0.94):
        lathe(skin, [(0.03, -0.074), (0.048, -0.056), (0.0605, -0.012), (0.061, 0.022), (0.047, 0.055), (0.012, 0.072)], sides=12, smooth=SMOOTH)
        lathe(hair, [(0.06, -0.026), (0.0685, 0.024), (0.057, 0.062), (0.016, 0.08)], 0, 0.0145, 0, 12, SMOOTH, jitter=0.02)
        with detail():
            box(skin, (0.012, 0.016, 0.02), (0, -0.061, -0.012))
            for side in (-1, 1):
                box(skin, (0.01, 0.02, 0.028), (side * 0.0605, -0.004, -0.006))
                box(BLACK, (0.009, 0.004, 0.007), (side * 0.023, -0.0575, 0.004))


def shirt_front(colour, half, low=0.5, collar=0.822):
    """What shows between the edges of an open jacket."""
    heights = [low + (collar - low) * i / 5 for i in range(6)]
    ribbon(colour, [(-half * (0.75 + 0.05 * i), z) for i, z in enumerate(heights)], [(half * (0.75 + 0.05 * i), z) for i, z in enumerate(heights)], 0.006)


def collar(colour, radius=0.058, height=0.034, gap=0.62):
    """A folded collar, open at the throat by `gap` radians to each side."""
    angles = [-math.pi / 2 + gap + i * (math.tau - 2 * gap) / 10 for i in range(11)]
    profile = ((radius + 0.016, 0.806), (radius + 0.008, 0.812 + height), (radius - 0.002, 0.81 + height), (radius - 0.006, 0.812))
    loft(colour, [[(math.cos(a) * r, math.sin(a) * r, z) for a in angles] for r, z in profile], 50, (False, False), closed=False)


def backpack():
    """A day pack with a rounded top, a front pocket and its two straps over the shoulders."""
    corners = ((-1, -1), (1, -1), (1, 0.55), (0.7, 1), (-0.7, 1), (-1, 0.55))
    loft(CANVAS, [[(x * 0.1 * s, 0.146 + y * 0.058 * s, z) for x, y in corners]
                  for s, z in ((0.9, 0.525), (1, 0.56), (1, 0.735), (0.86, 0.785), (0.45, 0.808))], 50, jitter=0.02)
    box(CANVAS_DARK, (0.14, 0.036, 0.11), (0, 0.206, 0.605), round_=0.012)
    for side in (-1, 1):
        with at(scale=(side, 1, 1)):
            edges = []
            for lean in (0, 1):
                chest = [on_torso(x + lean * 0.025, z, 0.012) for x, z in ((0.09, 0.57), (0.086, 0.64), (0.082, 0.7), (0.077, 0.76), (0.072, 0.8))]
                back = [on_torso(0.072 + lean * 0.025, z, 0.014, back=True) for z in (0.812, 0.795, 0.77)]
                edges.append([*chest, (0.07 + lean * 0.025, 0, 0.842 - lean * 0.007), *back])
            band(CANVAS_DARK, *edges[::-1])


def hero():
    """A citizen on foot: open jacket over a white shirt, jeans and a backpack."""
    with at(scale=HERO):
        figure(JACKET, DENIM, (0.84, 0.83, 0.80), left=HOLDING)
        shirt_front(WHITE, 0.046)
        collar(JACKET)
        backpack()
        with detail():
            box(WHITE, (0.05, 0.004, 0.012), (0, 0.2245, 0.63))


def hero_president():
    """The head of state: dark suit, tie and the sky-blue and white sash from the right shoulder to the left hip."""
    with at(scale=HERO):
        figure(SUIT, SUIT, BLACK)
        ribbon(WHITE, [(-0.006, 0.62), (-0.03, 0.72), (-0.046, 0.822)], [(0.006, 0.62), (0.03, 0.72), (0.046, 0.822)], 0.006)
        ribbon(TIE, [(-0.004, 0.63), (-0.015, 0.68), (-0.009, 0.822)], [(0.004, 0.63), (0.015, 0.68), (0.009, 0.822)], 0.01)
        collar(WHITE, 0.046, 0.03, 0.4)
        for i, colour in enumerate(SASH):
            shoulder_belt(colour, (-0.079, 0.806), (0.118, 0.518), ((i - 1.5) * STRIPE, (i - 0.5) * STRIPE), 0.0135)
        for side in (-1, 1):
            lapel = ([(side * 0.006, 0.6), (side * 0.028, 0.72), (side * 0.046, 0.818)], [(side * 0.016, 0.61), (side * 0.07, 0.735), (side * 0.068, 0.812)])
            ribbon(LAPEL, *(lapel[::-1] if side < 0 else lapel), 0.0085)
        with detail():
            for side in (-1, 1):
                cylinder(WHITE, 0.0355, 0.01, (side * 0.1962, -0.029, 0.4815), 8)
            for z in (0.535, 0.585):
                ball(BLACK, 0.008, on_torso(0.012, z, 0.002), subdivisions=0)
            ball(GOLD, 0.015, on_torso(0.01, 0.676, 0.0135), (1, 0.4, 1))


def hero_rebel():
    """A rebel leader off duty: worn field jacket, red scarf, cap, boots and a satchel; no weapon in hand."""
    with at(scale=HERO):
        figure(WORN, (0.25, 0.26, 0.27), (0.28, 0.19, 0.13), SKINS[1], BLACK, right=RELAXED, left=HOLDING)
        shirt_front((0.30, 0.31, 0.33), 0.044)
        collar(WORN, 0.066, 0.022, 0.8)
        lathe(RED, [(0.066, 0.802), (0.079, 0.822), (0.071, 0.848), (0.05, 0.864)], 0, -0.004, 0, 10, SMOOTH)
        ribbon(RED, [(0.012, 0.66), (0.004, 0.74), (0.0, 0.81)], [(0.05, 0.655), (0.046, 0.74), (0.042, 0.81)], 0.013)
        cap()
        shoulder_belt(LOG_DARK, (-0.086, 0.806), (0.118, 0.51), (-0.012, 0.012), 0.0115)
        box(LOG_DARK, (0.05, 0.15, 0.12), (0.155, 0.02, 0.47), round_=0.012)
        with detail():
            for side in (-1, 1):
                pocket = [(side * 0.068, 0.655), (side * 0.068, 0.715)], [(side * 0.108, 0.655), (side * 0.108, 0.715)]
                ribbon((0.38, 0.30, 0.21), *(pocket if side > 0 else pocket[::-1]), 0.006)
                rod((0.28, 0.19, 0.13), (side * 0.0818, side * 0.022, 0.035), (side * 0.079, side * 0.016, 0.16), 0.047, 8, 0.052)
            box((0.58, 0.49, 0.36), (0.034, 0.006, 0.045), (-0.2, 0.06, 0.6), (0.1, 0, 0.2))
            box((0.30, 0.19, 0.11), (0.054, 0.154, 0.04), (0.156, 0.02, 0.515), round_=0.01)


def cap():
    with at(0, -0.004, 0.93, scale=0.95):
        lathe(OLIVE_DARK, [(0.0715, 0.018), (0.0735, 0.042), (0.066, 0.076), (0.02, 0.09)], 0, 0.004, 0, 10, SMOOTH)
        brim = [(-0.055, -0.035), (-0.05, -0.095), (-0.026, -0.118), (0.026, -0.118), (0.05, -0.095), (0.055, -0.035)]
        prism(OLIVE_DARK, brim, 0.01, (0, 0, 0.022), (0.14, 0, 0))


MODELS = (hero, hero_president, hero_rebel)
