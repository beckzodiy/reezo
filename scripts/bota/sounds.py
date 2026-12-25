"""Makes the sound of every movement of Bo'ta: its bell, a marimba, a frame drum and small noises. No voice.

    python3 scripts/bota/sounds.py public/bota [movement ...] && node scripts/bota/table.mjs

Everything is calculated here, so nothing has to be licensed. All of it is in C major or A minor, like the
other sounds of the app, and nothing important is lower than 250 Hz, which phones can not play.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

RATE = 44100
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(note):
    """'A4' is 440"""
    sharp = "#" in note
    return 440 * 2 ** ((NAMES[note[0]] + sharp + 12 * int(note[-1]) - 57) / 12)


def seconds(length):
    return np.arange(int(length * RATE)) / RATE


def random(seed):
    return np.random.default_rng(seed)


def band(sound, low, high, soft=0.35):
    """Only what lies between two pitches, with soft edges (in octaves)"""
    spectrum = np.fft.rfft(sound)
    octave = np.log2(np.maximum(np.fft.rfftfreq(len(sound), 1 / RATE), 1))
    edge = lambda x: 1 / (1 + np.exp(-x / soft * 4))
    return np.fft.irfft(spectrum * edge(octave - np.log2(low)) * edge(np.log2(high) - octave), len(sound))


def swept(length, centers, width=0.8, seed=1):
    """Noise whose pitch moves: `centers` are pitches, evenly spread over the time"""
    size, hop = 1024, 256
    t = seconds(length)
    noise = random(seed).standard_normal(len(t) + size)
    out = np.zeros(len(noise))
    window = np.hanning(size)
    octave = np.log2(np.maximum(np.fft.rfftfreq(size, 1 / RATE), 20))
    for start in range(0, len(t), hop):
        center = np.interp(start / len(t), np.linspace(0, 1, len(centers)), np.log2(centers))
        shape = np.exp(-(((octave - center) / width) ** 2))
        out[start : start + size] += np.fft.irfft(np.fft.rfft(noise[start : start + size] * window) * shape, size) * window
    return out[: len(t)] / (np.abs(out).max() + 1e-9)


def fade(sound, start=0.002, end=0.01):
    a, b = int(start * RATE), int(end * RATE)
    sound = sound.copy()
    if a:
        sound[:a] *= np.linspace(0, 1, a)
    if b:
        sound[-b:] *= np.linspace(1, 0, b)
    return sound


def modes(parts, length, attack=0.001):
    """A thing that rings: every part is (pitch, how loud, how long until it is 60 dB softer)"""
    t = seconds(length)
    out = sum(loud * np.sin(2 * np.pi * pitch * t + i * 0.7) * np.exp(-6.9 * t / long) for i, (pitch, loud, long) in enumerate(parts))
    return fade(out, attack, 0.02)


# ─── Instruments ───


def bell(note="E6", long=1.1, hard=0.5):
    """The small brass bell at its neck. Two parts are almost the same, which makes it shimmer"""
    f = hz(note) if isinstance(note, str) else note
    parts = [(f, 1, long), (f * 1.0021, 0.45, long * 0.9), (f * 2.0, 0.34, long * 0.6), (f * 2.74, 0.3 * hard, long * 0.42), (f * 3.76, 0.17 * hard, long * 0.25), (f * 5.1, 0.1 * hard, long * 0.14)]
    out = modes(parts, long)
    click = band(random(3).standard_normal(len(out)), 2500, 6500) * np.exp(-seconds(long)[: len(out)] * 900)
    return out * 0.5 + click * 0.06 * hard


def marimba(note, long=0.55, hard=0.4):
    f = hz(note) if isinstance(note, str) else note
    long *= (523 / f) ** 0.35
    out = modes([(f, 1, long), (f * 3.95, 0.24 * hard + 0.05, long * 0.25), (f * 9.3, 0.1 * hard, long * 0.08)], long + 0.05, 0.0015)
    knock = band(random(5).standard_normal(len(out)), 500, 1800) * np.exp(-np.arange(len(out)) / RATE * 220)
    return out * 0.6 + knock * 0.12 * hard


def chime(note, long=1.2):
    """Like a glockenspiel, for things that glitter"""
    f = hz(note)
    return modes([(f, 1, long), (f * 1.002, 0.3, long), (f * 2.756, 0.16, long * 0.3), (f * 5.4, 0.04, long * 0.12)], long, 0.002) * 0.42


def string(note, long=0.7, bright=0.5):
    """A plucked string, like a dutar"""
    f = hz(note)
    period = int(round(RATE / f - 0.5))
    count = int(long * RATE)
    line = band(random(7).standard_normal(max(2048, period)), 200, 1500 + 3500 * bright)[:period]
    line -= line.mean()
    out = np.zeros(count)
    for start in range(0, count, period):
        part = out[start : start + period]
        part[:] = line[: len(part)]
        line = (0.5 * (line + np.roll(line, 1))) * 0.994
    out = out / np.abs(out).max() * np.exp(-seconds(long)[:count] * 3.2 / long)
    return fade(out, 0.001, 0.03) * 0.5


def drum(low=True, hard=1.0):
    """A doira: the middle of the skin, or its edge. Its rings rattle a little"""
    if low:
        f, long = 118, 0.42
        t = seconds(long)
        bend = f * (1 + 0.35 * np.exp(-t * 32))
        phase = 2 * np.pi * np.cumsum(bend) / RATE
        out = np.sin(phase) * np.exp(-t * 11) + 0.55 * np.sin(phase * 2.14) * np.exp(-t * 17) + 0.4 * np.sin(phase * 3.16) * np.exp(-t * 24)
        out += band(random(11).standard_normal(len(t)), 250, 900) * np.exp(-t * 70) * 0.55
    else:
        long = 0.2
        t = seconds(long)
        out = sum(a * np.sin(2 * np.pi * f * t + a) * np.exp(-t * d) for f, a, d in [(410, 0.7, 38), (655, 0.6, 46), (890, 0.5, 60), (1240, 0.3, 80)])
        out += band(random(12).standard_normal(len(t)), 1200, 4200) * np.exp(-t * 95) * 0.7
    rings = band(random(13).standard_normal(len(t)), 4500, 8500) * np.exp(-t * 26) * 0.09
    return fade((out * 0.6 + rings) * hard, 0.001, 0.03)


def thump(hard=1.0):
    """Lands on soft feet"""
    t = seconds(0.26)
    phase = 2 * np.pi * np.cumsum(120 + 260 * np.exp(-t * 38)) / RATE
    out = np.sin(phase) * np.exp(-t * 20) + 0.4 * np.sin(phase * 2) * np.exp(-t * 32)
    return fade(out * 0.7 + band(random(17).standard_normal(len(t)), 260, 1100) * np.exp(-t * 48) * 0.5, 0.001, 0.03) * hard


def step(number=0):
    t = seconds(0.13)
    phase = 2 * np.pi * np.cumsum((230 + 25 * (number % 2)) + 240 * np.exp(-t * 60)) / RATE
    return fade(np.sin(phase) * np.exp(-t * 42) * 0.5 + band(random(19 + number).standard_normal(len(t)), 500, 2200) * np.exp(-t * 60) * 0.22, 0.001, 0.02)


def slide(start, end, length, long=0.0):
    """A soft whistle from one pitch to another"""
    t = seconds(length + long)
    way = np.clip(t / length, 0, 1)
    way = way * way * (3 - 2 * way)
    pitch = start * (end / start) ** way
    phase = 2 * np.pi * np.cumsum(pitch) / RATE
    out = np.sin(phase) + 0.18 * np.sin(2 * phase) + 0.05 * np.sin(3 * phase)
    return fade(out * np.sin(np.pi * np.clip(t / (length + long), 0, 1)) ** 0.5, 0.01, 0.03) * 0.4


def pop(start=420, end=980, length=0.07):
    t = seconds(length)
    phase = 2 * np.pi * np.cumsum(start * (end / start) ** (t / length)) / RATE
    return fade(np.sin(phase) * np.exp(-t * 26), 0.002, 0.015) * 0.8


def drop(note):
    """A drop of water: its pitch jumps up while it rings"""
    f = hz(note)
    t = seconds(0.16)
    phase = 2 * np.pi * np.cumsum(f * (1 + 0.9 * np.clip((t - 0.012) / 0.05, 0, 1))) / RATE
    return fade(np.sin(phase) * np.exp(-t * 34), 0.002, 0.03) * 0.6


def whoosh(length, *pitches, seed=1):
    t = seconds(length)
    return swept(length, pitches, 0.7, seed) * np.sin(np.pi * t / length) ** 1.6 * 0.5


def clap(number=0):
    t = seconds(0.14)
    noise = band(random(23 + number).standard_normal(len(t)), 700, 3000)
    shape = sum(np.where(t >= at, np.exp(-(t - at) * speed), 0) * loud for at, speed, loud in [(0, 420, 0.7), (0.009, 420, 0.6), (0.019, 55, 1)])
    return fade(noise / np.abs(noise).max() * shape, 0.0005, 0.02) * 0.62


def steam(length=0.42):
    t = seconds(length)
    return swept(length, [3400, 2500, 1900], 0.75, 31) * np.minimum(t / 0.02, 1) * np.exp(-t * 7) * 0.5


def paper(length=0.4):
    t = seconds(length)
    shape = np.exp(-(((t - 0.09) / 0.05) ** 2)) * 0.6 + np.exp(-(((t - 0.27) / 0.075) ** 2))
    grain = 0.6 + 0.4 * np.abs(band(random(41).standard_normal(len(t)), 20, 60, 0.6)) * 8
    return fade(swept(length, [2200, 3600, 2600], 0.8, 37) * shape * np.clip(grain, 0, 1.6), 0.005, 0.04) * 0.5


def clink(note="A6"):
    """A tea bowl"""
    f = hz(note)
    return modes([(f, 1, 0.28), (f * 1.83, 0.5, 0.16), (f * 2.9, 0.3, 0.1)], 0.3, 0.0008) * 0.36


def wood(high=True):
    f = 980 if high else 740
    return modes([(f, 1, 0.09), (f * 2.42, 0.35, 0.045)], 0.12, 0.0008) * 0.55


def breath(length, start, end):
    t = seconds(length)
    return swept(length, [start, end], 0.6, 43) * np.sin(np.pi * t / length) ** 1.5 * 0.4


def scribble(length, seed=0):
    """A pencil that writes a line: quick strokes to and fro"""
    t = seconds(length)
    strokes = np.abs(np.sin(np.pi * t * 9 + 0.9 * np.sin(2 * np.pi * t * 2.3 + seed))) ** 0.7
    return swept(length, [2300, 3100, 2500, 3300], 0.55, 71 + seed) * strokes * np.sin(np.pi * np.clip(t / length, 0, 1)) ** 0.4 * 0.4


def crackle(length, seed=0):
    """A small fire"""
    t = seconds(length)
    dice = random(83 + seed)
    out = swept(length, [600, 900, 650, 1000, 700], 0.9, 79 + seed) * 0.16
    for at in dice.uniform(0, length - 0.05, int(length * 13)):
        start = int(at * RATE)
        size = int(dice.uniform(0.004, 0.014) * RATE)
        out[start : start + size] += band(dice.standard_normal(1024), 900, 5000)[:size] * np.exp(-np.arange(size) / size * 5) * dice.uniform(0.1, 0.42)
    return fade(out * np.sin(np.pi * np.clip(t / length, 0, 1)) ** 0.25, 0.02, 0.05)


def iron(note="A4", long=0.6):
    """The plates of a barbell"""
    f = hz(note)
    return modes([(f, 0.6, long), (f * 1.47, 1, long * 0.8), (f * 2.09, 0.7, long * 0.5), (f * 2.56, 0.6, long * 0.4), (f * 3.9, 0.3, long * 0.2)], long, 0.0008) * 0.3


# ─── Putting things together ───


class Track:
    def __init__(self, length, tail=1.0):
        self.length = length
        self.sound = np.zeros(int((length + tail) * RATE))

    def add(self, at, sound, loud=1.0):
        start = int(at * RATE)
        part = self.sound[start : start + len(sound)]
        part += sound[: len(part)] * loud
        return self

    def tune(self, instrument, notes, loud=1.0, **more):
        for at, note in notes:
            self.add(at, instrument(note, **more), loud)
        return self

    def jingle(self, at, loud=0.3, count=3, seed=0):
        """The bell swings: a few quick strikes, each softer"""
        dice = random(seed + 50)
        for i in range(count):
            self.add(at, bell(["E6", "G6", "E6", "D6"][(i + seed) % 4], long=0.75, hard=0.35 + 0.3 * dice.random()), loud * 0.72**i)
            at += 0.062 + 0.03 * dice.random() + 0.012 * i
        return self


def hello(k):
    k.jingle(0.2, 0.26, 3)
    k.tune(marimba, [(0.38, "G4"), (0.52, "C5"), (0.68, "E5")], 0.9)
    k.tune(marimba, [(1.0, "G5")], 0.7).jingle(1.35, 0.13, 2, 1)


def happy(k):
    for i, note in enumerate(["C5", "E5", "G5", "C6"]):
        k.add(i * 0.4, clap(i), 0.62).add(i * 0.4, marimba(note), 0.62)
        k.add(i * 0.4 + 0.2, marimba(["G4", "C5", "E5", "G5"][i], long=0.35), 0.3)
    k.jingle(0.0, 0.1, 2).jingle(0.8, 0.1, 2, 1)


def cheer(k):
    for n, notes in enumerate([["C5", "E5", "G5", "C6"], ["E5", "G5", "C6", "E6"]]):
        at = n * 0.8
        k.add(at + 0.13, slide(330, 760, 0.17), 0.3)
        k.tune(marimba, [(at + 0.17 + i * 0.07, note) for i, note in enumerate(notes)], 0.75)
        k.add(at + 0.66, thump(), 0.55).jingle(at + 0.68, 0.2, 3, n)


def star(k):
    k.add(0.18, slide(300, 640, 0.14), 0.26)
    k.add(0.2, whoosh(0.66, 500, 1500, 700, 1700, 800), 0.62)
    k.add(0.88, thump(), 0.62).jingle(0.9, 0.2, 3)
    k.tune(chime, [(0.94 + i * 0.075, note) for i, note in enumerate(["C6", "E6", "G6", "C7", "E7"])], 0.5)
    k.tune(chime, [(1.55, "G6"), (1.7, "C7")], 0.22)


def dance(k):
    for beat in range(2):
        for at, low, hard in [(0, 1, 1), (0.25, 0, 0.75), (0.375, 0, 0.55), (0.5, 1, 0.85), (0.75, 0, 0.8), (0.875, 0, 0.4)]:
            k.add(beat + at, drum(low, hard), 0.72 if low else 0.5)
    tune = [(0, "A4"), (0.25, "C5"), (0.5, "D5"), (0.625, "E5"), (0.75, "D5"), (1, "C5"), (1.25, "D5"), (1.5, "C5"), (1.625, "B4"), (1.75, "A4")]
    k.tune(string, tune, 0.85, long=0.6)
    k.jingle(0.02, 0.09, 2).jingle(1.02, 0.09, 2, 1)


def sad(k):
    k.tune(marimba, [(0.35, "A4"), (0.8, "G4")], 0.7, long=0.9, hard=0.15)
    k.tune(marimba, [(1.25, "E4")], 0.8, long=1.5, hard=0.15).add(1.25, string("E4", 1.2, 0.1), 0.25)
    k.add(0.95, breath(0.85, 1100, 480), 0.32)
    k.add(2.12, wood(False), 0.45)
    for at, loud in [(2.27, 0.2), (2.37, 0.13), (2.45, 0.08)]:
        k.add(at, wood(True), loud)


def cry(k):
    dice = random(4)
    notes = ["E5", "A5", "C6", "D5", "G5", "E6", "A5", "D6", "C6", "E5", "G5", "A5"]
    for i, note in enumerate(notes):
        k.add(i * 1.6 / len(notes) + 0.05 * dice.random(), drop(note), 0.2 + 0.14 * dice.random())
    k.tune(marimba, [(0, "C5"), (0.4, "B4"), (0.8, "A4"), (1.2, "E4")], 0.6, long=0.8, hard=0.15)


def sleep(k):
    k.add(0.1, breath(1.25, 420, 760), 0.36).add(1.55, breath(1.3, 700, 360), 0.42)
    k.tune(chime, [(0.0, "G5"), (0.75, "E5"), (1.5, "C5"), (2.25, "D5")], 0.36, long=1.1)


def love(k):
    for at in (0, 1):
        k.add(at + 0.05, thump(0.9), 0.6).add(at + 0.3, thump(0.6), 0.5)
    k.tune(string, [(i * 0.125, n) for i, n in enumerate("C4 G4 C5 E5 G5 E5 C5 G4 A4 E5 A5 C6 E5 C5 A4 E5".split())], 0.42, long=0.9, bright=0.25)
    k.tune(chime, [(0.5, "G6"), (1.5, "C7")], 0.2)


def laugh(k):
    notes = "C6 A5 C6 A5 B5 G5 B5 G5 A5 F5 A5 F5 G5 E5 G5 E5".split()
    for i, note in enumerate(notes):
        k.add(i * 0.1, marimba(note, long=0.22, hard=0.6), 0.62 if i % 2 == 0 else 0.42)
    k.jingle(0.05, 0.1, 3).jingle(0.85, 0.1, 3, 1)


def angry(k):
    for at in (0, 0.8):
        k.add(at + 0.53, thump(1.1), 0.95).add(at + 0.53, marimba("C4", 0.5, 0.8), 0.6).add(at + 0.53, marimba("C#4", 0.5, 0.8), 0.5)
        k.add(at + 0.56, steam(), 0.62).jingle(at + 0.56, 0.16, 3)
        k.add(at + 0.13, drum(False, 0.6), 0.3).add(at + 0.26, drum(False, 0.7), 0.3)


def ok(k):
    k.add(0.2, whoosh(0.24, 700, 1500), 0.42).add(0.42, pop(), 0.7)
    k.tune(marimba, [(0.44, "G5")], 0.6).tune(chime, [(0.62, "C6"), (0.7, "G6")], 0.6).jingle(1.75, 0.1, 2)


def think(k):
    for i, at in enumerate([0, 0.375, 0.75, 1.125]):
        k.add(at, wood(i % 2 == 0), 0.45)
    k.tune(string, [(0.0, "A4"), (0.375, "E4"), (0.75, "G4"), (1.125, "E4")], 0.5, long=0.4, bright=0.2)
    k.add(1.58, slide(420, 1040, 0.2), 0.28)
    k.tune(chime, [(1.8, "C6"), (1.8, "E6"), (1.88, "G6"), (1.98, "C7")], 0.46).add(1.8, pop(500, 900), 0.3)


def shock(k):
    k.add(0.08, slide(520, 300, 0.09), 0.3).add(0.16, slide(420, 1500, 0.2, 0.05), 0.5)
    k.tune(marimba, [(0.32, "G#4"), (0.32, "D5"), (0.32, "F5")], 0.42, long=0.4, hard=0.8)
    for i in range(9):
        k.add(0.42 + i * 0.09, marimba("F5" if i % 2 else "D5", 0.2, 0.3), 0.34 - i * 0.027)
    k.add(0.86, thump(0.7), 0.5).jingle(0.88, 0.16, 3)


def please(k):
    k.tune(chime, [(0.1, "C5"), (0.34, "F5")], 0.62).tune(chime, [(1.3, "D5"), (1.54, "G5")], 0.62)
    k.tune(string, [(0.1, "F4"), (1.3, "G4")], 0.34, long=1.0, bright=0.15)
    k.tune(chime, [(0.66, "C7"), (1.9, "D7")], 0.13)


def tea(k):
    k.add(0.42, clink(), 0.4)
    k.tune(string, [(0.66, "C4"), (0.78, "G4"), (0.9, "C5"), (1.02, "E5")], 0.7, long=1.4, bright=0.3)
    k.tune(marimba, [(1.02, "E5")], 0.4).tune(chime, [(1.3, "G5"), (1.62, "C6")], 0.3).jingle(1.28, 0.1, 2)
    k.add(2.74, clink("G6"), 0.24)


def read(k):
    k.tune(marimba, [(0.0, "E4"), (0.5, "G4"), (1.0, "A4")], 0.32, hard=0.15)
    k.tune(marimba, [(1.24, "E5"), (1.4, "A5")], 0.62).tune(chime, [(1.42, "E6")], 0.2)
    k.add(2.3, paper(), 0.8)


def walk(k):
    for i in range(4):
        k.add(i * 0.5, step(i), 0.7)
        k.add(i * 0.5 + 0.07, bell(["E6", "D6"][i % 2], 0.8, 0.35), 0.24).add(i * 0.5 + 0.3, bell(["G6", "E6"][i % 2], 0.5, 0.25), 0.08)


def write(k):
    for line in range(5):
        k.add(0.1 + line * 0.44, scribble(0.36, line), 0.9)
    k.tune(marimba, [(0.1 + i * 0.44, note) for i, note in enumerate(["C5", "D5", "E5", "G5", "A5"])], 0.34, hard=0.2)
    k.add(2.36, paper(), 0.7).tune(chime, [(2.5, "C6"), (2.62, "E6")], 0.32)


def listen(k):
    """A little song: this is what it hears"""
    for beat in range(4):
        k.add(beat * 0.5, drum(True, 0.8), 0.5).add(beat * 0.5 + 0.25, drum(False, 0.6), 0.34)
        k.add(beat * 0.5 + 0.375, wood(True), 0.12)
    k.tune(string, [(0, "A4"), (0.5, "F4"), (1, "C4"), (1.5, "G4")], 0.55, long=0.8, bright=0.25)
    k.tune(marimba, [(0.0, "E5"), (0.25, "A5"), (0.375, "C6"), (0.75, "A5"), (1.0, "G5"), (1.25, "E5"), (1.375, "G5"), (1.625, "B5"), (1.75, "D6")], 0.5)


def speak(k):
    """The rhythm of what it says, on strings: two short words and a long one"""
    k.add(0.0, pop(300, 520), 0.4)
    k.tune(string, [(0.12, "E4"), (0.22, "G4")], 0.7, long=0.35).tune(string, [(0.52, "G4"), (0.62, "A4")], 0.7, long=0.35)
    k.tune(string, [(0.97, "C5"), (1.09, "D5"), (1.21, "E5"), (1.33, "D5"), (1.45, "E5"), (1.57, "G5")], 0.75, long=0.5)
    k.tune(marimba, [(0.12, "E5"), (0.52, "G5"), (0.97, "C6")], 0.3).tune(chime, [(1.57, "G6")], 0.24).jingle(1.8, 0.1, 2)


def water(k):
    dice = random(9)
    for i in range(26):
        k.add(0.42 + i * 0.055 + 0.03 * dice.random(), drop(["G5", "A5", "C6", "D6", "E6"][dice.integers(5)]), 0.1 + 0.12 * dice.random())
    k.add(0.4, whoosh(1.55, 1500, 2300, 1800, 2400, seed=5), 0.22)
    k.add(0.95, slide(380, 820, 0.6), 0.16)
    k.tune(marimba, [(0.9, "C5"), (1.08, "E5"), (1.26, "G5"), (1.44, "C6")], 0.6)
    k.tune(chime, [(1.62, "E6"), (1.75, "G6"), (1.88, "C7")], 0.4).jingle(2.0, 0.09, 2)


def trophy(k):
    for n, notes in enumerate([["G4", "C5", "E5", "G5"], ["C5", "E5", "G5", "C6"]]):
        at = n * 0.8
        k.tune(marimba, [(at + [0.0, 0.1, 0.2, 0.32][i], note) for i, note in enumerate(notes)], 0.75, hard=0.6)
        k.tune(string, [(at + 0.32, notes[0]), (at + 0.32, notes[2])], 0.4, long=0.6)
        k.tune(chime, [(at + 0.34 + i * 0.07, note) for i, note in enumerate(["C6", "E6", "G6"])], 0.26 + 0.08 * n)
        k.add(at + 0.64, thump(0.9), 0.45)


def grad(k):
    k.add(0.12, slide(300, 700, 0.18), 0.26).add(0.3, whoosh(0.6, 600, 1900, 900), 0.55)
    k.tune(chime, [(0.55, "C6"), (0.7, "D6"), (0.85, "E6"), (1.0, "G6")], 0.24)
    k.add(1.36, wood(False), 0.6).add(1.36, thump(0.8), 0.5).jingle(1.38, 0.18, 3)
    k.tune(marimba, [(1.52, "C5"), (1.62, "E5"), (1.72, "G5"), (1.86, "C6")], 0.75).tune(string, [(1.86, "C4"), (1.86, "G4")], 0.4, long=0.8)
    k.tune(chime, [(1.88, "E6"), (1.96, "C7")], 0.3)


def gift(k):
    for i in range(7):
        k.add(0.15 + i * 0.085, wood(i % 2 == 0), 0.2 + 0.03 * i).add(0.15 + i * 0.085, clap(i), 0.08)
    k.add(0.84, slide(360, 900, 0.14), 0.3).add(0.97, pop(380, 1100, 0.09), 0.8).add(0.97, thump(0.7), 0.3)
    k.tune(chime, [(1.02 + i * 0.075, note) for i, note in enumerate("C6 E6 G6 C7 G6 E7 C7".split())], 0.42)
    k.tune(marimba, [(1.05, "C5"), (1.2, "E5"), (1.35, "G5"), (1.55, "C6")], 0.6).jingle(1.7, 0.12, 3)
    k.add(2.58, wood(False), 0.4).add(2.6, thump(0.6), 0.3)


def streak(k):
    k.add(0.0, whoosh(0.45, 500, 1300, 800, seed=8), 0.4).add(0.05, crackle(1.9), 0.8)
    k.tune(string, [(0.0, "A4"), (0.125, "C5"), (0.25, "E5"), (0.375, "A5"), (1.0, "C5"), (1.125, "E5"), (1.25, "G5"), (1.375, "C6")], 0.6, long=0.7)
    k.tune(marimba, [(0.375, "A5"), (1.375, "C6")], 0.45).tune(chime, [(1.45, "G6"), (1.55, "C7")], 0.24)


def strong(k):
    k.add(0.02, iron("G4", 0.3), 0.2).add(0.3, slide(300, 720, 0.44), 0.3)
    k.add(0.72, iron("A4"), 0.6).add(0.72, drum(True, 0.9), 0.4)
    k.tune(marimba, [(0.98, "C5"), (1.1, "E5"), (1.22, "G5"), (1.4, "C6")], 0.7).tune(chime, [(1.44, "G6")], 0.24)
    k.add(1.72, slide(640, 330, 0.3), 0.18).add(2.03, iron("E4", 0.4), 0.42).add(2.03, thump(0.9), 0.5)


MOVES = {
    "hello": (hello, 2.4), "happy": (happy, 1.6), "cheer": (cheer, 1.6), "star": (star, 2.4), "love": (love, 2), "laugh": (laugh, 1.6),
    "ok": (ok, 2), "dance": (dance, 2), "tea": (tea, 3), "read": (read, 3), "think": (think, 3), "please": (please, 2.4), "shock": (shock, 1.8),
    "angry": (angry, 1.6), "sad": (sad, 3), "cry": (cry, 1.6), "sleep": (sleep, 3), "walk": (walk, 2),
    "write": (write, 3), "listen": (listen, 2), "speak": (speak, 2.4), "water": (water, 3), "trophy": (trophy, 1.6), "grad": (grad, 2.4),
    "gift": (gift, 3), "streak": (streak, 2), "strong": (strong, 2.4),
}
# Compared with the others, in decibels
SOFTER = {"sleep": -5, "sad": -2, "walk": -3, "read": -2, "please": -2, "tea": -1, "write": -2}


def heard(sound):
    """How loud the loudest 0.3 seconds are to an ear, which hears low and very high pitches badly"""
    ear = band(sound, 320, 9000, 1.2)
    size = int(0.3 * RATE)
    total = np.concatenate([[0], np.cumsum(ear**2)])
    power = (total[size:] - total[:-size]) / size
    return 10 * np.log10(power.max() + 1e-12)


def room(sound, much=0.1):
    """A small room around it, so that it does not sound like a calculator"""
    t = seconds(0.32)
    echo = band(random(61).standard_normal(len(t)), 400, 4500) * np.exp(-t * 17)
    echo[: int(0.008 * RATE)] = 0
    size = len(sound) + len(echo)
    wet = np.fft.irfft(np.fft.rfft(sound, size) * np.fft.rfft(echo / np.sqrt((echo**2).sum()), size), size)[: len(sound)]
    return sound + wet * much * 2.2


def finish(name):
    make, length = MOVES[name]
    track = Track(length)
    make(track)
    # With silence around it, because the filter would carry the first notes over to the end
    quiet = np.zeros(RATE // 4)
    sound = band(np.concatenate([quiet, room(track.sound), quiet]), 90, 11000, 0.3)[RATE // 4 : -RATE // 4]
    sound *= 10 ** ((-19.5 + SOFTER.get(name, 0) - heard(sound)) / 20)
    sound = np.tanh(sound * 1.15) / 1.15 if np.abs(sound).max() > 0.75 else sound
    # Stops when nothing can be heard any more
    loud = np.flatnonzero(np.abs(sound) > 0.0012)
    end = min(len(sound), (loud[-1] if len(loud) else 0) + int(0.05 * RATE))
    return fade(sound[:end], 0, 0.05)


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    folder.mkdir(parents=True, exist_ok=True)
    for name in sys.argv[2:] or MOVES:
        sound = finish(name)
        samples = (np.clip(sound, -1, 1) * 32767).astype("<i2").tobytes()
        command = ["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
        subprocess.run([*command, "-c:a", "libmp3lame", "-b:a", "64k", folder / f"{name}.mp3"], input=samples, check=True)
        print(f"{name:8} {len(sound) / RATE:4.2f} s  peak {np.abs(sound).max():.2f}  {heard(sound):6.1f} dB")
