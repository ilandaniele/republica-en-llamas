"""An unsafe street: a robbery, the neighbours who answer it and the family that wants answers."""

from .. import city, shapes, stage, wheels
from ..scenes.barrio import hanging_lamp, jacaranda
from ..shading import glow, solid, wet_paving
from . import folk, props
from .streets import ROW, houses, pavement

HOODED = dict(top="hoodie", gear=("hood", "mask"), beard=False, glasses=False, old=False)


#: Pale fronts: the red of the siren has to be the only red of the street.
PALE_ROW = ((7.5, "#9C968A", 5.2), (6.4, "#6F8C94", 6.0), (8.6, "#B7AD94", 5.4), (7.0, "#7D8F84", 5.8), (8.0, "#C2BBAA", 5.2), (7.0, "#76869A", 6.2))


def _motorbike():
    """The bike they came on, with its light on."""
    red, dark, steel = solid("#B8332C", 0.35, 0.3), solid("#17181C", 0.7), solid("#A9AEB4", 0.35, 0.8)
    for y in (-0.62, 0.62):
        props.wheel(0, y, 0.31, 0.31, width=0.1)
    shapes.tube(steel, [(0, -0.62, 0.31), (0, -0.42, 0.95)], 0.035, 8)
    shapes.tube(steel, [(-0.32, -0.36, 1.02), (0, -0.4, 0.97), (0.32, -0.36, 1.02)], 0.02, 8)
    shapes.box(red, (0.24, 0.5, 0.24), (0, -0.12, 0.78), bevel=0.07)
    shapes.box(dark, (0.24, 0.66, 0.1), (0, 0.42, 0.82), bevel=0.04)
    shapes.box(steel, (0.26, 0.4, 0.3), (0, 0.0, 0.44), bevel=0.05)
    shapes.box(glow("#FFF0C8", 12), (0.15, 0.04, 0.13), (0, -0.5, 0.9), bevel=0.03)


def robbery():
    """Two hooded figures close the way under the only street light."""
    stage.sky(props.NIGHT, 0.7, clouds=0.6, cloud_colour="#4A4478")
    shapes.ground(wet_paving("#46464E", 0.3, 0.5), 200)
    pavement(6.6, 4)
    houses(-22, 8.6, ROW)
    props.group(lambda: wheels.sedan("#7A3B34"), (-5.6, 7.0, 0), 84)
    props.group(_motorbike, (3.6, 5.2, 0), -58)
    folk.person(-0.35, 3.4, 58, "surrender", 5, mood="scared", colour="#D9A02E", top="jacket")
    folk.person(1.25, 3.0, -62, "aim", 9, mood="angry", **{**HOODED, "colour": "#3A5E8C", "gear": (*HOODED["gear"], "pistol")})
    folk.person(2.5, 4.2, -48, "point", 3, mood="angry", **{**HOODED, "colour": "#8A3A34"})
    shapes.box(solid("#6B4226", 0.7), (0.34, 0.24, 0.2), (-0.1, 2.75, 0.1), (0, 0, 24), bevel=0.03)
    hanging_lamp(0.4, 3.6, 5.2)
    props.lamp((0.4, 2.2, 4.4), "#FFD49A", 380, 0.4)
    stage.light("AREA", (-7, 0, 5), "#6E8CFF", 520, (0, 5, 1), 3, visible=False)
    stage.camera((0.3, -1.2, 1.55), (0.6, 5, 1.6), 30)
    return 0.8


def _siren(x, y, z):
    shapes.box(solid("#E8E4DA", 0.6), (0.5, 0.26, 0.6), (x, y, z), bevel=0.03)
    shapes.lathe(glow("#FF4A3A", 3), [(0.13, 0), (0.13, 0.16), (0.06, 0.24), (0.001, 0.25)], (x, y - 0.02, z + 0.3), 20, 60)
    props.lamp((x, y - 0.6, z + 0.6), "#FF5040", 60, 0.2)


