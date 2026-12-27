"""Things of other decades shared by the pictures of Argentine history: hats, horses, cars, steam, crowds. Sizes in metres."""

import math
import random

import bpy

from .. import city, people, rosada, shapes, stage
from ..cast.clay import Clay, fabric, part
from ..cast.gear import GEAR
from ..cast.poses import FISTS, OPEN, pose
from ..shading import clothing, flag_cloth, glow, solid
from ..wheels import _shell, _wheel
from . import folk, props

SUITS = ("#4E5A72", "#7A5A42", "#5E6A4E", "#8A7658", "#3E4E6E", "#7E7A70")
DRESSES = ("#B8506A", "#4E8A8A", "#D9A04E", "#7A5A9C", "#C86A4E", "#5E7EB0")
SHIRTS = ("#F2ECDC", "#C8DCEC", "#E8D8B4", "#F4F1E8", "#D8E4D0", "#E4C8B0")
WARM = ("#D9702E", "#8A5A2E", "#C8A03A", "#A83A3A", "#4E7A5A", "#3E6EA8", "#E0C89A")
HATS = ("fedora", "brown_fedora", "flat_cap", "black_fedora")
WORK_TROUSERS = ("#5A5248", "#46506A", "#6A5840", "#4A4A50")

SHRUG = pose(lean=-3, head=(8, 4, 8), hands={-1: (-0.5, -0.3, 1.2), 1: (0.5, -0.3, 1.2)}, elbows={-1: (-0.6, 0.6, -1), 1: (0.6, 0.6, -1)}, grip=OPEN)
RAISED = pose(head=(0, -8, 0), hands={-1: (-0.27, -0.07, 0.84), 1: (0.3, -0.1, 2.06)}, elbows={-1: (-0.5, 0.8, -0.2), 1: (1, 0, 0)}, grip={-1: "loose", 1: "open"})
FIST_UP = {**RAISED, "grip": FISTS}
RIDE = pose(lean=4, hands={-1: (-0.09, -0.4, 1.12), 1: (0.09, -0.42, 1.12)}, feet={-1: (-0.42, -0.2, 0.22), 1: (0.42, -0.2, 0.22)}, knees={-1: (-1, -0.8, 0.2), 1: (1, -0.8, 0.2)}, grip=FISTS)
DRUMMING = pose(lean=-6, head=(0, -6, 0), hands={-1: (-0.42, -0.36, 1.1), 1: (0.44, -0.62, 1.24)}, elbows={-1: (-1, 0.4, -0.4), 1: (1, 0.3, -0.2)}, grip=FISTS)


def _fedora(tone):
    def wear(body):
        felt = body.clay(tone, 0.9, 0.15, 0.7, 2)
        felt.rod((0, 0.016, 0.085), (0, 0.022, 0.145), 0.098, 0.078, body.skull)
        felt.done()
        brim = [(0.085, 0.004), (0.168, -0.004), (0.17, 0.004), (0.085, 0.014)]
        body.on_head(shapes.lathe(solid(tone, 0.9), brim, (0, 0.008, 0.07), 30, 60, (5, 0, 0), (0.92, 1.1, 1), caps=False))
        body.on_head(shapes.lathe(solid("#1E1A1A", 0.7), [(0.101, 0), (0.098, 0.03)], (0, 0.016, 0.084), 30, 60, (5, 0, 0), caps=False))

    return wear


def kepi(body):
    """The tall cap of a cadet, with a red band and a black peak."""
    crown = body.clay("#26365E", 0.8, 0.15, 0.7, 2)
    crown.rod((0, 0.02, 0.09), (0, 0.022, 0.15), 0.094, 0.092, body.skull).done()
    body.on_head(shapes.lathe(solid("#C8322C", 0.7), [(0.103, 0), (0.103, 0.036)], (0, 0.018, 0.07), 28, 60, caps=False))
    body.on_head(shapes.lathe(solid("#0B0D12", 0.2, coat=0.5), [(0.06, 0.004), (0.128, -0.016), (0.122, -0.024), (0.06, -0.004)], (0, -0.012, 0.074), 28, 60, (9, 0, 0), (0.92, 1.12, 1)))


def apron(body):
    cloth = body.clay("#F2EEE2", 0.9, 0.2, 1.0, 3)
    cloth.ball((0, -0.03, 0.24), (0.14, 0.13, 0.17), body.back).ball((0, -0.05, -0.06), (0.17, 0.12, 0.2), body.back)
    cloth.ball((0, -0.06, -0.26), (0.16, 0.09, 0.14), body.back).done()


