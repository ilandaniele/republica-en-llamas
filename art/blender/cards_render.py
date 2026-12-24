"""Renders the card illustrations that are drawn as pixel art.

Run: blender -b --factory-startup --python art/blender/cards_render.py -- <folder> <scale> <samples> [names...]
Then art/blender/cards_finish.py turns each PNG into the illustration that the game loads.
"""
import os
import sys
import traceback

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from keyart import ink, shading, stage  # noqa: E402
from keyart.cast import clay  # noqa: E402
from keyart.cards import SCENES, grid_of  # noqa: E402

LOOK = "AgX - Punchy"

folder, scale, samples, *names = sys.argv[sys.argv.index("--") + 1 :]
for name in names or SCENES:
    stage.reset()
    shading._cache.clear()
    clay._fabrics.clear()
    try:
        exposure = SCENES[name]()
        grid = grid_of(name)
        size = [round(side * 3 * float(scale)) for side in grid]
        path = os.path.abspath(os.path.join(folder, name))
        stage.render(f"{path}.png", *size, int(samples), exposure, LOOK)
        ink.save(path, grid)
    except Exception:
        traceback.print_exc()
        print("FAILED", name)
