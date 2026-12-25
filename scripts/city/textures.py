"""The patterns on walls, domes and cloth. All of them are drawn here, none is taken from anywhere."""

import math
import os

import bpy
import numpy as np
from PIL import Image, ImageDraw

SIZE = 512
UP = 3  # drawn larger first, for smooth edges

COBALT, TURQUOISE, SKY, CREAM = "#1c4f9c", "#17a3b3", "#7fd0dc", "#f6ecd6"
GOLD, BRICK, RED, GREEN = "#e8a93a", "#d9a873", "#c23b3b", "#3f8f5a"


def _canvas(color):
    image = Image.new("RGB", (SIZE * UP, SIZE * UP), color)
    return image, ImageDraw.Draw(image)


def _star(cx, cy, outer, inner, points=8, turn=0.0):
    return [
        (
            cx + math.cos(turn + i * math.pi / points) * (outer if i % 2 == 0 else inner),
            cy + math.sin(turn + i * math.pi / points) * (outer if i % 2 == 0 else inner),
        )
        for i in range(points * 2)
    ]


def _tiled(draw_one, count):
    """Calls draw_one(x, y, step) for a grid that also covers the edges, so that the picture can be repeated"""
    step = SIZE * UP / count
    for i in range(-1, count + 1):
        for j in range(-1, count + 1):
            draw_one((i + 0.5) * step, (j + 0.5) * step, step)


def girih(base=COBALT, star=TURQUOISE, heart=CREAM, line=CREAM):
    """Eight-pointed stars with crosses between them"""
    image, d = _canvas(base)

    def one(x, y, s):
        d.polygon(_star(x, y, s * 0.5, s * 0.36), fill=star, outline=line, width=int(s * 0.035))
        d.polygon(_star(x, y, s * 0.24, s * 0.16), fill=heart)
        d.polygon(_star(x, y, s * 0.12, s * 0.08, turn=math.pi / 8), fill=base)

    _tiled(one, 4)
    return image


def lattice(base=TURQUOISE, line=CREAM, dot=COBALT):
    """Slanting squares"""
    image, d = _canvas(base)

    def one(x, y, s):
        r = s * 0.5
        d.polygon([(x, y - r), (x + r, y), (x, y + r), (x - r, y)], outline=line, width=int(s * 0.07))
        d.polygon([(x, y - r * 0.42), (x + r * 0.42, y), (x, y + r * 0.42), (x - r * 0.42, y)], fill=dot)

    _tiled(one, 4)
    return image


def bricks(base=BRICK, tile=TURQUOISE, dark=COBALT):
    """Glazed bricks between plain ones, in steps. It is a pattern and no writing"""
    image, d = _canvas(base)
    n = 16
    s = SIZE * UP / n
    for i in range(n):
        for j in range(n):
            k = (i + (j if j < n / 2 else n - j)) % 8
            m = (i - (j if j < n / 2 else n - j)) % 8
            color = tile if k == 0 or m == 0 else dark if k == 4 and m == 4 else None
            if color:
                d.rectangle([i * s, j * s, (i + 1) * s, (j + 1) * s], fill=color)
    return image


def vines(base=COBALT, line=SKY, flower=CREAM, heart=GOLD):
    """Winding stems with flowers"""
    image, d = _canvas(base)

    def one(x, y, s):
        d.arc([x - s * 0.5, y - s * 0.25, x, y + s * 0.25], 0, 180, fill=line, width=int(s * 0.05))
        d.arc([x, y - s * 0.25, x + s * 0.5, y + s * 0.25], 180, 360, fill=line, width=int(s * 0.05))
        for a in range(6):
            t = a * math.pi / 3
            px, py = x + math.cos(t) * s * 0.13, y + math.sin(t) * s * 0.13
            d.ellipse([px - s * 0.075, py - s * 0.075, px + s * 0.075, py + s * 0.075], fill=flower)
        d.ellipse([x - s * 0.07, y - s * 0.07, x + s * 0.07, y + s * 0.07], fill=heart)

    _tiled(one, 4)
    return image


def ikat(base="#c8372f", a="#f3c14b", b="#1f6f8b", c="#f8efe0"):
    """Atlas, the silk with soft zigzags"""
    n = SIZE * UP
    y, x = np.mgrid[0:n, 0:n] / n
    wave = np.abs(((x * 4) % 1) - 0.5) * 2 + 0.06 * np.sin(y * 2 * np.pi * 16) + y * 4
    band = (wave % 1.0)[..., None]
    out = np.where(band < 0.34, _rgb(base), np.where(band < 0.5, _rgb(a), np.where(band < 0.8, _rgb(b), _rgb(c))))
    return Image.fromarray(out.astype(np.uint8))


