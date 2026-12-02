# GTA: MEANWHILE… – Episode 001 („Selfie vs. Schlägerei")

Konzept: Zwei Geschichten in derselben Szene – vorne entspannte Selfies, hinten eine Schlägerei. Humor nur durch Kontrast. Kein Voiceover.

| Teil | Frames | Inhalt |
|---|---|---|
| Hook | 0–90 | Live-Start auf dem stärksten Moment → Freeze (Auslöser) → LayerSplit Vorder-/Hintergrund, „TWO STORIES. / One GTA 6 moment." |
| Story A | 90–210 | Polaroid-Collage (echte Selfie-Frames), „Story A / SELFIE MODE", Lo-Fi, Live-Selfie (Kampf bleibt außerhalb des Bildausschnitts), „Main character energy." |
| Meanwhile | 210–357 | Plattenkratzer → Whip-Pan, „MEANWHILE…", Braaam, Reveal 0,5×, „VS" 0,33×, Schlag 0,33× mit Impact, K.O.-Tracker |
| Finale | 357–436 | Split-Screen (Grimasse / Liegender), „Just another night IN VICE CITY.", Branding „GTA: MEANWHILE… EPISODE 001" |
| Loop | 436–448 | Foto-Blitz → eingefrorener Frame 0 (nahtlos) |

## Reproduzieren
```bash
bash scripts/fetch-gameplay.sh                                  # Release "gameplay" → public/gameplay/
bash projects/gta6/episodes/meanwhile-001/prepare.sh             # Clips, Zeitlupen, Stills, Freistellung
python3 tools/synth_audio.py public/audio                        # (Musik/SFX liegen bereits im Repo)
bash scripts/render.sh MeanwhileEp001 renders/gta-meanwhile-ep001.mp4
```
Code: `src/projects/gta6/MeanwhileEp001.tsx` · Schnittliste: `prepare.sh` · Analyse: `projects/gta6/analysis/meanwhile-001/analysis.md`

## QC (2026-12-02)
15,0 s · 448 Frames · 1080×1920 · H.264 yuv420p · AAC · −14,6 LUFS / −1,5 dBTP · PASS · Loop f447↔f0 SSIM 0,976 (Rest = Filmkorn)
