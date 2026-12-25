"""Tells the app where the lessons lie on the map, and what is seen there: python places.py"""

import json
import os

import bpy  # noqa: F401  (regions needs it)
import regions
from plan import BEND, STOPS, WIDTH

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../src/components/tg/map/places.json")

places = {
    # How far the road bends to a side, in percent of the width. See `road` in plan.py
    "bend": round(BEND / WIDTH * 100, 2),
    # How far down the five lessons lie, in percent
    "stops": [round(v * 100, 1) for v in STOPS],
    "regions": [
        {
            "key": place.key,
            "name": place.name,
            # The name of the landmark of each unit, and how far down it stands, in percent
            "sights": [{"name": s["name"], "at": round(s["v"] * 100)} for s in (place.first, place.second, place.third)],
        }
        for place in regions.JOURNEY
    ],
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w") as file:
    json.dump(places, file, ensure_ascii=False, indent=1)
    file.write("\n")
