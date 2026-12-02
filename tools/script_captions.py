#!/usr/bin/env python3
"""Offline captions from a known script + tts.py segment timings (no AI model needed).

Distributes each line's duration over its words, weighted by word length (≈ syllables).
Good enough for TTS voiceovers we generated ourselves; use transcribe.py for real speech.

  python tools/script_captions.py public/voiceover/ep01.segments.json public/captions/ep01.json
"""
import json, sys, re

def main(seg_path, out):
    data = json.load(open(seg_path, encoding="utf-8")); caps = []
    for s in data["segments"]:
        words = s["text"].split(); dur = s["endMs"] - s["startMs"]
        weights = [max(2, len(re.sub(r"\W", "", w))) + 1.5 for w in words]; tot = sum(weights); t = s["startMs"]
        for w, k in zip(words, weights):
            d = dur * k / tot
            caps.append({"text": (" " if caps else "") + w, "startMs": round(t), "endMs": round(t + d), "timestampMs": round(t + d / 2), "confidence": 1})
            t += d
    json.dump(caps, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(caps)} words → {out}")

if __name__ == "__main__":
    main(*sys.argv[1:3])
