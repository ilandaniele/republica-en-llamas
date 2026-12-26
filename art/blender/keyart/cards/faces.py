"""Portraits of the people the player can be, from the chest up, each in front of what they do."""

from ..cast import Look
from .. import shapes, stage
from ..shading import solid
from . import folk, props

GRID = (200, 240)

WALL = {"figure": "#2C3450", "civilian": "#4A4438"}
OFFICE = dict(top="jacket", shoes="#14110F", trousers="#262B3C")


def _people():
    """Who each one is: group, look and pose."""
    grey = dict(hair_colour="#C9C4BA", brow_colour="#8A857C", old=True)
    return {
        "governor": ("figure", Look(**OFFICE, colour="#2E3E66", hair="short", hair_colour="#4A4440", brow_colour="#3A3430", old=True, gear=("tie",), skin="#D9A27C"), "hips"),
        "deputy": ("figure", Look(**OFFICE, colour="#8C2F46", lining="#F4F1E8", hair="bun", hair_colour="#3A2016", glasses=True, skin="#C98A62", build=0.92), "crossed"),
        "mayor": ("figure", Look(top="shirt", colour="#DCE6EE", trousers="#2C3850", hair="bald", beard=True, skin="#D79B72", hair_colour="#3A2A20", mood="glad", gear=("tie",), lining="#B5452E"), "rest"),
        "general": ("figure", Look(top="jacket", colour="#56643A", lining="#DCD6B8", trousers="#4A5632", hair="none", skin="#C98A62", brow_colour="#8A857C", old=True, mood="calm", gear=("beret", "medals")), "stand"),
        "commissioner": ("figure", Look(**{**folk.POLICE, "colour": "#2E4A7E"}, skin="#D79B72", beard=True, hair_colour="#5A4A40", brow_colour="#3A2E28", gear=("police_cap", "medals")), "crossed"),
        "union_leader": ("figure", Look(top="jacket", colour="#7A4A2C", lining="#4E9BC8", trousers="#34507E", hair="messy", beard=True, hair_colour="#2A1A12", skin="#B07A54", build=1.12, mood="calm"), "hips"),
        "tycoon": ("figure", Look(**OFFICE, colour="#23262E", lining="#E8D9A8", hair="short", skin="#E2B08A", mood="glad", gear=("tie",), **grey), "phone"),
        "spymaster": ("figure", Look(top="coat", colour="#4A4650", lining="#1E2028", hair="long", hair_colour="#1A120E", skin="#E2B08A", build=0.92, gear=("shades",)), "crossed"),
        "kingpin": ("figure", Look(top="jacket", colour="#7A2A34", lining="#1C1A22", trousers="#26242E", shoes="#14110F", hair="short", hair_colour="#1A120E", beard=True, skin="#C98A62", mood="calm", gear=("shades",)), "crossed"),
        "commander": ("figure", Look(top="coat", colour="#5A6040", lining="#8C2F2C", trousers="#3E4430", hair="long", hair_colour="#2A1A12", brow_colour="#1A120E", skin="#B07A54", build=0.92, mood="calm", gear=("beret",)), "hips"),
        "neighbour": ("civilian", Look(top="hoodie", colour="#C8703A", hair="curly", hair_colour="#2A1A12", skin="#C98A62", mood="glad"), "rest"),
        "worker": ("civilian", Look(**{**folk.WORKER, "colour": "#3E70AE"}, skin="#B07A54", beard=True, gear=("hard_hat",)), "hips"),
        "teacher": ("civilian", Look(top="coat", colour="#F2F1EA", lining="#4E9AA8", hair="long", hair_colour="#6A3A20", brow_colour="#4A2614", glasses=True, skin="#E2B08A", build=0.92, mood="glad", gear=("folder",)), "carry"),
        "doctor": ("civilian", Look(top="coat", colour="#EEF3F4", lining="#3E8C8A", hair="short", hair_colour="#1A120E", skin="#A86C48", gear=("stethoscope",)), "crossed"),
        "outlaw": ("civilian", Look(top="hoodie", colour="#3A3E48", hair="messy", hair_colour="#1A120E", skin="#D79B72", beard=True, mood="angry", gear=("hood",)), "crossed"),
        "family": ("civilian", Look(top="shirt", colour="#B8506A", hair="long", hair_colour="#5A2A18", brow_colour="#3A1A10", skin="#D79B72", build=0.92, mood="glad"), "rest"),
    }


def _portrait(role):
    def build():
        group, look, pose = _people()[role]
        stage.sky(props.NIGHT, 0.5)
        shapes.slab(solid(WALL[group], 0.9, grime=0.25, bump=0.2), 14, 0.2, 9, 0, 2.6, -1)
        folk.put(0, 0, 10, look, pose)
        if role == "family":
            folk.put(-0.42, 0.35, 16, Look(top="jacket", colour="#3E6EA8", hair="short", beard=True, skin="#C98A62", mood="calm"), "rest")
            folk.put(0.3, -0.3, 0, folk.child(3, colour="#F2C230", mood="glad"), "stand", 0.12)
        stage.light("AREA", (-0.9, -2.6, 2.3), "#FFE6C8", 105, (0, 0, 1.5), 1.6, visible=False)
        stage.light("AREA", (2.2, 1.2, 2.4), "#A9C0FF", 110, (0, 0, 1.4), 0.9, visible=False)
        stage.light("AREA", (0.4, 1.4, 0.4), "#FFB45C" if group == "civilian" else "#8CBCE6", 26, (0.2, 2.6, 1.9), 1.4, visible=False)
        stage.camera((0.0, -2.35, 1.6), (0.0, 0, 1.5), 92)
        return 0.35

    return build


SCENES = {f"personaje_{role}": _portrait(role) for role in _people()}
