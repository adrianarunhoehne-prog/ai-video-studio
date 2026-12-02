#!/usr/bin/env python3
"""Original music stems + SFX, synthesized from scratch with numpy (100 % own work, license-free).

  python tools/synth_audio.py public/audio            → writes music/*.wav and sfx/*.wav

Music stems (48 kHz stereo): hook_pulse, lofi_chill, tension_meanwhile, lofi_reprise
SFX: shutter, record_scratch, whip, slowmo_down, punch_hit, punch_hit_big, sparkle, brand_sting, riser_short, sub_drop
Deterministic (fixed seeds) → same output every run.
"""
import sys, os, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)

def t(sec): return np.arange(int(sec * SR)) / SR
def env_ad(n, a=0.005, d=0.3, curve=4.0):
    x = np.arange(n) / SR; e = np.minimum(1, x / max(a, 1e-4)); return e * np.exp(-np.maximum(0, x - a) * curve / max(d, 1e-4))
def adsr(n, a, d, s, r):
    x = np.arange(n) / SR; dur = n / SR; e = np.interp(x, [0, a, a + d, max(a + d, dur - r), dur], [0, 1, s, s, 0]); return e
def lp(x, cutoff):  # one-pole low-pass (cheap, warm)
    a = np.exp(-2 * np.pi * cutoff / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
def lp_fast(x, cutoff, passes=2):
    # vectorised approximation via FFT brickwall-ish smooth roll-off
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / cutoff) ** (2 * passes)); return np.fft.irfft(X, len(x))
def hp_fast(x, cutoff, passes=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 - 1 / (1 + (f / max(cutoff, 1)) ** (2 * passes)); return np.fft.irfft(X, len(x))
def bp_fast(x, lo, hi): return hp_fast(lp_fast(x, hi), lo)
def note(n): return 440.0 * 2 ** ((n - 69) / 12)
def place(buf, sig, at, gain=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if i < len(buf): buf[i:j] += sig[: j - i] * gain
def stereo(m, width=0.0, delay_ms=0.0):
    d = int(delay_ms * SR / 1000); r = np.concatenate([np.zeros(d), m])[: len(m)] if d else m
    return np.stack([m * (1 - width * 0.3) + r * width * 0.3, r * (1 - width * 0.3) + m * width * 0.3], 1)
def reverb(m, mix=0.25, length=1.6, seed=1):
    g = np.random.default_rng(seed); n = int(length * SR); ir = g.standard_normal(n) * np.exp(-np.arange(n) / SR * 4.0)
    ir = lp_fast(ir, 6000); wet = np.fft.irfft(np.fft.rfft(m, len(m) + n) * np.fft.rfft(ir, len(m) + n))[: len(m)]
    wet /= (np.max(np.abs(wet)) + 1e-9); return m * (1 - mix) + wet * mix * np.max(np.abs(m))
def norm(x, peak=0.89): return x / (np.max(np.abs(x)) + 1e-9) * peak
def save(path, x):
    x = np.clip(x, -1, 1); x = x if x.ndim == 2 else np.stack([x, x], 1)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    print(f"{path}  {len(x)/SR:.2f}s")

# ---------- instruments ----------
def epiano(freq, dur, vel=0.6):
    x = t(dur); e = env_ad(len(x), 0.004, 1.2, 2.2)
    s = (np.sin(2 * np.pi * freq * x) + 0.35 * np.sin(2 * np.pi * 2 * freq * x) * np.exp(-x * 6) + 0.12 * np.sin(2 * np.pi * 3.01 * freq * x) * np.exp(-x * 9))
    return s * e * vel * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * x))  # tremolo
def chord(notes, dur, vel=0.5): return sum(epiano(note(n), dur, vel / len(notes) ** 0.5) for n in notes)
def kick(vel=1.0, dur=0.45):
    x = t(dur); f = 45 + 110 * np.exp(-x * 30); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * env_ad(len(x), 0.002, 0.25, 5) * vel
def snare_soft(vel=0.5, dur=0.25):
    x = t(dur); n = bp_fast(rng.standard_normal(len(x)), 1200, 6000); return n * env_ad(len(x), 0.001, 0.08, 10) * vel
def hat(vel=0.25, dur=0.06):
    x = t(dur); return hp_fast(rng.standard_normal(len(x)), 7000) * env_ad(len(x), 0.0005, 0.02, 12) * vel
def saw(freq, dur):
    x = t(dur); return 2 * ((freq * x) % 1) - 1
