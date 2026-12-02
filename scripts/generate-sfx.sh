#!/usr/bin/env bash
# Generates a small, 100% self-made (license-free) SFX starter kit with SoX.
# Output: public/audio/sfx/*.wav   Usage: bash scripts/generate-sfx.sh
set -euo pipefail
OUT="public/audio/sfx"; mkdir -p "$OUT"; T="$(mktemp -d)"
R=48000
# Deep cinematic drone bed (6s)
sox -n -r $R -c 2 "$T/d1.wav" synth 6 sine 55 sine 82.4 tremolo 0.2 40 vol 0.35
sox -n -r $R -c 2 "$T/d2.wav" synth 6 brownnoise lowpass 180 vol 0.6
sox -m "$T/d1.wav" "$T/d2.wav" "$OUT/drone.wav" fade q 0.8 6 1.5 gain -n -14
# Whoosh / riser (0.9s) – filtered noise swelling into the cut
sox -n -r $R -c 2 "$OUT/whoosh.wav" synth 0.9 pinknoise sinc 300-6000 fade p 0.8 0.9 0.08 tremolo 18 30 gain -n -6
# Impact / boom (1.6s) – pitch-dropping sub + noise transient
sox -n -r $R -c 2 "$T/i1.wav" synth 1.6 sine 90:28 fade q 0 1.6 1.55 gain -n -2
sox -n -r $R -c 2 "$T/i2.wav" synth 0.25 whitenoise lowpass 2500 fade q 0 0.25 0.24 gain -n -10
sox -m "$T/i1.wav" "$T/i2.wav" "$OUT/impact.wav" pad 0 0.1 gain -n -3
# UI tick (HUD/typing accent)
sox -n -r $R -c 2 "$OUT/tick.wav" synth 0.04 sine 2400 fade q 0 0.04 0.035 gain -n -12
# Glitch stutter
sox -n -r $R -c 2 "$OUT/glitch.wav" synth 0.3 square 120 tremolo 40 100 sinc 800-5000 gain -n -12
rm -rf "$T"; ls -la "$OUT"