def skirt(body):
    """The lower half of a dress, down to the knee, in the colour of the top."""
    cloth = body.clay(body.look.colour, 0.85, 0.3, 1.0, 3)
    for i in range(22):
        across, along = math.cos(math.tau * i / 22) * body.look.build, math.sin(math.tau * i / 22) * body.look.build
        cloth.rod((across * 0.14, along * 0.11, 0.06), (across * 0.2, along * 0.17, -0.42), 0.05, 0.04, body.back)
    cloth.done()


def bombo(body):
    """The big drum of the marches, hung from the neck, and its mallet in the right fist."""
    red, skin = solid("#2E6EB0", 0.5), solid("#F6F0DE", 0.6)
    body.on_back(shapes.lathe(red, [(0.33, 0), (0.33, 0.28)], (0, -0.18, 0.04), 32, 60, (90, 0, 0), caps=False))
    body.on_back(shapes.lathe(skin, [(0.001, 0), (0.32, 0)], (0, -0.45, 0.04), 32, 60, (90, 0, 0), caps=False))
    for y in (-0.19, -0.44):
        body.on_back(shapes.lathe(solid("#E8C04A", 0.4), [(0.325, 0), (0.355, 0), (0.355, 0.035), (0.325, 0.035)], (0, y, 0.04), 32, 40, (90, 0, 0), caps=False))
    for side in (-1, 1):
        body.on_back(shapes.tube(solid("#3A2A20", 0.8), [(side * 0.09, 0.0, 0.57), (side * 0.15, -0.16, 0.42), (side * 0.2, -0.26, 0.28)], 0.014, 6))
    wrist, elbow = body.arms[1]
    palm = wrist + (wrist - elbow).normalized() * 0.08
    tip = (palm.x - 0.2, palm.y - 0.05, palm.z - 0.05)
    part(body.root, shapes.tube(solid("#C9A06A", 0.7), [tuple(palm), tip], 0.014, 6))
    part(body.root, shapes.lathe(solid("#F4F1E8", 0.9), [(0.001, -0.05), (0.045, -0.025), (0.05, 0.01), (0.03, 0.045), (0.001, 0.05)], tip, 12, 80))


def _in_right_hand(size, tone, stripe=None):
    """Something flat in the right hand."""
    def hold(body):
        wrist, elbow = body.arms[1]
        spot = wrist + (wrist - elbow).normalized() * 0.14
        part(body.root, shapes.box(solid(tone, 0.85), size, tuple(spot), (0, 12, 0)))
        if stripe:
            part(body.root, shapes.box(solid(stripe, 0.8), (size[0] * 0.3, size[1] + 0.006, size[2] * 0.96), tuple(spot), (0, 12, 0)))

    return hold


GEAR.update({
    "fedora": _fedora("#7E7A74"), "brown_fedora": _fedora("#7A5638"), "black_fedora": _fedora("#2E3038"), "kepi": kepi, "apron": apron, "skirt": skirt, "bombo": bombo,
    "envelope": _in_right_hand((0.26, 0.014, 0.16), "#F6ECD0", "#C8B88E"), "bill": _in_right_hand((0.3, 0.012, 0.15), "#8AB880", "#5E8E5A"),
    "sheet": _in_right_hand((0.24, 0.01, 0.32), "#F8F4E8"),
})


def citizen(x, y, turn, stance="stand", seed=1, woman=False, z=0.0, **change):
    """Somebody of the thirties to the fifties: suit and hat, or a dress."""
    skin = folk.SKINS[seed % len(folk.SKINS)]
    if woman:
        look = dict(top="coat", colour=DRESSES[seed % 6], lining="#F4ECDC", trousers=skin, shoes="#3A2018", hair=("bun", "curly", "long")[seed % 3], build=0.9, height=0.95)
        change["gear"] = (*change.get("gear", ()), "skirt")
    else:
        look = dict(top="jacket", colour=SUITS[seed % 6], trousers=WORK_TROUSERS[seed % 4], shoes="#2A1E18", hair="short", gear=(HATS[seed % 4],))
    return folk.person(x, y, turn, stance, seed, z, **{**look, "skin": skin, "beard": False, "glasses": False, **change})


def labourer(x, y, turn, stance="stand", seed=1, z=0.0, **change):
    """A worker in shirtsleeves, with or without a cap."""
    look = dict(top="shirt", colour=SHIRTS[seed % 6], lining="#F4ECDC", trousers=WORK_TROUSERS[seed % 4], hair=("short", "messy", "curly")[seed % 3], gear=("flat_cap",) if seed % 2 else (), beard=False, glasses=False)
    return folk.person(x, y, turn, stance, seed, z, **{**look, **change})


