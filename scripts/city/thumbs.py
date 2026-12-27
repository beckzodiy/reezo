"""Cuts the small pictures for the list of regions out of the finished map: python thumbs.py [--snow]"""

import json
import os
import sys

import bpy  # noqa: F401  (regions needs it)
import regions
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HERE, "../../public/map")
WIDE, TALL = 304, 224  # twice as large as in the app, see RegionSheet.tsx
#: How much of the width is seen
PART = 0.7
END = "-snow.webp" if "--snow" in sys.argv else ".webp"

places = json.load(open(os.path.join(HERE, "../../src/components/tg/map/places.json")))
first = {regions.where(unit)[0].key: unit for unit in regions.order() if regions.where(unit)[1] == 0}
for region in places["regions"]:
    with Image.open(os.path.join(MAP, f"{first[region['key']]}{END}")) as image:
        w, h = image.size
        # The landmark of the first unit stands on the left
        wide, tall = w * PART, w * PART * TALL / WIDE
        top = min(max(region["sights"][0]["at"] / 100 * h - tall / 2, 0), h - tall)
        part = image.crop((0, int(top), int(wide), int(top + tall))).resize((WIDE, TALL), Image.LANCZOS)
        part.save(os.path.join(MAP, f"region-{region['key']}{END}"), quality=80, method=6)
