"""From 1958 to 1973: students in the street, oil, a vote left blank and the road to the airport."""

import math
import random

from .. import city, people, shapes, stage, wheels
from ..scenes.barrio import bus
from ..shading import flag_cloth, solid, wet_paving
from . import eras, extras, folk, props


def blank_vote():
    """A hand lets an empty white ballot fall into the wooden box."""
    stage.sky(props.DAY, 0.7)
    extras.room(11, 7.5, 4.2, "#8E9E86", "#7A6448", "#6A6250", (2.9, 1.9, 2.0, 1.5))
    shapes.slab(solid("#5E7A66", 0.9, grime=0.3), 11, 0.04, 1.3, 0, 7.44)
    shapes.banner_cloth(flag_cloth(), 2.3, 1.42, (-2.7, 7.36, 1.95), (0, 0, 0), 0.02, 3)
    extras.table(0, 2.2, 3.4, 1.0, "#8A5630", 0.8)
    eras.ballot_box(0.0, 2.05, 0.8, 9, (0.62, 0.46, 0.5), "#B0743C")
    voter = (0.6, 2.85)
    hand = (0.17, 2.14, 1.74)
    eras.citizen(*voter, -14, "stand", 1, mood="calm", colour="#4A6A9A", trousers="#3A4256", gear=("brown_fedora", "tie"), height=1.02, head=(-8, 14, 0), hands={-1: extras.reach(*voter, -14, hand, 0, 1.02), 1: (0.27, -0.07, 0.86)}, elbows={-1: (-0.8, 0.1, 0.5), 1: (0.5, 0.8, -0.2)}, grip={-1: "fist", 1: "loose"})
    shapes.box(solid("#FFFDF4", 0.8), (0.27, 0.014, 0.36), (0.05, 2.09, 1.54), (-3, 5, 9))
    for i in range(7):
        shapes.box(solid("#F8F4E8", 0.9), (0.24, 0.32, 0.006), (-0.95 + i * 0.012, 2.1, 0.805 + i * 0.007), (0, 0, 14 + i * 3))
    eras.citizen(-1.7, 4.4, 24, "seat", 5, mood="calm", glasses=True, gear=("tie",), colour="#7A5A42", z=0.05)
    extras.table(-1.45, 3.8, 1.5, 0.6, "#7A4A28", 0.74)
    for i, (x, y, woman) in enumerate(((2.0, 4.9, True), (2.7, 5.5, False), (3.3, 6.1, True))):
        eras.citizen(x, y, -20, ("hold", "crossed", "rest")[i], i + 2, woman, mood=("worried", "calm")[i % 2])
    stage.light("SPOT", (-1.4, 0.2, 3.6), "#FFEBCB", 330, (0.05, 2.1, 1.35), 0.2, 40, 0.7, visible=False)
    extras.ceiling_lamp(-0.6, 4.8, 3.0, power=260)
    extras.fill("#FFE8CC", 130, 3.4)
    stage.camera((-0.1, -0.35, 1.78), (0.06, 3, 1.5), 32)
    return 0.3


def _gusher(foot, peak):
    """Oil that shoots out of the derrick and falls around it in long arcs."""
    oil, rng = solid("#14110F", 0.2, coat=0.6), random.Random(4)
    shapes.lathe(oil, [(0.3, 0), (0.36, foot), (0.62, peak - 0.8), (0.4, peak), (0.001, peak + 0.2)], (0, 0, 0.4), 16, 60)
    for i in range(30):
        angle, out, top = i * 2.4, rng.uniform(1.2, 4.4), peak + rng.uniform(-0.9, 0.7)
        drop = rng.uniform(2.0, 5.5)
        arc = [(math.cos(angle) * out * t, math.sin(angle) * out * t, top + 1.1 * t - (drop + 1.1) * t * t) for t in (0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.0)]
        shapes.tube(oil, arc, rng.uniform(0.3, 0.42), 7, 0.25)
        for t in (1.12, 1.3):
            eras.ball(oil, math.cos(angle) * out * t, math.sin(angle) * out * t, top + 1.1 * t - (drop + 1.1) * t * t, 0.13, 1.7)


