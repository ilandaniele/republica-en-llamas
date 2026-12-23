"""Plaza de Mayo in front of the Casa Rosada: the title screen, and one picture per mood of the country.

`keyart_render.py -- plaza` draws the title screen; `plaza:calma`, `plaza:marcha`, `plaza:cacerolazo`, `plaza:fuego`
and `plaza:fiesta` draw the moods with the `band` crop.
"""

import random

from mathutils import Matrix

from .. import people, rosada, shapes, stage, street
from ..shading import fire, flag_cloth, glow, smoke, solid, wet_paving

SKY = [
    (0.45, "#1A1A22"),
    (0.5, "#F2A46B"),
    (0.525, "#D98A72"),
    (0.56, "#8D7C94"),
    (0.62, "#4E6A9A"),
    (0.75, "#27457F"),
    (1.0, "#0E1E48"),
]
NOON = [(0.45, "#8A8F90"), (0.5, "#DCE8F0"), (0.56, "#A9CBE6"), (0.7, "#5E9AD2"), (1.0, "#2A63AE")]
NIGHT = [(0.45, "#0C0A0C"), (0.5, "#5A2A1C"), (0.55, "#2C1C22"), (0.7, "#11131F"), (1.0, "#070A14")]
EXPOSURE = 0.3
DAYTIME = ("calma", "marcha", "fiesta")


def build(mood=None):
    if mood in DAYTIME:
        stage.sky(NOON, 0.75, clouds=0.6, cloud_colour="#FFFFFF", cloud_scale=2.0)
        stage.light("SUN", (-30, -40, 50), "#FFF0D8", 3.6, (4, 0, 6), 1.0)
    elif mood == "fuego":
        stage.sky(NIGHT, 0.5, clouds=0.5, cloud_colour="#6A2E20", cloud_scale=2.0)
    else:
        stage.sky(SKY, 0.6, clouds=0.55, cloud_colour="#B77A78", cloud_scale=2.4, sun_side=-32, sun_glow="#FF9C62")
    shapes.ground(wet_paving(), 400)
    top = rosada.palace()
    shapes.tube(solid("#DDE1E4", 0.3, 0.7), [(0, -0.6, top + 3), (0, -0.6, top + 16)], 0.09)
    shapes.banner_cloth(flag_cloth(), 7.4, 4.4, (0.1, -0.6, top + 11.2), (0, 0, -12), 0.11, 4, 0.12)
    if mood not in DAYTIME:
        floodlights()
    for x, y, height, seed in ((-37, -13, 10.5, 1), (-24, -15, 9, 2), (25, -15, 9.5, 3), (38, -13, 11, 4)):
        street.palm(x, y, height, seed)
        street.lawn(x, y, 10, 5, seed)
    for x in (-31, -15, 15, 31):
        street.lamp_post(x, -19)
    street.fence(-46, 46, -9.5)
    {None: square, "cacerolazo": square, "calma": quiet, "marcha": march, "fuego": burning, "fiesta": party}[mood]()


def quiet():
    people.crowd(people.scattered(46, (-30, 30), (-46, -21), 6, 1.6, _off_camera), 6, 120, ("stand", "phone"))


def march():
    people.crowd(people.scattered(420, (-30, 30), (-44, -21), 7, 0.6, _off_camera), 7, 180, POSES)
    _flags(16, 9)


def party():
    people.crowd(people.scattered(1100, (-34, 34), (-46, -21), 5, 0.52, _off_camera), 5, 180, ("cheer", "cheer", "wave", "stand"))
    _flags(30, 8)
    rng = random.Random(4)
    confetti = [solid(colour, 0.5) for colour in ("#74ACDF", "#FFFFFF", "#F6B40E")]
    for i in range(2600):
        spot = (rng.uniform(-26, 24), rng.uniform(-44, -8), rng.uniform(3, 26))
        turn = [rng.uniform(0, 180) for _ in range(3)]
        shapes.box(confetti[i % 3], (0.2, 0.13, 0.01), spot, turn)


