"""The film's sound: the lo-fi bed from Nyxera0x/anatomy (MIT) plus one synthesised sound for every event the page
played while it was recorded (film.mjs logs them to sfx.json). SPEED must match the speed-up used on the picture.
    python run_sfx.py score_cell.py --timeline ../work/film/sfx.json --out ../work/film/sound.wav"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lofi
from sfx.synth import click, key, pop, whoosh, chime, blip

SPEED = float(os.environ.get("SPEED", "1.6"))
TARGET_LUFS = -15.0
SEED = 7

def score(mix, tl):
    dur = tl["duration"] / SPEED
    tl["duration"] = dur
    left, right, low, drums, vinyl = lofi.music(dur + 2.0)
    mix.put_stereo(0, left, right, 0.15)
    mix.put(0, low, 0.18)
    mix.put(0, drums, 0.11, pan=0.05)
    mix.put(0, vinyl, 0.4)
    last = {}
    for t, k in tl["events"]:
        t = t / SPEED
        if t > dur - 0.2: continue
        if k == "type":
            if t - last.get(k, -1) < 0.05: continue
            mix.put(t, key(), 0.10, pan=0.15)
        elif k == "tick": mix.put(t, click(1900, 0.04), 0.16)
        elif k == "pop": mix.put(t, pop(420, 900, 0.16), 0.5)
        elif k == "whoosh": mix.put(t, whoosh(0.55, 300, 2600, 0.6), 0.28)
        elif k == "ok": mix.put(t, chime([659.25, 987.77], 1.4, 0.5), 0.35)
        elif k == "no": mix.put(t, blip(196, 0.4, 0.15), 0.4)
        last[k] = t
