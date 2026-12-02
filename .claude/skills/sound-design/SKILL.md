---
name: sound-design
description: Professional sound design for shorts – music bed, SFX layering (whoosh, impact, ticks, risers), ducking under voiceover, loudness mastering to -14 LUFS. Use for "Sounddesign", "SFX", "Musik", "Lautstärke", audio mix.
---

# Sounddesign

## Ebenen
1. **Voiceover** – führend, −16 LUFS vorgemastert (tools/tts.py).
2. **Musikbett** – `music` + `musicVolume` (0,15–0,3 unter VO, 0,5+ ohne VO). Automatisches Fade-in/out in DocShort.
3. **SFX** – pro Szene `sfx: [{src, at, volume}]`: Whoosh vor Übergängen, Impact auf Schnitt/Blitz, Ticks bei Text-Reveals, Riser in Spannungsaufbau.
4. **Ambience** – Gameplay-Originalton (`muted: false`) leise darunter, wenn er Atmosphäre trägt.

## Kostenlose Quellen
- **Eigene Musik-Stems + SFX:** `python tools/synth_audio.py public/audio` → `music/` (hook_pulse, lofi_chill, tension_meanwhile, lofi_reprise) und `sfx/` (shutter, record_scratch, whip, slowmo_down, punch_hit(_big), sparkle, riser_short, sub_drop, brand_sting). Deterministisch, lizenzfrei. Nicht hörbar prüfbar → mit `ebur128` und `showspectrumpic` objektiv kontrollieren.
- Comedy-Kniff: Original-Spielton in Zeitlupe per `asetrate` (tiefer + langsamer).
- Eigenes Starter-Kit: `bash scripts/generate-sfx.sh` → `public/audio/sfx/` (drone, whoosh, impact, tick, glitch – selbst erzeugt, lizenzfrei).
- Musik: nur lizenzfreie/CC0-Quellen oder eigene; Lizenz in `public/audio/music/LICENSES.md` dokumentieren. Für TikTok/Reels ggf. Musik erst in der App hinzufügen (Plattform-Lizenzbibliothek).

## Mastering
`scripts/render.sh` normalisiert automatisch auf **−14 LUFS integriert, −1,5 dBTP** (Zwei-Pass loudnorm). `MASTER=0` deaktiviert.
QC prüft True Peak. Ziel: VO immer verständlich – Musik bei Sprache −10 bis −15 dB unter VO.

## Regeln
- Kein SFX ohne visuellen Anlass, aber jeder starke visuelle Akzent hat einen Sound.
- SFX nicht exakt gleich wiederholen – `volume` variieren, verschiedene Samples.
- Stille gezielt einsetzen (0,3 s vor dem Payoff).