def crime_alarm():
    """The block meets on the pavement to put up a siren."""
    stage.sky(props.DUSK, 0.6, clouds=0.6, cloud_colour="#D08A80", sun_side=-35)
    props.sun("#FFD6B4", 1.0, (0.8, 0.9, -0.5))
    shapes.ground(wet_paving("#6A655E", 0.1, 0.5), 200)
    pavement(6.2, 5)
    houses(-22, 8.7, PALE_ROW)
    _siren(0.5, 8.45, 3.7)
    ladder = solid("#C9A25A", 0.7)
    for side in (-1, 1):
        shapes.tube(ladder, [(0.5 + side * 0.24, 7.0, 0.14), (0.5 + side * 0.2, 8.3, 3.5)], 0.035, 6)
    for i in range(10):
        t = (i + 0.6) / 10.5
        shapes.box(ladder, (0.46, 0.05, 0.05), (0.5, 7.0 + 1.3 * t, 0.14 + 3.36 * t))
    folk.person(0.5, 7.35, 180, "climb", 6, z=1.35, colour="#4E8A5E", top="shirt")
    shapes.slab(solid("#8A5A34", 0.7, grime=0.2), 1.9, 0.8, 0.07, -1.9, 4.4, 0.72, bevel=0.01)
    for x in (-2.7, -1.1):
        shapes.slab(solid("#5E3A20", 0.7), 0.07, 0.6, 0.72, x, 4.4)
    for x, turn in ((-2.3, 8), (-1.7, -12), (-1.35, 20)):
        shapes.box(solid("#F6F2E4", 0.8), (0.24, 0.34, 0.012), (x, 4.25, 0.8), (0, 0, turn))
    crowd = ((-2.9, 5.0, 24, "rest", 1), (-1.9, 5.2, 0, "point", 7), (-0.9, 4.9, -24, "crossed", 4), (1.5, 4.3, 20, "gaze", 2), (2.4, 4.9, 6, "gaze", 9), (3.3, 4.2, 26, "crossed", 5))
    for i, (x, y, turn, pose, seed) in enumerate(crowd):
        folk.person(x, y, turn + (150 if pose == "gaze" else 0), pose, seed + 40, mood=("worried", "angry", "calm")[i % 3])
    folk.put(2.0, 3.7, -12, folk.child(3, colour="#F2C230"), "stand")
    props.dog(-0.1, 3.6, 0, 18)
    jacaranda(-6.4, 6.0, 6.5)
    hanging_lamp(4.6, 5.0, 5.2)
    stage.camera((-0.2, -1.6, 1.6), (0.1, 5, 2.1), 28)
    return 0.45


def crime_wave():
    """Candles, a photograph and a family in front of the government house, with the patrol cars behind."""
    stage.sky(props.DUSK, 0.45, clouds=0.7, cloud_colour="#B8747E", sun_side=30)
    shapes.ground(wet_paving("#5A5862", 0.35, 0.5), 200)
    city.government_house(0.0, 46)
    for x in (-10, 10):
        city.tree(x, 17, 6.5, int(x) + 12)
    props.group(lambda: wheels.sedan(police=True, lights=2.5), (-4.6, 9.4, 0), 66)
    props.group(lambda: wheels.sedan(police=True, lights=2.5), (4.9, 9.8, 0), -70)
    for x in (-4.8, 4.8):
        props.lamp((x, 8.4, 2.4), "#2F6BFF", 420, 0.2)
    folk.person(-0.55, 3.3, 8, "hold", 5, mood="worried", gear=("portrait",), hair="long", beard=False, old=False)
    folk.person(0.45, 3.4, -8, "mourn", 2, mood="worried", old=True, hair_colour="#C9C4BA")
    folk.put(-1.35, 3.2, 14, folk.child(1, colour="#C8503A"), "stand")
    for i, (x, y, turn, pose) in enumerate(((-2.4, 4.0, 22, "crossed"), (-3.3, 4.8, 28, "rest"), (1.5, 4.1, -18, "crossed"), (2.5, 4.4, -26, "mourn"), (3.4, 4.9, -30, "hips"), (-1.3, 5.0, 10, "mourn"), (1.0, 5.2, -8, "crossed"))):
        folk.person(x, y, turn, pose, 60 + i, mood=("worried", "angry", "calm")[i % 3])
    for i in range(11):
        x, y = -2.1 + i * 0.4, 2.35 + 0.16 * (i % 3)
        shapes.lathe(solid("#F6E8C8", 0.5), [(0.035, 0), (0.032, 0.1 + 0.03 * (i % 3))], (x, y, 0), 10)
        shapes.lathe(glow("#FFB43C", 5), [(0.001, 0), (0.02, 0.025), (0.001, 0.09)], (x, y, 0.11 + 0.03 * (i % 3)), 8, 80)
    props.lamp((0, 2.5, 0.5), "#FFA850", 90, 0.5)
    stage.light("AREA", (0, -1, 4.5), "#FFD9B0", 260, (0, 4, 1.2), 3, visible=False)
    stage.camera((0.0, -1.3, 1.5), (0.0, 6, 1.75), 29)
    return 0.6


SCENES = {"robbery": robbery, "crime_alarm": crime_alarm, "crime_wave": crime_wave}
