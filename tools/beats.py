#!/usr/bin/env python3
"""Beat detection for music → frame numbers (free, local, librosa).
Usage: python tools/beats.py <audio> [--fps 30] [--json out.json]
Prints tempo, beat frames and downbeats (every 4th beat) for use in beatWords.at / cut points."""
import argparse, json
import librosa

ap = argparse.ArgumentParser(); ap.add_argument("audio"); ap.add_argument("--fps", type=int, default=30); ap.add_argument("--json")
a = ap.parse_args()
y, sr = librosa.load(a.audio, sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
onset_env = librosa.onset.onset_strength(y=y, sr=sr)
frames = [round(t * a.fps) for t in beats]
res = {"tempo": float(tempo if not hasattr(tempo, "__len__") else tempo[0]), "beatFrames": frames, "downbeatFrames": frames[::4]}
print(f"tempo≈{res['tempo']:.1f} BPM, {len(frames)} beats\nbeats: {frames}\ndownbeats: {res['downbeatFrames']}")
if a.json:
    json.dump(res, open(a.json, "w"), indent=1)