def oil_rush():
    """The well blows black and the crew in helmets throws its arms up."""
    stage.sky(props.GOLDEN, 0.85, clouds=0.5, cloud_colour="#FFE2C4", sun_side=30)
    props.sun("#FFD9A6", 4.0, (-0.6, 0.8, -0.55))
    shapes.ground(props.earth("#9A7A46", "#C4A264", 0.3, 0.8), 600)
    props.hills(210, 17, "#9A7E78", 3)
    props.group(lambda: (eras.derrick(8, 1.7), _gusher(8, 12.2)), (0.6, 21, 0), 16)
    for x, y, tall in ((-17, 40, 14), (19, 46, 15), (-30, 64, 15), (9, 78, 15)):
        props.group(lambda: eras.derrick(tall), (x, y, 0), 20)
    for x, y, turn, tone in ((-5.6, 10.2, 34, "#C8452E"), (6.2, 10.0, -36, "#4E8AA0")):
        props.group(lambda: eras.old_car(tone, 1958, True), (x, y, 0), turn, 1.1)
    shapes.lathe(solid("#1A1512", 0.12, coat=0.6), [(0.001, 0), (3.6, 0)], (0.4, 17.5, 0.02), 30, caps=False, scale=(1.4, 0.8, 1))
    crew = ((-2.7, 5.0, 34, "cheer", 3), (-1.2, 4.3, 14, "cheer", 5), (0.45, 5.0, -4, eras.FIST_UP, 7), (1.9, 4.4, -22, "cheer", 9), (3.3, 5.3, -36, "wave", 2), (-3.9, 6.3, 34, "clap", 8))
    for x, y, turn, stance, seed in crew:
        folk.officer(x, y, turn, "worker", False, seed, stance, mood="glad", gear=("hard_hat",), colour=("#C8B48A", "#5E7EA8", "#D9C8A0")[seed % 3], trousers="#4A4A50")
    for x, y, turn, stance, seed in ((-1.9, 9.6, 176, "gaze", 4), (2.6, 10.4, 190, "cheer", 6)):
        folk.officer(x, y, turn, "worker", False, seed, stance, gear=("hard_hat",))
    for x, y in ((4.4, 7.6), (5.0, 7.9), (-4.9, 8.0)):
        shapes.lathe(solid("#3E5A6E", 0.5, 0.3, grime=0.3), [(0.3, 0), (0.33, 0.3), (0.35, 0.33), (0.33, 0.36), (0.33, 0.9), (0.3, 0.92), (0.001, 0.9)], (x, y, 0), 24)
    extras.fill("#FFE0B8", 280, 5)
    stage.camera((0.0, -1.6, 1.6), (0.0, 9, 3.6), 26)
    return 0.15


def lay_or_free():
    """Students with blank banners fill the street in front of the university."""
    stage.sky(props.DAY, 0.8, clouds=0.6, cloud_colour="#FFFFFF", sun_side=-40)
    props.sun("#FFE6C4", 3.8, (0.6, 0.8, -0.65))
    shapes.ground(wet_paving("#8E8A84", 0.4, 0.42), 300)
    city.government_house(0.0, 48)
    for x in (-19, 19):
        city.tree(x, 34, 8, int(x) + 40)
    eras.crowd(people.scattered(620, (-26, 26), (9.5, 34), 8, 0.7), 8, 0, ("stand", "cheer", "wave", "stand"), eras.SHIRTS + ("#4E5A72", "#7A5A42", "#B8506A", "#4E8A8A"))
    for x, y, wide, low, turn, tone in ((-6.2, 11.0, 5.4, 2.4, 5, "#F4F1E8"), (5.8, 12.2, 5.4, 2.5, -5, "#E8D49A"), (0.2, 17, 7.0, 3.1, 0, "#F4F1E8"), (-11, 20, 6, 3.4, 6, "#C8DCEC"), (11, 21, 6, 3.4, -6, "#F4F1E8")):
        eras.sheet_banner(x, y, wide, 1.35, low, turn, tone)
    front = ((-2.9, 4.5, 4, False), (-1.75, 4.5, 2, True), (-0.6, 4.5, 0, False), (0.6, 4.5, 0, True), (1.75, 4.5, -2, False), (2.9, 4.5, -4, False))
    for i, (x, y, turn, woman) in enumerate(front):
        hands = {side: (side * 0.22, -0.46, 1.2) for side in (-1, 1)}
        eras.citizen(x, y, turn, "walk", i + 3, woman, mood=("shout", "glad")[i % 2], gear=("tie",) if not woman else (), hands=hands, grip={-1: "fist", 1: "fist"}, glasses=i in (0, 3), old=False, hair_colour=folk.HAIRS[i % 5][0])
    shapes.banner_cloth(solid("#F8F4E8", 0.9), 6.4, 0.78, (-3.2, 4.0, 0.44), (0, 0, 0), 0.008, 6)
    for x, y, turn, stance, seed, woman in ((-4.6, 6.0, 28, "cheer", 4, False), (-2.4, 6.2, 10, eras.FIST_UP, 7, False), (0.0, 6.0, 0, eras.RAISED, 8, True), (2.5, 6.3, -10, eras.FIST_UP, 9, False), (4.7, 6.1, -28, "wave", 10, True)):
        eras.citizen(x, y, turn, stance, seed, woman, mood="shout", gear=(), old=False, hair_colour=folk.HAIRS[seed % 5][0])
    extras.fill("#FFE8D0", 280, 5)
    stage.camera((0.0, -1.7, 1.75), (0.0, 9, 2.85), 27)
    return 0.1


