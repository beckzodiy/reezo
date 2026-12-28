# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["kokoro-onnx", "numpy", "cryptography"]
# ///
"""Records the Listening and Speaking practice of the IELTS app (/ielts) with the voices of the mock exam.

    uv run scripts/ielts.py

The texts are in src/lib/ielts/listening.json and speaking.json. The recordings go to public/ielts, and the script
writes back how long they are and where in them the examiner asks which question. What is spoken already is kept in
~/.cache/qooduq-voice, so a change costs only what has changed. Needs uv and ffmpeg.
"""

import json

import numpy as np

from mock import MODEL, RATE, ROOT, Studio, record_part, seconds_of, silence, to_mp3

TEXTS = ROOT / "src/lib/ielts"
SOUNDS = ROOT / "public/ielts"


def load(name: str) -> list[dict]:
    return json.loads((TEXTS / name).read_text())


def save(name: str, content: list[dict]):
    (TEXTS / name).write_text(json.dumps(content, ensure_ascii=False, indent=1) + "\n")


def record_talk(studio: Studio, talk: dict) -> bytes:
    """All that the examiner says, in one file. Every question gets the seconds from which to which it is heard."""
    sounds, at = [], 0.0

    def add(text: str) -> tuple[float, float]:
        nonlocal at
        sound = studio.turn("examiner", text)
        start = at
        sounds.extend([sound, silence(0.6)])
        at += len(sound) / RATE + 0.6
        return round(start, 2), round(at - 0.4, 2)

    for part in talk["parts"]:
        for question in part["questions"]:
            question["from"], question["to"] = add(question.get("said", question["text"]))
    talk["endFrom"], talk["endTo"] = add(talk["end"])
    return to_mp3(np.concatenate(sounds))


def main():
    SOUNDS.mkdir(exist_ok=True)
    studio = Studio(MODEL)
    parts = load("listening.json")
    for part in parts:
        script = [tuple(line) if isinstance(line, list) else line for line in part["script"]]
        mp3 = record_part(studio, {**part, "script": script}, SOUNDS)
        (SOUNDS / f"{part['id']}.mp3").write_bytes(mp3)
        part["seconds"] = round(seconds_of(mp3), 2)
        print(f"{part['title']}: {part['seconds'] / 60:.1f} min", flush=True)
    save("listening.json", parts)
    talks = load("speaking.json")
    for talk in talks:
        (SOUNDS / f"{talk['id']}.mp3").write_bytes(record_talk(studio, talk))
    save("speaking.json", talks)


if __name__ == "__main__":
    main()