def supersaw(freq, dur, detune=0.006, voices=5):
    return sum(saw(freq * (1 + detune * (v - voices // 2)), dur) for v in range(voices)) / voices
def vinyl(dur, amt=1.0):
    """Subtle crackle bed: hiss ≈ -50 dBFS, sparse soft clicks. amt scales the whole bed."""
    n = int(dur * SR); hiss = rng.standard_normal(n) * 0.003
    clicks = (rng.random(n) > 0.99985) * rng.standard_normal(n) * 0.04
    return lp_fast(hiss + clicks, 4500) * amt

# ---------- music ----------
def lofi(dur=4.4, bpm=96, filt=3200, chords=None, drums=True, seed_shift=0):
    beat = 60 / bpm; out = np.zeros(int(dur * SR))
    prog = chords or [[53, 57, 60, 64, 67], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59]]  # Fmaj9 Em7 Dm9 Cmaj7
    bar = beat * 2
    for i in range(int(np.ceil(dur / bar))):
        c = prog[i % len(prog)]; place(out, chord(c, bar + 1.0, 0.55), i * bar + 0.012 * (i % 2))  # human swing
        place(out, epiano(note(c[0] - 12), bar + 0.5, 0.35), i * bar)  # bass
    if drums:
        for b in range(int(dur / beat) + 1):
            if b % 2 == 0: place(out, kick(0.55), b * beat)
            else: place(out, snare_soft(0.28), b * beat + 0.02)
            place(out, hat(0.10), b * beat + beat / 2 + 0.03)
    out = lp_fast(norm(out, 0.7), filt) + vinyl(dur, 1.0)[: len(out)]
    wow = 1 + 0.002 * np.sin(2 * np.pi * 0.7 * t(dur))  # gentle tape wow (amplitude proxy)
    return stereo(norm(reverb(out * wow, 0.22), 0.7), width=0.8, delay_ms=12)

def hook_pulse(dur=3.0):
    out = np.zeros(int(dur * SR)); x = t(dur)
    pad = sum(np.sin(2 * np.pi * note(n) * x + np.sin(2 * np.pi * 0.3 * x) * 0.5) for n in [38, 45, 50, 53, 57]) / 5
    pad *= adsr(len(x), 0.4, 0.5, 0.8, 0.2) * 0.35
    for b in np.arange(0.25, dur, 0.5):  # heartbeat pulse
        place(out, kick(0.7, 0.35), b); place(out, kick(0.45, 0.3), b + 0.16)
    riser = hp_fast(rng.standard_normal(len(x)), 800) * (x / dur) ** 3 * 0.25
    tick = np.sin(2 * np.pi * 1800 * x) * (np.sin(2 * np.pi * 8 * x) > 0.95) * 0.04
    out += pad + lp_fast(riser, 9000) + tick
    return stereo(norm(reverb(out, 0.3), 0.8), width=0.7, delay_ms=9)

def tension(dur=5.0, bpm=120):
    out = np.zeros(int(dur * SR)); x = t(dur); s16 = 60 / bpm / 4
    # BRAAAM at 0
    br = sum(supersaw(note(n), 2.8) for n in [26, 33, 38]) / 3
    br = lp_fast(br * adsr(len(br), 0.06, 0.6, 0.6, 1.2), 900); place(out, br, 0.0, 0.9)
    place(out, kick(1.0, 0.9), 0.0)
    # staccato string ostinato (D minor) from 0.4s
    pattern = [50, 50, 53, 50, 57, 50, 53, 55]
    for k, tt in enumerate(np.arange(0.4, dur - 0.1, s16)):
        n = pattern[k % len(pattern)]; s = supersaw(note(n), s16 * 0.9, 0.004, 3) * env_ad(int(s16 * 0.9 * SR), 0.003, 0.08, 8)
        place(out, lp_fast(s, 2600), tt, 0.28 * (0.8 + 0.4 * (k % 4 == 0)))
    # taiko-ish drums
    for b, v in [(0.4, 0.9), (0.9, 0.6), (1.4, 0.9), (1.65, 0.5), (1.9, 0.9), (2.4, 0.9), (2.65, 0.6), (2.9, 0.9), (3.4, 1.0), (3.65, 0.7), (3.9, 1.0), (4.15, 0.8), (4.4, 1.0), (4.65, 1.0)]:
        place(out, kick(v, 0.6), b); place(out, snare_soft(v * 0.25, 0.2), b)
    out += lp_fast(rng.standard_normal(len(x)), 300) * 0.05 * (x / dur)  # rumble swell
    return stereo(norm(reverb(out, 0.25), 0.85), width=0.9, delay_ms=14)

# ---------- SFX ----------
def shutter():
    out = np.zeros(int(0.35 * SR))
    for at, f in [(0.0, 3500), (0.085, 2600)]:
        c = bp_fast(rng.standard_normal(int(0.03 * SR)), f * 0.6, f * 1.8) * env_ad(int(0.03 * SR), 0.0005, 0.012, 14); place(out, c, at, 0.9)
    mech = lp_fast(rng.standard_normal(int(0.12 * SR)), 1800) * env_ad(int(0.12 * SR), 0.002, 0.05, 10) * 0.4; place(out, mech, 0.02)
    return stereo(norm(out, 0.8), 0.3, 3)
def record_scratch():
    d = 0.42; x = t(d); f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3.2 * x)) * np.exp(-x * 2)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR); n = bp_fast(rng.standard_normal(len(x)), 500, 4000)
    s = (0.5 * tone + 0.8 * n * (0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(f / 120) / SR))) * adsr(len(x), 0.005, 0.1, 0.7, 0.12)
    return stereo(norm(s, 0.85), 0.2, 2)