def militant(x, y, turn, stance="stand", seed=1, z=0.0, **change):
    """Long hair, sideburns and the warm shirts of the seventies."""
    look = dict(top=("shirt", "tee", "jacket")[seed % 3], colour=WARM[seed % 7], lining="#F0E0C0", trousers=("#3E5A8A", "#7A5236", "#54603E")[seed % 3], hair=("messy", "long", "curly", "long")[seed % 4], beard=seed % 4 in (0, 2), glasses=False, old=False, gear=())
    return folk.person(x, y, turn, stance, seed, z, **{**look, **change})


def crowd(spots, seed=1, facing=180.0, poses=("stand", "stand", "cheer", "wave"), tones=None):
    """The people of the distance, with their shirts in `tones`."""
    made = people.crowd(spots, seed, facing, poses)
    if tones:
        for mesh in {person.data for person in made}:
            mesh.materials[0] = clothing(tones, salt=1.7)
    return made


def flags(count, xs, ys, seed=1, cloth=None):
    rng = random.Random(seed)
    for i in range(count):
        people.carried_flag(cloth or flag_cloth(), rng.uniform(*xs), rng.uniform(*ys), seed + i, rng.uniform(2.6, 3.8), rng.uniform(1.4, 2.0))


def sheet_banner(x, y, width, height, low, turn=0.0, tone="#F4F1E8"):
    """A blank sheet between two poles."""
    def build():
        for side in (-1, 1):
            shapes.tube(solid("#8A6238", 0.8), [(side * width / 2, 0, low - 0.9), (side * width / 2, 0, low + height + 0.1)], 0.025, 8)
        shapes.banner_cloth(solid(tone, 0.9), width, height, (-width / 2, 0, low), (0, 0, 0), 0.018, int(x * 7) + 40)

    props.group(build, (x, y, 0), turn)


def pink_house(x, y, turn=0.0, lit=False):
    """The Casa Rosada with its flag; `lit` puts floodlights at its feet."""
    for stamp in rosada.BAYS:
        stamp.parts = None

    def build():
        top = rosada.palace()
        shapes.tube(solid("#DDE1E4", 0.3, 0.7), [(0, -0.6, top + 3), (0, -0.6, top + 16)], 0.12)
        shapes.banner_cloth(flag_cloth(), 8.4, 5.0, (0.1, -0.6, top + 10.6), (0, 0, -12), 0.11, 4, 0.12)
        for px in (-34, -20, -7, 7, 20, 34) if lit else ():
            stage.light("SPOT", (px, -13, 0.4), "#FFD9C2", 5200, (px * 0.9, 0, 12), 0.3, 80, 0.9)

    props.group(build, (x, y, 0), turn)


def avenue(half, starts, floors=4, lit=0.2):
    """Apartment houses on both sides of a street that goes away from us."""
    for i, y in enumerate(starts):
        for side in (-1, 1):
            corner = y if side < 0 else y + 10.8
            props.group(lambda: city.front(4, floors + (i + side) % 2, 3 + i * 2 + side, lit), (side * half, corner, 0), -side * 90)


def ball(material, x, y, z, size, squash=1.0):
    outline = [(max(math.sin(math.pi * i / 10), 0.001) * size, -math.cos(math.pi * i / 10) * size * squash) for i in range(11)]
    return shapes.lathe(material, outline, (x, y, z), 16, 180)


def puffs(x, y, z, count, rise, spread, size=0.3, tone="#F2F2EE", drift=0.0, seed=3):
    """Steam or smoke as round clouds that grow while they climb."""
    rng = random.Random(seed)
    for _ in range(count):
        t = rng.random()
        spot = (x + drift * t + rng.gauss(0, spread * (0.25 + t)), y + rng.gauss(0, spread * 0.5), z + t * rise)
        ball(solid(tone, 0.95), *spot, size * (0.4 + t)).pass_index = 1


def torch(x, y, z, power=60):
    """A burning stick held over the heads."""
    shapes.tube(solid("#4A3020", 0.9), [(x, y, z - 1.0), (x, y, z)], 0.03, 8)
    props.flames(x, y, z - 0.02, 0.42)
    props.lamp((x, y - 0.1, z + 0.35), "#FF9440", power, 0.15)


