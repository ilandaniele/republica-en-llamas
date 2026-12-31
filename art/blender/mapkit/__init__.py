"""The 3D map models and the kit they are drawn with; see ../map_models.py. Runs inside Blender."""
from . import arms, blocks, city, civic, country, districts, harbour, icons, landmarks, nature, navy, people, siege, stadiums, vehicles

THEMES = (blocks, districts, city, civic, icons, stadiums, landmarks, country, nature, vehicles, people, harbour, arms, navy, siege)
MODELS = tuple(model for theme in THEMES for model in theme.MODELS)

SPINNING = {"ground": False, "from_anywhere": True}
OPTIONS = {
    "windmill_rotor": SPINNING,
    "wind_rotor": SPINNING,
    "ship": {"ground": False},
    "destroyer": {"ground": False},
    "submarine": {"ground": False},
    "drone": SPINNING,
    "swarm": SPINNING,
    "protest": {"occlusion": 0.35},
}


def options(name):
    return OPTIONS.get(name, {})