def burning():
    """Barricades on fire, black smoke and people running from them."""
    people.crowd(people.scattered(210, (-32, 32), (-42, -26), 9, 0.8, _off_camera), 9, 180, ("cheer", "stand", "wave", "stand"))
    rng = random.Random(2)
    for x, y, size in ((-17, -22, 1.5), (-6, -17, 1.1), (9, -22, 1.7), (23, -19, 1.3)):
        for _ in range(9):
            beam = (rng.uniform(0.8, 2.4), 0.16, 0.16)
            spot = (x + rng.uniform(-1.4, 1.4), y + rng.uniform(-0.6, 0.6), rng.uniform(0.2, 1.0))
            shapes.box(solid("#15110F", 0.95), beam, spot, (rng.uniform(-30, 30), rng.uniform(-50, 50), rng.uniform(0, 180)))
        height = 3.4 * size
        flames = shapes.box(fire(height), (4.2 * size, 1.8, height), (0, 0, height / 2))
        flames.data.transform(Matrix.Translation((0, 0, height / 2)))
        flames.location = (x, y, 0.1)
        stage.light("POINT", (x, y - 0.8, 2.2), "#FF7A2E", 2600 * size, size=0.8, visible=False)
        shapes.box(smoke("#1A1615", 0.5, 0.22, 17, "#FF5A20", 0.004), (9 * size, 6, 22), (x + 2.5, y + 2, 12))


def floodlights():
    for i in range(20):
        x = -43.7 + i * 4.6
        if abs(x) > 9:
            stage.light("SPOT", (x, -6.2, 0.4), "#FFD9C2", 1500, (x, 0.2, 13), 0.15, 75, 0.9)
    for side in (-1, 1):
        stage.light("SPOT", (side * 6, -13, 0.4), "#FFDDC4", 4600, (side * 3, -2, 15), 0.2, 60, 0.9)
        stage.light("SPOT", (side * 41, -9, 0.4), "#FFD5BE", 1500, (side * 41, 0, 20), 0.2, 60, 0.9)


def square():
    """The crowd, its flags and three red flares."""
    stage.light("AREA", (0, -30, 26), "#8FB2FF", 4200, (0, -36, 0), 40, visible=False)
    people.crowd(people.scattered(1500, (-36, 36), (-55, -21), 5, 0.52, _off_camera), 5, 180, POSES)
    _flags(24, 8)
    for x, y, seed in ((-13.5, -34, 1), (12, -29, 2), (24, -36, 3)):
        flare(x, y, seed)


def _flags(count, seed):
    rng = random.Random(seed)
    for i in range(count):
        y = rng.uniform(-49, -24)
        people.carried_flag(flag_cloth(), rng.uniform(-30, 30), y, 20 + i, rng.uniform(2.6, 3.9), rng.uniform(1.3, 1.9))


POSES = ("stand", "stand", "stand", "stand", "cheer", "wave", "phone")


def _off_camera(x, y):
    return abs(x + 1.5) > 1.6 or y > -52


def flare(x, y, seed):
    ball = [(0.01, -0.1), (0.05, -0.04), (0.05, 0.05), (0.01, 0.12)]
    shapes.lathe(glow("#FF6A40", 180), ball, (x, y, 2.35), 12)
    stage.light("POINT", (x, y, 2.6), "#FF4A2A", 380, size=0.12)
    cloud = smoke("#D9A79A", 0.16, 0.55, 5.5, "#FF5A34", 0.012)
    shapes.box(cloud, (7, 6, 9), (x + 1.2 + seed * 0.2, y + 1, 5.8))


def _view(lens, target, location, shift=(0.0, 0.0)):
    return lambda: stage.camera(location, target, lens, 30, 1.4, shift)


WIDE = _view(27, (0, 0, 9.5), (-2, -57, 2.5), (-0.13, 0.06))
TALL = _view(32, (0, 0, 12), (-1.5, -57, 2.5), (0, 0.02))
BAND = _view(30, (0, 0, 12.5), (-2, -57, 2.5))