def _saddled(coat, step):
    """A horse on the walk that looks at -Y; `step` says which legs are in the air."""
    root = bpy.data.objects.new("horse", None)
    bpy.context.collection.objects.link(root)
    hide = Clay(root, fabric(coat, 0.6, 0.25, 2.5), 0.018, 4)
    hide.path([(0, 0.78, 1.22), (0, 0.2, 1.16), (0, -0.48, 1.2)], [0.32, 0.33, 0.29]).ball((0, 0.82, 1.27), (0.29, 0.32, 0.3))
    hide.path([(0, -0.55, 1.3), (0, -0.86, 1.66), (0, -1.0, 1.95)], [0.25, 0.16, 0.115])
    hide.path([(0, -0.99, 1.98), (0, -1.22, 1.8), (0, -1.42, 1.58)], [0.12, 0.1, 0.07])
    dark = Clay(root, fabric("#1E1512", 0.8, 0.3), 0.016, 2)
    for side in (-1, 1):
        hide.rod((side * 0.06, -0.96, 2.05), (side * 0.075, -0.98, 2.2), 0.035, 0.012)
        for y, out in ((-0.52, 0.17), (0.86, 0.18)):
            lifted = side * (1 if y < 0 else -1) * step > 0
            knee, foot = ((-0.34, 0.66), (-0.2, 0.34)) if lifted else ((0.02, 0.58), (0.04, 0.1))
            hide.path([(side * out, y, 1.02), (side * out, y + knee[0], knee[1]), (side * out, y + foot[0], foot[1])], [0.15, 0.075, 0.05])
            dark.rod((side * out, y + foot[0], foot[1]), (side * out, y + foot[0] - 0.02, foot[1] - 0.06), 0.06, 0.07)
        part(root, shapes.tube(solid("#2A1A12", 0.7), [(side * 0.09, -1.34, 1.66), (side * 0.12, -1.02, 1.84), (side * 0.1, -0.42, 1.66)], 0.013, 5))
    hide.done()
    dark.path([(0, -0.9, 2.1), (0, -0.74, 1.84), (0, -0.5, 1.56)], [0.05, 0.075, 0.05])
    dark.path([(0, 1.12, 1.42), (0, 1.3, 1.2), (0, 1.32, 0.7)], [0.07, 0.09, 0.05]).done()
    blanket = Clay(root, fabric("#B8322C", 0.9, 0.2), 0.018, 2)
    blanket.path([(-0.3, 0.12, 1.12), (0, 0.12, 1.5), (0.3, 0.12, 1.12)], [0.12, 0.1, 0.12]).path([(-0.28, 0.32, 1.12), (0, 0.32, 1.5), (0.28, 0.32, 1.12)], [0.12, 0.1, 0.12]).done()
    return root


CADET = dict(top="jacket", colour="#2E4478", lining="#C8322C", trousers="#8E949C", shoes="#15120F", hair="short", hair_colour="#2A1A12", beard=False, glasses=False, old=False, gear=("kepi",))


def rider(x, y, turn, seed, coat="#7A4A2A", lance=True, sabre=False):
    """A mounted cadet with a lance and its pennon, or a sabre in the air."""
    def build():
        _saddled(coat, 1 if seed % 2 else -1)
        hands = {1: (0.36, -0.3, 1.86), -1: (-0.06, -0.4, 1.12)} if sabre else RIDE["hands"]
        folk.put(0, 0.12, 0, folk.neighbour(seed, **CADET), RIDE, 0.7, hands=hands)
        if sabre:
            shapes.tube(solid("#E4E8EC", 0.2, 0.9), [(0.37, -0.22, 2.6), (0.42, -0.3, 3.1), (0.5, -0.32, 3.5)], 0.022, 6, 0.4)
        if lance:
            shapes.tube(solid("#8A5A30", 0.7), [(0.44, -0.15, 0.95), (0.44, 0.0, 3.9)], 0.02, 6)
            shapes.banner_cloth(flag_cloth(), 0.72, 0.42, (0.44, 0.0, 3.4), (0, 0, 70), 0.1, seed, 0.2)

    return props.group(build, (x, y, 0), turn)


