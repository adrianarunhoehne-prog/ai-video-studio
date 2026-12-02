#!/usr/bin/env python3
"""Voiceover generator.

Engines (all free, no API key):
  piper  – natural neural voice, runs offline once the voice model is downloaded
           (needs huggingface.co → works in GitHub Actions; blocked in the Claude cloud sandbox)
  espeak – robotic but always available offline (pipeline tests / scratch VO)

Input: a script file with one sentence/line per line. Blank lines = 0.35 s pause.
Output: <out>.wav (48 kHz mono) + <out>.segments.json (start/end per line, used for captions).

Usage: python tools/tts.py script.txt public/voiceover/ep01 [--engine piper|espeak] [--voice de_DE-thorsten-high]
Paid engines (ElevenLabs, OpenAI) are intentionally NOT wired up – ask the user before adding a key.
"""
import argparse, json, os, subprocess, sys, tempfile, wave, urllib.request, pathlib

PIPER_BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main"
SR = 48000

def piper_voice_path(voice: str) -> str:
    lang, name, quality = voice.split("-", 2)[0], voice.split("-")[1], voice.split("-")[2]
    fam = lang.split("_")[0]
    d = pathlib.Path(os.environ.get("PIPER_VOICES", ".cache/piper")); d.mkdir(parents=True, exist_ok=True)
    onnx = d / f"{voice}.onnx"
    for ext in (".onnx", ".onnx.json"):
        f = d / f"{voice}{ext}"
        if not f.exists():
            url = f"{PIPER_BASE}/{fam}/{lang}/{name}/{quality}/{voice}{ext}"
            print("downloading", url, file=sys.stderr)
            urllib.request.urlretrieve(url, f)
    return str(onnx)

def synth_line(text: str, out_wav: str, engine: str, voice: str, speed: float):
    if engine == "espeak":
        v = voice if not voice.startswith("de_DE") else "de"
        subprocess.run(["espeak-ng", "-v", v, "-s", str(int(165 * speed)), "-w", out_wav, text], check=True)
    else:
        model = piper_voice_path(voice)
        subprocess.run([sys.executable, "-m", "piper", "-m", model, "-f", out_wav, "--length-scale", str(1 / speed)], input=text.encode(), check=True)

def to48k(src: str, dst: str):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", str(SR), "-af", "highpass=f=70", dst], check=True)

def dur(path: str) -> float:
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script"); ap.add_argument("out")
    ap.add_argument("--engine", default=os.environ.get("TTS_ENGINE", "piper"), choices=["piper", "espeak"])
    ap.add_argument("--voice", default="de_DE-thorsten-high")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--gap", type=float, default=0.12, help="pause between lines (s)")
    a = ap.parse_args()
    lines = open(a.script, encoding="utf-8").read().splitlines()
    tmp = tempfile.mkdtemp(); parts = []; segs = []; t = 0.0
    for i, line in enumerate(lines):
        line = line.strip()
        if line.startswith("#"):
            continue
        p48 = os.path.join(tmp, f"{i:03d}.wav")
        if not line:
            subprocess.run(["sox", "-n", "-r", str(SR), "-c", "1", p48, "trim", "0", "0.35"], check=True)
        else:
            raw = os.path.join(tmp, f"{i:03d}.raw.wav")
            synth_line(line, raw, a.engine, a.voice, a.speed); to48k(raw, p48)
            d = dur(p48); segs.append({"text": line, "startMs": round(t * 1000), "endMs": round((t + d) * 1000)})
        parts.append(p48); t += dur(p48)
        gap = os.path.join(tmp, f"{i:03d}.gap.wav")
        subprocess.run(["sox", "-n", "-r", str(SR), "-c", "1", gap, "trim", "0", str(a.gap)], check=True)
        parts.append(gap); t += a.gap
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    joined = os.path.join(tmp, "joined.wav")
    subprocess.run(["sox", *parts, joined], check=True)
    # Voice chain: gentle compression + presence + loudness to -16 LUFS (sits well under music/SFX)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", joined, "-af",
                    "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3500:t=q:w=1:g=2,loudnorm=I=-16:TP=-1.5:LRA=7",
                    "-ar", str(SR), f"{a.out}.wav"], check=True)
    json.dump({"engine": a.engine, "voice": a.voice, "durationMs": round(t * 1000), "segments": segs},
              open(f"{a.out}.segments.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{a.out}.wav  ({t:.2f}s, {len(segs)} lines, engine={a.engine})")

if __name__ == "__main__":
    main()
