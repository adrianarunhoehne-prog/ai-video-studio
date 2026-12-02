#!/usr/bin/env python3
"""Automatic captions: audio/video → Remotion Caption[] JSON (word-level timestamps).

  python tools/transcribe.py <media> public/captions/<name>.json [--model small] [--lang de]

Uses faster-whisper (free, local). Model weights come from huggingface.co on first run
(works in GitHub Actions; blocked inside the Claude cloud sandbox → use tools/script_captions.py there).
Output format matches @remotion/captions `Caption`: {text, startMs, endMs, timestampMs, confidence}.
"""
import argparse, json, subprocess, tempfile, os

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("media"); ap.add_argument("out")
    ap.add_argument("--model", default=os.environ.get("WHISPER_MODEL", "small"))
    ap.add_argument("--lang", default="de")
    a = ap.parse_args()
    from faster_whisper import WhisperModel
    wav = os.path.join(tempfile.mkdtemp(), "a.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.media, "-ac", "1", "-ar", "16000", wav], check=True)
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    segments, info = model.transcribe(wav, language=a.lang, word_timestamps=True, vad_filter=True)
    caps = []
    for seg in segments:
        for w in seg.words or []:
            caps.append({"text": (" " if caps else "") + w.word.strip(), "startMs": round(w.start * 1000),
                         "endMs": round(w.end * 1000), "timestampMs": round((w.start + w.end) * 500), "confidence": round(w.probability, 3)})
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    json.dump(caps, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    srt = os.path.splitext(a.out)[0] + ".srt"
    with open(srt, "w", encoding="utf-8") as f:
        for i in range(0, len(caps), 4):
            g = caps[i:i + 4]; ts = lambda ms: f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
            f.write(f"{i//4+1}\n{ts(g[0]['startMs'])} --> {ts(g[-1]['endMs'])}\n{''.join(c['text'] for c in g).strip()}\n\n")
    print(f"{len(caps)} words → {a.out} (+ {srt}), language={info.language}")

if __name__ == "__main__":
    main()
