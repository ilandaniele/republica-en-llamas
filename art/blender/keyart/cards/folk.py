"""The people of the cards: neighbours of every kind, children, workers and uniforms."""

import random

from ..cast import Look, figure

ARMY = dict(top="shirt", colour="#66743F", lining="#4E5A30", trousers="#59663A", shoes="#1B1612", hair="none")
POLICE = dict(top="shirt", colour="#4470B0", lining="#E8ECF2", trousers="#243660", shoes="#12151C", hair="none")
RESCUE = dict(top="shirt", colour="#D9481C", lining="#2A2D33", trousers="#D9481C", shoes="#1B1D22", hair="none")
REBEL = dict(top="jacket", colour="#5A5240", lining="#B8322C", trousers="#3E4238", shoes="#1B1612", hair="messy")
WORKER = dict(top="shirt", colour="#3E70AE", lining="#E8E2D2", trousers="#34507E", shoes="#2A1E18", hair="none")
CREW = dict(top="shirt", colour="#EE7426", lining="#F4F1E8", trousers="#EE7426", shoes="#E8E4DA")
SUIT = dict(top="jacket", colour="#2E3448", lining="#F4F1E8", trousers="#262B3C", shoes="#14110F")

SKINS = ("#D79B72", "#E2B08A", "#B07A54", "#C98A62", "#A86C48", "#DBA47C")
HAIRS = (("#2A1A12", "#1D120D"), ("#5A2A18", "#3A1A10"), ("#1A120E", "#120C0A"), ("#7A4A24", "#4E2E16"), ("#8A3A20", "#5A2414"))
GREYS = ("#E2DED6", "#C9C4BA")
TOPS = ("#B8443A", "#3E6EA8", "#D9A02E", "#4E8A5E", "#8A5A9C", "#C8703A", "#4E9AA8", "#B8506A", "#7A8A3E")
TROUSERS = ("#2C3850", "#3A5488", "#4A3E38", "#3E4A44", "#54483E")
CUTS = ("short", "long", "curly", "bun", "messy", "short", "long", "bald")


def neighbour(seed, **change):
    """Somebody from the street; each seed is always the same person."""
    rng = random.Random(seed * 31 + 7)
    cut = CUTS[seed % len(CUTS)]
    old = cut == "bald" or rng.random() < 0.18
    hair, brow = GREYS if old else rng.choice(HAIRS)
    slim = cut in ("long", "bun")
    look = dict(
        skin=rng.choice(SKINS), hair=cut, hair_colour=hair, brow_colour=brow, old=old, glasses=rng.random() < 0.2,
        beard=not slim and rng.random() < 0.4, top=rng.choice(("jacket", "hoodie", "shirt", "jacket", "tee")),
        colour=TOPS[seed % len(TOPS)], trousers=rng.choice(TROUSERS), shoes=rng.choice(("#2A1E18", "#E8E4DA", "#4A2E1C")),
        build=0.92 if slim else rng.uniform(0.98, 1.1), height=(0.95 if slim else 1.0) * rng.uniform(0.97, 1.03), seed=seed,
    )
    return Look(**{**look, **change})


def child(seed, **change):
    young = dict(height=0.66, skull=1.5, beard=False, old=False, glasses=False, hair=("messy", "long", "short", "curly")[seed % 4], hair_colour=HAIRS[seed % 5][0], brow_colour=HAIRS[seed % 5][1])
    return neighbour(seed, **{**young, **change})


GEAR = {
    ("army", True): ("army_helmet", "armour", "rifle", "gloves"), ("army", False): ("army_helmet", "army_belt"),
    ("police", True): ("police_cap", "police_kit"), ("police", False): ("police_cap", "police_kit"),
    ("rebel", True): ("beret", "bandana", "rifle"), ("rebel", False): ("beret", "bandana"),
    ("worker", True): ("hard_hat", "hi_vis"), ("worker", False): ("hard_hat", "hi_vis"),
}
KINDS = {"army": ARMY, "police": POLICE, "rebel": REBEL, "worker": WORKER}


def uniform(kind, armed=False, seed=1, **change):
    rng = random.Random(seed * 17 + 3)
    hair, brow = rng.choice(HAIRS)
    look = dict(KINDS[kind], skin=rng.choice(SKINS), hair_colour=hair, brow_colour=brow, beard=kind == "rebel" and rng.random() < 0.6, gear=GEAR[kind, armed], seed=seed)
    return Look(**{**look, **change})


POSE_PARTS = ("hips", "lean", "sway", "twist", "head", "hands", "feet", "elbows", "knees", "grip")


def split(change):
    """What somebody looks like on one side, how they stand on the other."""
    stance = {key: change[key] for key in POSE_PARTS if key in change}
    return {key: value for key, value in change.items() if key not in stance}, stance


def put(x, y, turn, look, pose="stand", z=0.0, **changes):
    """A figure with as much detail as its distance to the camera deserves."""
    return figure(x, y, turn, look, pose, z, min(0.016, max(0.008, 0.005 + y * 0.0009)), **changes)


def person(x, y, turn=0.0, pose="stand", seed=1, z=0.0, **change):
    if pose == "phone":
        change = {"gear": ("phone",), **change}
    looks, stance = split(change)
    return put(x, y, turn, neighbour(seed, **looks), pose, z, **stance)


def officer(x, y, turn=0.0, kind="police", armed=True, seed=1, pose=None, z=0.0, **change):
    looks, stance = split(change)
    return put(x, y, turn, uniform(kind, armed, seed, **looks), pose or ("rifle" if armed and kind != "police" else "rest"), z, **stance)


def standing(spots, poses=("stand", "rest", "phone", "crossed"), moods=("calm", "worried", "glad"), first=1):
    """Several neighbours from (x, y, turn) spots."""
    for i, (x, y, turn) in enumerate(spots):
        person(x, y, turn, poses[i % len(poses)], first + i, mood=moods[i % len(moods)])