def stripes(a="#e8573f", b="#fbf1dc", count=8):
    image, d = _canvas(b)
    s = SIZE * UP / count
    for i in range(0, count, 2):
        d.rectangle([i * s, 0, (i + 1) * s, SIZE * UP], fill=a)
    return image


def suzani(base="#f7ead0", ring="#b8323a", heart="#e59b2f", leaf="#2f7a57"):
    """Embroidery with large round flowers"""
    image, d = _canvas(base)

    def one(x, y, s):
        for r, color in ((0.42, ring), (0.32, base), (0.26, ring), (0.13, heart)):
            d.ellipse([x - s * r, y - s * r, x + s * r, y + s * r], fill=color)
        for a in range(8):
            t = a * math.pi / 4 + math.pi / 8
            px, py = x + math.cos(t) * s * 0.52, y + math.sin(t) * s * 0.52
            d.ellipse([px - s * 0.05, py - s * 0.05, px + s * 0.05, py + s * 0.05], fill=leaf)

    _tiled(one, 2)
    return image


def mud():
    """Clay walls with straw in them"""
    rng = np.random.default_rng(5)
    noise = np.array(Image.fromarray((rng.random((64, 64)) * 255).astype(np.uint8)).resize((SIZE * UP, SIZE * UP), Image.BICUBIC)) / 255
    out = _rgb("#d8b384") * (0.94 + 0.1 * noise[..., None])
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def paving(a="#ecdcbc", b="#e0cba4", joint="#cdb68c"):
    """Stones of the road"""
    image, d = _canvas(joint)
    n = 8
    s = SIZE * UP / n
    rng = np.random.default_rng(3)
    for j in range(n):
        for i in range(-1, n):
            x = (i + (j % 2) * 0.5) * s
            mix = rng.random()
            color = tuple(int(p + (q - p) * mix) for p, q in zip(_rgb(a), _rgb(b)))
            for shift in (0, SIZE * UP):
                d.rounded_rectangle([x + s * 0.04 + shift, j * s + s * 0.04, x + s * 0.96 + shift, (j + 1) * s - s * 0.04], s * 0.12, fill=color)
    return image


def windows(wall="#dfe7ea", glass="#5fa7c9"):
    image, d = _canvas(wall)
    _tiled(lambda x, y, s: d.rounded_rectangle([x - s * 0.36, y - s * 0.3, x + s * 0.36, y + s * 0.3], s * 0.06, fill=glass), 6)
    return image


def _rgb(color):
    return np.array([int(color[i : i + 2], 16) for i in (1, 3, 5)], dtype=float)


ALL = {
    "girih": girih,
    "girih_light": lambda: girih(TURQUOISE, CREAM, COBALT, COBALT),
    "girih_brick": lambda: girih("#d7a56f", TURQUOISE, COBALT, "#efcf9f"),
    "lattice": lattice,
    "lattice_brick": lambda: lattice("#dcae78", TURQUOISE, COBALT),
    "bricks": bricks,
    "bricks_pale": lambda: bricks("#e2bd8c", "#c99a63", "#b98650"),
    "vines": vines,
    "vines_green": lambda: vines("#2f7a57", "#8fd19e", "#fbf1dc", "#e8a93a"),
    "ikat": ikat,
    "ikat_blue": lambda: ikat("#1f6fa8", "#f6ecd6", "#17a3b3", "#e8a93a"),
    "atlas": lambda: ikat("#f3c32f", "#d8352f", "#1f8f6a", "#fff6dd"),
    "atlas_green": lambda: ikat("#1f8f6a", "#f3c32f", "#d8352f", "#fff6dd"),
    "atlas_red": lambda: ikat("#d8352f", "#fff6dd", "#1f58a8", "#f3c32f"),
    "stripes": stripes,
    "stripes_blue": lambda: stripes("#1f8fa8"),
    "stripes_gold": lambda: stripes("#e59b2f"),
    "suzani": suzani,
    "mud": mud,
    "paving": paving,
    "windows": windows,
    "windows_warm": lambda: windows("#ead9bd", "#4f97b8"),
}


def get(name, folder):
    """The picture as Blender knows it"""
    known = bpy.data.images.get(name)
    if known:
        return known
    path = os.path.join(folder, name + ".png")
    if not os.path.exists(path):
        os.makedirs(folder, exist_ok=True)
        ALL[name]().resize((SIZE, SIZE), Image.LANCZOS).save(path)
    image = bpy.data.images.load(path)
    image.name = name
    return image
