"""Renders a line-up of the people in keyart/cast to check them.

Run: blender -b --factory-startup --python art/blender/cast_sheet.py -- <picture.png>
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from keyart import shapes, stage  # noqa: E402
from keyart.cast import Look, figure  # noqa: E402
from keyart.shading import solid  # noqa: E402

stage.reset()
stage.sky([(0.45, "#6A7A90"), (0.5, "#A8C4DC"), (1.0, "#5E8CC0")], 0.7)
shapes.ground(solid("#8A8478", 0.9), 60)
ARMY = dict(top="shirt", colour="#5E6B40", lining="#5E6B40", trousers="#525E38", shoes="#17130F")
POLICE = dict(top="shirt", colour="#3D5E94", lining="#E8ECF2", trousers="#1E2C4C", shoes="#0F1116")
CAST = [
    (Look(hair="curly", beard=True, colour="#A8483A", mood="worried"), "stand"),
    (Look(hair="long", hair_colour="#6E2F1A", brow_colour="#4A2010", colour="#4E7A5A", mood="scared", build=0.9, height=0.95), "surrender"),
    (Look(hair="bald", hair_colour="#D8D4CC", brow_colour="#B8B4AA", old=True, glasses=True, top="shirt", colour="#8C7A5E", gear=("flat_cap",)), "crossed"),
    (Look(**ARMY, mood="angry", gear=("army_helmet", "armour", "rifle", "gloves")), "rifle"),
    (Look(**POLICE, gear=("police_cap", "police_kit")), "rest"),
    (Look(hair="bun", hair_colour="#3B2418", top="hoodie", colour="#D9A02E", mood="glad", build=0.92, gear=("backpack",)), "wave"),
    (Look(hair="none", top="shirt", colour="#C8451E", trousers="#C8451E", gear=("rescue_helmet", "life_vest")), "stretch"),
    (Look(**POLICE, hair="messy", beard=True, gear=("blanket", "mate")), "ground"),
    (Look(hair="messy", hair_colour="#1A120E", skin="#9C6242", top="tee", colour="#3E8CC4", mood="scared"), "cheer"),
]
for i, (look, pose) in enumerate(CAST):
    figure((i - 4) * 0.98, 0, (i - 4) * -4, look, pose)
stage.light("SUN", (-20, -20, 30), "#FFE8C8", 3.5, (0, 0, 0), 3)
stage.camera((0, -9.5, 1.5), (0, 0, 1.02), 38)
stage.render(os.path.abspath(sys.argv[sys.argv.index("--") + 1]), 1920, 620, 64, 0, "AgX - Punchy")
