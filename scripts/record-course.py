# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["kokoro-onnx", "numpy"]
# ///
"""Records the English words and sentences of src/lib/course.ts that have no recording yet.

    uv run scripts/record-course.py

Needs uv, Node.js 23.6+ and ffmpeg. The free voice (Kokoro, 120 MB) is downloaded once.
"""

import json
import re
import subprocess
import urllib.request
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).parent.parent
RECORDINGS = ROOT / "public/course"
VOICE = Path.home() / ".cache/qooduq-voice"
VOICE_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"

LIST_TEXTS = """
const { COURSE_LESSONS } = await import(process.argv[1]);
const texts = COURSE_LESSONS.flatMap((l) => [...l.words, ...l.sentences]).map((t) => t.en);
console.log(JSON.stringify([...new Set(texts)]));
"""

# espeak writes some sounds with two letters, but the voice has learned them as one
SOUNDS = {
    "aɪ": "I", "aʊ": "W", "eɪ": "A", "oʊ": "O", "ɔɪ": "Y", "dʒ": "ʤ", "tʃ": "ʧ",
    "ɜːɹ": "ɜɹ", "ɜː": "ɜɹ", "ɚ": "əɹ", "ɐ": "ə", "ɪə": "iə", "ː": "",
    "Iəm": "I æm",  # a clear "I am", because beginners put it together from two words
}  # fmt: skip
NAMES = {"Ali": "ɑlˈi", "Laylo": "lIlˈO"}


def download(name: str) -> str:
    path = VOICE / name
    if not path.exists():
        print("Downloading", name)
        VOICE.mkdir(parents=True, exist_ok=True)
        unfinished = path.with_suffix(".part")
        urllib.request.urlretrieve(VOICE_URL + name, unfinished)
        unfinished.rename(path)
    return str(path)


def phonemes(voice: Kokoro, text: str) -> str:
    # espeak does not know the Uzbek names, so they are written by hand
    parts = re.split(rf"\b({'|'.join(NAMES)})\b", text)
    for i, part in enumerate(parts):
        if part in NAMES:
            parts[i] = NAMES[part]
        elif re.search("[A-Za-z]", part):
            spoken = voice.tokenizer.phonemize(part, "en-us")
            for old, new in SOUNDS.items():
                spoken = spoken.replace(old, new)
            before, after = re.match(r"\s*", part)[0], re.search(r"\s*$", part)[0]
            parts[i] = before + spoken.strip() + after
    return "".join(parts)


def without_intro(sound: np.ndarray, rate: int) -> np.ndarray:
    """Cuts at the first long pause, and the silence around what follows."""
    step = rate // 100
    loudness = np.array([np.sqrt(np.mean(sound[i : i + step] ** 2)) for i in range(0, len(sound) - step, step)])
    quiet = "".join("1" if level < loudness.max() * 0.02 else "0" for level in loudness)
    pause = re.compile("1{15,}(?=0)").search(quiet, quiet.index("0") + 20)
    if not pause:
        raise ValueError("no pause after the introduction")
    spoken = np.flatnonzero(loudness[pause.end() :] > loudness.max() * 0.008) + pause.end()
    return sound[(spoken[0] - 3) * step : (spoken[-1] + 10) * step]


def main():
    listing = subprocess.run(
        ["node", "--input-type=module", "-e", LIST_TEXTS, str(ROOT / "src/lib/course.ts")],
        capture_output=True, check=True, text=True,
    )  # fmt: skip
    # The same names as audioUrl() in src/lib/exercises.ts
    files = {re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-") + ".mp3": t for t in json.loads(listing.stdout)}
    for path in sorted(RECORDINGS.glob("*.mp3")):
        if path.name not in files:
            print("Not used any more:", path.name)
    missing = {name: text for name, text in files.items() if not (RECORDINGS / name).exists()}
    if not missing:
        print("Every text has its recording")
        return

    voice = Kokoro(download("kokoro-v1.0.int8.onnx"), download("voices-v1.0.bin"))
    for name, text in missing.items():
        is_sentence = text[-1] in ".!?"
        # The voice stumbles over the very first sound, so it says something else first
        intro = "Now listen to the next sentence." if is_sentence else "Now listen to the next word."
        # Stress on an "I" at the start, which would be swallowed otherwise
        words = re.sub(r"^I(?= )", "ˌI", phonemes(voice, text if is_sentence else text + "."))
        spoken = phonemes(voice, intro) + " " + words
        sound, rate = voice.create(spoken, voice="af_heart", speed=0.86, is_phonemes=True)
        samples = (np.clip(without_intro(sound, rate), -1, 1) * 32767).astype("<i2").tobytes()
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
             "-af", "loudnorm=I=-17:TP=-2:LRA=7,afade=t=in:d=0.01", "-ar", "24000", "-b:a", "40k",
             "-map_metadata", "-1", "-id3v2_version", "0", "-write_xing", "0", str(RECORDINGS / name)],
            input=samples, check=True,
        )  # fmt: skip
        print(name, flush=True)


main()
