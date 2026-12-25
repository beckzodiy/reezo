"""The city behind the first page, seen from far away: python panorama.py <folder> [--share 0.5]"""

import argparse
import math
import os
import random
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import regions
import render
from kit import at, cyl, dome, mat, minaret, mountain, portal, slab, tree, yard

WIDE, TALL = 1440, 1080
VIEW = 25.0  # units from the left to the right


def bibi_xonim():
    """Samarkand: the great mosque north-east of the Registan"""
    with at(0, 1.6, 0.05):
        cyl(1.7, 2.0, m=mat("bricks", 1.2), n=8, turn=22.5)
        dome(1.6, z=1.95, drum=0.9, drum_m="girih")
    with at(0, -1.2, 0.05):
        portal(3.0, 3.6, 0.9, "brick", "girih", "vines", "lattice", 0.55, 0.72)
        for k in (-1, 1):
            minaret(4.4, 0.3, k * 1.9, 0, 0, "brick", ("bricks", "lattice_brick", "bricks"), "lantern")


def city():
    """Samarkand and its mountains. Only what really stands there may be seen"""
    pick = random.Random(8)
    slab([(-60, -30), (60, -30), (60, 41), (-60, 41)], 0.02, -0.02, "#93b765")
    for x, y, r, h, seed in ((-14, 38, 7, 3.4, 2), (-6.5, 42, 8, 4.8, 1), (2.5, 40, 7.5, 3.6, 5), (10.5, 42, 8, 4.4, 3), (17, 38, 6, 3.0, 4)):
        mountain(x, y, r, h, "#a9bccb", 0.6, seed)
    with at(0, 9, 0, 0, 1.2):
        regions.registan()
    with at(-9.2, 5.5, 0, 14, 1.05):
        regions.gur_emir()
    with at(9.0, 12.0, 0, -12, 1.1):
        bibi_xonim()
    yards = ((-10, -2.2), (-5.2, -3.0), (5.4, -3.2), (10.2, -2.0), (-12, 12), (12.6, 4.5), (8.0, 3.4), (-13.4, 3), (-5.4, 17), (4.6, 18.5))
    for i, (x, y) in enumerate(yards):
        with at(x, y, 0, -x * 1.4):
            yard(4.2, 4.0, pick.choice(("plaster", "white", "sand")), i)
    placed = []
    for i in range(900):
        x, y = pick.uniform(-15, 15), pick.uniform(-7, 24)
        far = math.hypot((x - 0) / 5.6, (y - 7.5) / 5.2)
        near = [(-9.2, 5, 4.2), (9.0, 12, 4.2)] + [(a, b, 2.8) for a, b in yards]
        if far < 1 or any(math.hypot(x - a, y - b) < r for a, b, r in near) or any(math.hypot(x - a, y - b) < 1.25 for a, b in placed) or (abs(x) < 1.6 and y < 5):
            continue
        placed.append((x, y))
        tree(x, y, pick.uniform(0.8, 1.15), pick.choice(("poplar", "round", "dark", "light", "blossom")), i)
        if len(placed) > 120:
            break
    kit.ribbon([(0.5 * math.sin(i * 0.5), -12 + i) for i in range(17)], 2.0, 0.0, kit.mat("paving", 2.0), 0.04)


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("folder")
    options.add_argument("--share", type=float, default=1)
    options.add_argument("--samples", type=int, default=48)
    options.add_argument("--threads", type=int, default=6)
    options = options.parse_args()
    render.clear()
    scene = render.set_up(int(WIDE * options.share), int(TALL * options.share), options.samples, True, options.threads)
    render.light(scene)
    home = bpy.data.collections.new("world")
    scene.collection.children.link(home)
    kit.begin(home)
    city()
    render.TILT = 11.5
    render.look(scene, 0, 4.0, VIEW, 5.4)
    render.shoot(scene, os.path.join(os.path.abspath(options.folder), "home"))
