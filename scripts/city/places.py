"""Tells the app where the lessons lie on the map, and what is seen there: python places.py"""

import json
import os

import bpy  # noqa: F401  (regions needs it)
import regions
from plan import BEND, PIXELS, STOPS, TALL, WIDTH, stops

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../src/components/tg/map/places.json")

places = {
    "wide": PIXELS,
    "tall": TALL,
    # Of a unit in which the road bends to the right, in percent. In every second one it bends to the left
    "bend": round(BEND / WIDTH * 100, 2),
    "stops": stops(),
    "regions": [
        {
            "key": place.key,
            "name": place.name,
            # The name of the landmark of each unit, and how far down it stands, in percent
            "sights": [{"name": s["name"], "at": round(s["v"] * 100)} for s in (place.first, place.second)],
        }
        for place in regions.JOURNEY
    ],
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w") as file:
    json.dump(places, file, ensure_ascii=False, indent=1)
    file.write("\n")
