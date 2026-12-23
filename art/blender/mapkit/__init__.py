"""The 3D map models and the kit they are drawn with; see ../map_models.py. Runs inside Blender."""
from . import blocks, city, country, harbour, landmarks, nature, people, vehicles

THEMES = (blocks, city, landmarks, country, nature, vehicles, people, harbour)
MODELS = tuple(model for theme in THEMES for model in theme.MODELS)

SPINNING = {"ground": False, "from_anywhere": True}
OPTIONS = {
    "windmill_rotor": SPINNING,
    "wind_rotor": SPINNING,
    "ship": {"ground": False},
    "protest": {"occlusion": 0.35},
}


def options(name):
    return OPTIONS.get(name, {})
