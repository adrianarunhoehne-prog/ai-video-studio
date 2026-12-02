#!/usr/bin/env python3
"""Automatic captions: audio/video → Remotion Caption[] JSON (word-level timestamps).

  python tools/transcribe.py <media> public/captions/<name>.json [--model small] [--lang de]
        [--script vo.txt]   known script → Whisper timings + exact script words (best for own VO)
        [--vocab "GTA 6, Vice City, Lucia"]   spelling hints for names/anglicisms

Uses faster-whisper (free, local). Model weights come from huggingface.co on first run
(works in GitHub Actions; blocked inside the Claude cloud sandbox → use tools/script_captions.py there).
Output format matches @remotion/captions `Caption`: {text, startMs, endMs, timestampMs, confidence}.
"""
import argparse, json, subprocess, os, re, difflib
import numpy as np

def _norm(w):
    return re.sub(r"[^\wäöüß]", "", w.lower())

def align_to_script(words, script):
    """Keep Whisper's timing but use the exact script words (difflib alignment)."""
    if not words:
        return []
    sm = difflib.SequenceMatcher(a=[_norm(w[0]) for w in words], b=[_norm(w) for w in script], autojunk=False)
    out = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            out += [(script[j1 + k], words[i1 + k][1], words[i1 + k][2], words[i1 + k][3]) for k in range(i2 - i1)]
        elif j2 > j1:  # replace / insert: spread the available time over the script words
            start = words[i1][1] if i2 > i1 else (out[-1][2] if out else 0)
            end = words[i2 - 1][2] if i2 > i1 else (words[i1][1] if i1 < len(words) else start + 300 * (j2 - j1))
            seg = script[j1:j2]; wts = [max(2, len(_norm(x))) for x in seg]; tot = sum(wts); t = start
            for x, wt in zip(seg, wts):
                d = (end - start) * wt / tot; out.append((x, round(t), round(t + d), 0.5)); t += d
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("media"); ap.add_argument("out")
    ap.add_argument("--model", default=os.environ.get("WHISPER_MODEL", "small"))
    ap.add_argument("--lang", default="de")
    ap.add_argument("--script", help="text file with the exact spoken script (lines; # = comment)")
    ap.add_argument("--vocab", default=os.environ.get("WHISPER_VOCAB", ""), help="comma separated names/terms")
    a = ap.parse_args()
    from faster_whisper import WhisperModel
    # Decode with FFmpeg ourselves (16 kHz mono float32) and hand Whisper a numpy array.
    # Avoids faster-whisper's PyAV decoder, which breaks with newer PyAV releases
    # ("open() got an unexpected keyword argument 'metadata_errors'").
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", a.media, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         check=True, capture_output=True).stdout
    audio = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    script_text = None
    if a.script:
        script_text = " ".join(l.strip() for l in open(a.script, encoding="utf-8") if l.strip() and not l.strip().startswith("#"))
    prompt = ", ".join(x for x in [a.vocab, script_text] if x) or None
    segments, info = model.transcribe(audio, language=a.lang, word_timestamps=True, vad_filter=True, initial_prompt=prompt)
    words = []  # (text, startMs, endMs, prob)
    for seg in segments:
        for w in seg.words or []:
            t = w.word.strip()
            if words and t.startswith("-"):  # merge "Audio" + "-Test" → "Audio-Test"
                pt, ps, _, pp = words[-1]; words[-1] = (pt + t, ps, round(w.end * 1000), min(pp, w.probability)); continue
            words.append((t, round(w.start * 1000), round(w.end * 1000), w.probability))
    if script_text:
        words = align_to_script(words, script_text.split())
    caps = [{"text": (" " if i else "") + t, "startMs": s0, "endMs": e0, "timestampMs": (s0 + e0) // 2, "confidence": round(p, 3)}
            for i, (t, s0, e0, p) in enumerate(words)]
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