CAR_SHAPES = {
    1930: dict(body=[(-2.0, 0.55), (-2.02, 1.12), (-0.72, 1.22), (-0.6, 1.3), (1.62, 1.3), (1.85, 1.1), (1.9, 0.55)], cabin=[(-0.62, 1.25), (-0.48, 1.84), (1.45, 1.86), (1.66, 1.25)], roof=[(-0.6, 1.82), (-0.45, 1.93), (1.4, 1.94), (1.56, 1.8)], half=0.66, wheel=0.4, lamp=1.05),
    1958: dict(body=[(-2.15, 0.42), (-2.22, 0.78), (-2.0, 1.02), (-0.95, 1.1), (1.35, 1.1), (2.1, 0.96), (2.2, 0.62), (2.1, 0.42)], cabin=[(-0.95, 1.06), (-0.42, 1.54), (0.85, 1.56), (1.45, 1.06)], roof=[(-0.5, 1.5), (-0.32, 1.62), (0.75, 1.63), (0.98, 1.5)], half=0.78, wheel=0.34, lamp=0.84),
}


def old_car(colour="#2E4A44", year=1930, bed=False, lights=0.0):
    """A car of 1930 or 1958, or a small lorry with a wooden `bed`; it looks at -Y."""
    shape = CAR_SHAPES[year]
    half, radius = shape["half"], shape["wheel"]
    paint, chrome, dark = solid(colour, 0.3, coat=0.7, grime=0.12), solid("#D4D8DC", 0.2, 0.9), solid("#16181C", 0.6)
    cut = 0.55
    body, cabin, roof = ([(min(y, cut), z) if bed else (y, z) for y, z in shape[name]] for name in ("body", "cabin", "roof"))
    _shell(paint, body, half, 0.08)
    _shell(solid("#1C2A3A", 0.12, coat=0.5), cabin, half * 0.93, 0.04, 0.88)
    _shell(paint, roof, half * 0.84, 0.05)
    back, front = cut if bed else cabin[-1][0], body[1][0] - 0.02
    for side in (-1, 1):
        for low, high in ((cabin[0], cabin[1]), ((0.3, cabin[0][1]), (0.3, cabin[1][1])), ((back, cabin[0][1]), (cabin[2][0], cabin[2][1]))):
            shapes.tube(paint, [(side * half * 0.95, *low), (side * half * 0.83, *high)], 0.045, 6)
        for y in (-1.35, 1.35):
            _wheel(side * (half + 0.18), y, radius, 0.18, "#E8DCC0")
            arc = [(side * (half + 0.06), y + math.cos(a) * (radius + 0.12), radius + math.sin(a) * (radius + 0.12)) for a in (math.pi * (0.02 + 0.12 * k) for k in range(9))]
            shapes.tube(paint, arc, 0.13, 10)
        shapes.box(dark, (0.24, 1.9, 0.05), (side * (half + 0.08), 0, radius - 0.02))
        lens = glow("#FFF0C8", lights) if lights else solid("#F4F0DC", 0.15)
        shapes.lathe(chrome, [(0.05, -0.16), (0.14, -0.04), (0.15, 0.02), (0.13, 0.02)], (side * half * 0.86, front + 0.02, shape["lamp"]), 18, 60, (90, 0, 0))
        shapes.lathe(lens, [(0.001, 0), (0.125, 0)], (side * half * 0.86, front - 0.02, shape["lamp"]), 18, 60, (90, 0, 0), caps=False)
    grille = shape["lamp"] - 0.1
    shapes.box(chrome, (half * 0.9, 0.06, 0.62 if year == 1930 else 0.3), (0, front, grille), bevel=0.02)
    for i in range(7):
        shapes.box(dark, (0.04, 0.03, 0.5 if year == 1930 else 0.2), ((i - 3) * half * 0.115, front - 0.03, grille))
    shapes.box(chrome, (half * 2.3, 0.07, 0.12), (0, -2.3, radius + 0.08), bevel=0.03)
    if bed:
        plank = solid("#9A6E40", 0.85, grime=0.3)
        shapes.slab(plank, half * 2.3, 1.75, 0.1, 0, 1.45, 0.72)
        for side in (-1, 1):
            shapes.slab(plank, 0.06, 1.75, 0.45, side * half * 1.12, 1.45, 0.8)
        shapes.slab(plank, half * 2.3, 0.06, 0.45, 0, 2.3, 0.8)


