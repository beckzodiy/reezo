"""The clouds over the units of the map that are still to come: python clouds.py <folder> [--samples 24]
They lie over every such unit, so none of them touches an edge of the picture. Writes clouds.webp and clouds-night.webp"""

import argparse
import math
import os
import random
import sys

import bpy  # has to be the first one of Blender
import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grade
import kit
import render
from plan import LENGTH

SIZE = (720, 1120)
#: Where they are: x, how far down, and how large. Between them the road and the names stay free
PLACES = [(-4.1, 0.2, 1.0), (2.2, 0.13, 0.62), (4.3, 0.29, 0.95), (-1.9, 0.36, 0.6), (-4.4, 0.5, 0.9), (3.5, 0.52, 1.05), (0.4, 0.62, 0.55),
          (-3.7, 0.72, 1.1), (4.4, 0.75, 0.8), (1.6, 0.86, 0.85), (-4.3, 0.9, 0.62)]


def cloud(x, v, size, seed):
    pick = random.Random(seed)
    with kit.at(x, -LENGTH * v, 3.0, pick.uniform(-8, 8), size):
        for i, (dx, dy, r) in enumerate(((0, 0, 0.82), (-0.85, -0.05, 0.62), (0.85, -0.1, 0.66), (-1.5, -0.15, 0.42), (1.5, -0.2, 0.42), (0.35, 0.4, 0.66), (-0.45, 0.35, 0.6), (0.2, -0.45, 0.5))):
            r *= pick.uniform(0.88, 1.12)
            kit.ball(r, dx + pick.uniform(-0.1, 0.1), dy, r * 0.45, "cotton", (1.15, 1, 0.72), 0.13, seed + i, 4)


def draw(folder, samples, threads):
    render.clear()
    scene = render.set_up(*SIZE, samples, True, threads)
    render.light(scene)
    home = bpy.data.collections.new("world")
    scene.collection.children.link(home)
    kit.begin(home)
    for i, place in enumerate(PLACES):
        cloud(*place, i * 11 + 3)
    # As high as they are, they would be seen further up
    render.look(scene, 0, -LENGTH / 2, z=3.0)
    render.shoot(scene, folder)


def picture(folder, look, shade, strength):
    """The clouds with soft edges, and their shadow on the ground"""
    image = grade.picture(folder, look, True, True)
    colors, alpha = np.asarray(image.convert("RGB")), image.getchannel("A")
    soft = np.asarray(alpha.filter(ImageFilter.GaussianBlur(5)), dtype=np.float32) / 255
    soft = np.clip((soft - 0.32) / 0.6, 0, 1) * strength
    dark = Image.new("L", image.size)
    dark.paste(alpha, (14, 40))
    dark = np.asarray(dark.filter(ImageFilter.GaussianBlur(14)), dtype=np.float32) / 255 * shade[1]
    # What lies under the soft edge gets the colour of the cloud beside it
    full = Image.new("RGB", image.size, tuple(int(c) for c in np.median(colors[np.asarray(alpha) > 250], 0)))
    full.paste(image, (0, 0), alpha)
    whole = soft + dark * (1 - soft)
    out = (np.asarray(full) * soft[..., None] + np.array(shade[0]) * (dark * (1 - soft))[..., None]) / np.maximum(whole, 1e-4)[..., None]
    return Image.fromarray(np.dstack([np.clip(out, 0, 255), whole * 255]).astype(np.uint8), "RGBA").resize((540, 840), Image.LANCZOS)


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("folder")
    options.add_argument("--samples", type=int, default=24)
    options.add_argument("--threads", type=int, default=6)
    options.add_argument("--light", help="a folder with what was drawn before")
    options = options.parse_args()
    os.makedirs(options.folder, exist_ok=True)
    drawn = options.light or os.path.join(options.folder, "clouds-light")
    if not options.light:
        draw(os.path.abspath(drawn), options.samples, options.threads)
    picture(drawn, grade.DAY, ((52, 84, 74), 0.16), 0.92).save(os.path.join(options.folder, "clouds.webp"), quality=62, method=6)
    picture(drawn, grade.NIGHT, ((3, 14, 20), 0.3), 0.72).save(os.path.join(options.folder, "clouds-night.webp"), quality=62, method=6)
