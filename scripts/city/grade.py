"""Makes the pictures of the app out of what render.py has drawn: python grade.py <drawn> <pictures> [--png] [name ...]"""

import argparse
import os

import bpy
import numpy as np
from PIL import Image

#: How strong the sun, the sky and the lamps are, and their colour
DAY = {"sun": (0.98, (1.0, 0.945, 0.86)), "sky": (0.68, (0.95, 0.98, 1.0)), "lamps": (0.0, (1, 1, 1))}
NIGHT = {"sun": (0.34, (0.6, 0.76, 1.0)), "sky": (0.38, (0.5, 0.68, 1.0)), "lamps": (1.0, (1.0, 0.8, 0.52))}
#: How strong the colours are in the light of the sun and the sky, and what they are tinted with
MOODS = {id(DAY): (0.94, (1, 1, 1)), id(NIGHT): (0.72, (0.86, 1.0, 1.25))}


def read(path):
    image = bpy.data.images.load(path)
    image.colorspace_settings.name = "Non-Color"
    w, h = image.size
    flat = np.empty(w * h * 4, dtype=np.float32)
    image.pixels.foreach_get(flat)
    bpy.data.images.remove(image)
    return flat.reshape(h, w, 4)[::-1]


def neutral(c):
    """Khronos PBR Neutral: keeps colours as they are and only bends what is too bright"""
    low = c.min(-1, keepdims=True)
    c = c - np.where(low < 0.08, low - 6.25 * low * low, 0.04)
    peak = c.max(-1, keepdims=True)
    start = 0.8 - 0.04
    d = 1 - start
    new = 1 - d * d / (np.maximum(peak, start) + d - start)
    bent = c * new / np.maximum(peak, 1e-6)
    g = 1 - 1 / (0.15 * (peak - new) + 1)
    return np.where(peak < start, c, bent * (1 - g) + new * g)


def srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055)


def mix(folder, look, pure=False):
    """`pure` keeps the colours of the materials, for the icons"""
    out, alpha = 0, None
    strength, tint = MOODS[id(look)]
    for name, (power, color) in look.items():
        if not power:
            continue
        light = read(os.path.join(folder, f"{name}-0001.exr"))
        part = light[..., :3] * np.array(color, dtype=np.float32) * power
        if name != "lamps" and not pure:
            grey = (part @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))[..., None]
            part = np.maximum((grey + (part - grey) * strength) * np.array(tint, dtype=np.float32), 0)
        out = out + part
        alpha = light[..., 3]
    return neutral(np.maximum(out, 0)), alpha


def picture(folder, look, transparent=False, pure=False):
    colors, alpha = mix(folder, look, pure)
    if not transparent:
        return Image.fromarray((srgb(colors) * 255 + 0.5).astype(np.uint8))
    a = np.clip(alpha, 0, 1)[..., None]
    colors = srgb(colors / np.maximum(a, 1e-4))
    return Image.fromarray((np.concatenate([colors, a], -1) * 255 + 0.5).astype(np.uint8), "RGBA")


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("drawn")
    options.add_argument("pictures")
    options.add_argument("names", nargs="*")
    options.add_argument("--png", action="store_true")
    options.add_argument("--icons", action="store_true", help="with a clear background, and only by day")
    options.add_argument("--clear", action="store_true", help="with a clear sky")
    options = options.parse_intermixed_args()
    os.makedirs(options.pictures, exist_ok=True)
    for name in options.names or sorted(os.listdir(options.drawn)):
        if options.icons:
            image = picture(os.path.join(options.drawn, name), DAY, True, True)
            image.save(os.path.join(options.pictures, name + (".png" if options.png else ".webp")), quality=86, method=6)
            continue
        for look, end in ((DAY, ""), (NIGHT, "-night")):
            image = picture(os.path.join(options.drawn, name), look, options.clear)
            image.save(os.path.join(options.pictures, name + end + (".png" if options.png else ".webp")), quality=80, method=6)