def derrick(height=16.0, base=2.6, tone="#5A5E62"):
    """The lattice tower of an oil well, standing on the origin."""
    steel = solid(tone, 0.5, 0.5, grime=0.3)
    levels = 7

    def corner(level, index):
        size = base * (1 - 0.78 * level / levels)
        sx, sy = ((-1, -1), (1, -1), (1, 1), (-1, 1))[index % 4]
        return (sx * size, sy * size, height * level / levels)

    for i in range(4):
        shapes.tube(steel, [corner(0, i), corner(levels, i)], 0.11, 6)
        for level in range(levels):
            shapes.tube(steel, [corner(level + 1, i), corner(level + 1, i + 1)], 0.055, 5)
            for start, end in (((level, i), (level + 1, i + 1)), ((level, i + 1), (level + 1, i))):
                shapes.tube(steel, [corner(*start), corner(*end)], 0.04, 5)
    shapes.slab(steel, base * 0.9, base * 0.9, 0.5, 0, 0, height)
    shapes.slab(solid("#8A6238", 0.9, grime=0.4), base * 2.4, base * 2.4, 0.35, 0, 0, 0)


def shutter(x, y, z, width, height, tone="#8A929A"):
    """A roll-down metal blind that faces -Y."""
    steel, joint = solid(tone, 0.45, 0.5, grime=0.35), solid("#2E3238", 0.7)
    count = max(2, round(height / 0.13))
    for i in range(count):
        shapes.slab(steel, width, 0.05 + 0.03 * (i % 2), height / count, x, y, z + i * height / count)
    shapes.slab(joint, width + 0.04, 0.09, 0.07, x, y, z)


def ballot_box(x, y, z, turn=0.0, size=(0.52, 0.4, 0.5), tone="#9A6434"):
    """A wooden urn with its slot, brass corners and padlock."""
    wood, brass = solid(tone, 0.55, grime=0.25, bump=0.15), solid("#D9B04A", 0.3, 0.8)
    wide, deep, tall = size

    def build():
        shapes.slab(wood, *size, bevel=0.012)
        shapes.slab(wood, wide + 0.04, deep + 0.04, 0.05, 0, 0, tall)
        shapes.slab(solid("#120C08", 1.0), wide * 0.55, 0.045, 0.006, 0, 0, tall + 0.049)
        for side in (-1, 1):
            shapes.slab(brass, 0.035, deep + 0.012, tall, side * (wide / 2 - 0.016))
        shapes.box(brass, (0.09, 0.02, 0.11), (0, -deep / 2 - 0.02, tall * 0.84), bevel=0.01)
        shapes.lathe(brass, [(0.035, 0), (0.05, 0), (0.05, 0.02), (0.035, 0.02)], (0, -deep / 2 - 0.02, tall * 0.84 - 0.1), 16, rotation=(90, 0, 0), caps=False)

    props.group(build, (x, y, z), turn)


def stew_pot(x, y, z, radius=0.42, height=0.55, broth="#C8783A"):
    """A big aluminium pot, full and steaming."""
    pot = solid("#A8AEB2", 0.3, 0.8, grime=0.3)
    shapes.lathe(pot, [(0.001, 0), (radius * 0.95, 0), (radius, height), (radius * 1.07, height + 0.02), (radius, height + 0.04), (radius * 0.93, height * 0.9), (0.001, height * 0.88)], (x, y, z), 36)
    shapes.lathe(solid(broth, 0.4), [(0.001, 0), (radius * 0.94, 0)], (x, y, z + height * 0.92), 30, caps=False)
    for side in (-1, 1):
        shapes.tube(pot, [(x + side * radius, y - 0.1, z + height * 0.75), (x + side * (radius + 0.1), y, z + height * 0.75), (x + side * radius, y + 0.1, z + height * 0.75)], 0.02, 6)
    puffs(x, y, z + height + 0.1, 14, 1.1, 0.16, 0.12)


def tin_wall(x, y, z, width, height, tone="#8E8A84", turn=0.0, lean=0.0):
    """A sheet of corrugated iron that faces -Y."""
    sheet = solid(tone, 0.6, 0.4, grime=0.5, bump=0.2)
    count = max(3, round(width / 0.16))

    def build():
        shapes.slab(sheet, width, 0.03, height)
        for i in range(count):
            shapes.lathe(sheet, [(0.045, 0), (0.045, height)], (-width / 2 + (i + 0.5) * width / count, -0.015, 0), 8, 60)

    props.group(build, (x, y, z), turn).rotation_euler.x = math.radians(lean)


def queue(spots, person, stances=("stand", "rest", "crossed", "hold"), moods=("worried", "calm", "angry"), first=10, turn=0.0, **change):
    """A line of people from (x, y) spots; `person` is the builder of each one."""
    for i, (x, y) in enumerate(spots):
        person(x, y, turn + (i * 37 % 25) - 12, stances[i % len(stances)], first + i, mood=moods[i % len(moods)], **change)