def whip():
    d = 0.5; x = t(d); n = rng.standard_normal(len(x)); out = np.zeros(len(x))
    for k in range(8):  # sweeping band
        lo = 300 * 2 ** (k * 0.6); seg = bp_fast(n, lo, lo * 2.2); w = np.exp(-((x - 0.18 - k * 0.012) / 0.06) ** 2); out += seg * w
    return stereo(norm(out, 0.9), 0.9, 8)
def slowmo_down():
    d = 1.6; x = t(d); f = 220 * np.exp(-x * 1.6) + 35; tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    n = lp_fast(rng.standard_normal(len(x)), 1200) * np.exp(-x * 2.5)
    s = (tone * 0.8 + n * 0.6) * adsr(len(x), 0.01, 0.2, 0.7, 0.6)
    return stereo(norm(reverb(s, 0.35, 2.0), 0.9), 0.8, 11)
def punch_hit(big=False):
    d = 0.7 if big else 0.4; x = t(d)
    thump = kick(1.0, d) * (1.3 if big else 1.0)
    crack = hp_fast(rng.standard_normal(len(x)), 1500) * env_ad(len(x), 0.0005, 0.03, 12)
    slap = bp_fast(rng.standard_normal(len(x)), 600, 3000) * env_ad(len(x), 0.001, 0.06, 9)
    s = thump * 0.9 + crack * 0.6 + slap * 0.8
    if big: s = reverb(s, 0.3, 1.2)
    return stereo(norm(s, 0.95), 0.4, 4)
def sparkle():
    d = 1.0; out = np.zeros(int(d * SR))
    for k, n in enumerate([88, 91, 95, 98, 100, 103]):
        place(out, np.sin(2 * np.pi * note(n) * t(0.5)) * env_ad(int(0.5 * SR), 0.002, 0.3, 6) * 0.3, k * 0.045)
    return stereo(norm(reverb(out, 0.5, 1.2), 0.6), 0.9, 15)
def riser_short(d=0.8):
    x = t(d); n = hp_fast(rng.standard_normal(len(x)), 600) * (x / d) ** 2.5
    tone = np.sin(2 * np.pi * np.cumsum(300 + 1500 * (x / d) ** 2) / SR) * (x / d) ** 2 * 0.3
    return stereo(norm(lp_fast(n, 10000) + tone, 0.8), 0.9, 10)
def sub_drop():
    d = 1.2; x = t(d); f = 90 * np.exp(-x * 2) + 28; return stereo(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(x), 0.005, 0.3, 0.6, 0.6), 0.95))
def brand_sting():
    d = 1.6; out = np.zeros(int(d * SR))
    place(out, riser_short(0.5)[:, 0], 0.0, 0.7)
    place(out, chord([50, 57, 62, 65, 69], 1.1, 0.9), 0.5); place(out, kick(1.0, 0.8), 0.5, 0.9)
    place(out, hp_fast(rng.standard_normal(int(0.4 * SR)), 3000) * env_ad(int(0.4 * SR), 0.001, 0.15, 6), 0.5, 0.3)
    return stereo(norm(reverb(out, 0.35, 1.8), 0.9), 0.9, 12)

def main(root):
    m = os.path.join(root, "music"); s = os.path.join(root, "sfx")
    save(f"{m}/hook_pulse.wav", hook_pulse(3.2))
    save(f"{m}/lofi_chill.wav", lofi(4.6))
    save(f"{m}/tension_meanwhile.wav", tension(5.2))
    save(f"{m}/lofi_reprise.wav", lofi(3.4, filt=1800, drums=True))
    save(f"{s}/shutter.wav", shutter()); save(f"{s}/record_scratch.wav", record_scratch()); save(f"{s}/whip.wav", whip())
    save(f"{s}/slowmo_down.wav", slowmo_down()); save(f"{s}/punch_hit.wav", punch_hit()); save(f"{s}/punch_hit_big.wav", punch_hit(True))
    save(f"{s}/sparkle.wav", sparkle()); save(f"{s}/riser_short.wav", riser_short()); save(f"{s}/sub_drop.wav", sub_drop()); save(f"{s}/brand_sting.wav", brand_sting())

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public/audio")