def _riders_on_the_bed():
    """People standing on a lorry with drums and flags, built round its bed."""
    for i, (x, y, stance, drum) in enumerate(((-0.7, 0.0, eras.DRUMMING, True), (0.6, 0.1, "cheer", False), (-0.1, 0.9, eras.FIST_UP, False), (-0.75, 1.7, "wave", False), (0.7, 1.7, "cheer", False), (0.0, 2.6, "wave", False))):
        eras.militant(x, y, 0, stance, i + 2, 1.95, mood="glad", gear=("bombo",) if drum else ())
    for x, y, seed in ((0.95, 0.9, 4), (-1.0, 2.6, 7)):
        shapes.tube(solid("#C9CDD2", 0.35, 0.8), [(x, y, 1.2), (x, y, 5.9)], 0.025, 6)
        shapes.banner_cloth(flag_cloth(), 2.1, 1.3, (x, y, 4.6), (0, 0, 25), 0.12, seed, 0.25)


def charter_return():
    """Buses and lorries full of people with drums go down the highway to the airport."""
    stage.sky(props.GOLDEN, 0.8, clouds=0.6, cloud_colour="#FFE2C4", sun_side=-20)
    props.sun("#FFD29A", 3.8, (0.6, 0.7, -0.5))
    shapes.ground(props.earth("#6E7A3E", "#98984E", 0.2, 0.8), 700)
    shapes.slab(solid("#6A6664", 0.85, grime=0.25, bump=0.2), 11, 400, 0.05, 1.0, 180)
    for i in range(40):
        shapes.slab(solid("#F4F1E8", 0.7), 0.18, 2.2, 0.02, 1.2, 4 + i * 5, 0.05)
    props.group(lambda: wheels.lorry(colour="#B8452E", lights=2.0, cargo=_riders_on_the_bed), (-1.6, 10.2, 0.05), 30)
    props.group(lambda: bus(0, 0), (4.6, 17.5, 0.05), 72)
    props.group(lambda: wheels.lorry(colour="#3E6A8A", lights=2.0, cargo=_riders_on_the_bed), (-2.2, 24, 0.05), 6)
    props.group(lambda: bus(0, 0), (3.7, 38, 0.05), 80)
    for i in range(7):
        props.group(lambda: wheels.lorry("#C8B48A", ("#7A8A4E", "#B8452E", "#3E6A8A")[i % 3], 2.0), ((-2.4, 3.6)[i % 2], 46 + i * 9, 0.05), 3)
    eras.flags(9, (-3, 5), (30, 60), 5)
    for x, y in ((-13, 22), (-17, 40), (14, 26), (19, 48), (-24, 60)):
        city.tree(x, y, 8, int(x) + 50)
    for i in range(9):
        shapes.slab(solid("#5A4030", 0.9), 0.22, 0.22, 7.5, 9.5, 12 + i * 12)
        shapes.slab(solid("#5A4030", 0.9), 1.7, 0.14, 0.14, 9.5, 12 + i * 12, 6.8)
    for x, y, turn, stance, seed, gear in ((3.0, 4.6, -26, eras.DRUMMING, 6, ("bombo",)), (4.2, 5.5, -34, "cheer", 3, ()), (1.85, 5.6, -14, "wave", 9, ()), (-4.3, 5.4, 40, eras.FIST_UP, 5, ())):
        eras.militant(x, y, turn, stance, seed, mood="glad", gear=gear)
    people.carried_flag(flag_cloth(), 3.75, 5.9, 5, 3.0, 1.8)
    extras.fill("#FFE0B8", 320, 5)
    stage.camera((0.0, -1.6, 1.8), (0.1, 9, 2.7), 27)
    return 0.2


SCENES = {"era_blank_vote": blank_vote, "era_oil_rush": oil_rush, "era_lay_or_free": lay_or_free, "era_charter_return": charter_return}
