# Setup-Bericht (2026-12-02)

## Umgebung (Claude Code Cloud)
Ubuntu 24.04 · 4 CPU · 15 GB RAM · ~58 GB frei · Node 22.23 · npm 10.9 · Python 3.13 · FFmpeg 6.1.1 (libx264, libass, loudnorm) · Chromium Headless Shell 158 (vorinstalliert)
Nachinstalliert: SoX, espeak-ng, MediaInfo, ImageMagick, jq (apt) · Python-venv `/opt/studio-venv`: faster-whisper 1.2.1, piper-tts, librosa.

## Cloud-Umgebung
Eigene Umgebung **`ai-video-studio`** (persönlich): Hugging-Face-Hosts erlaubt, Setup-Skript (`if [ -f ai-video-studio/scripts/setup.sh ]; then (cd ai-video-studio && bash scripts/setup.sh) || echo non-fatal; fi`) läuft bei jeder neuen Sitzung automatisch. Frischer Start verifiziert; die Installation selbst greift, sobald das Repo auf GitHub liegt.

## Netzwerk
| Host | Status | Folge |
|---|---|---|
| registry.npmjs.org, pypi.org, Ubuntu-apt | ✅ | Pakete installierbar |
| api.github.com (REST) | ✅ | Releases lesbar |
| github.com (git push) | ❌ 403 | Claude GitHub App fehlt → Nutzer muss sie installieren |
| GitHub-Actions-API über Proxy | ❌ | Runs nicht von hier steuerbar/prüfbar |
| huggingface.co (+ CDN-Hosts) | ✅ seit Umgebung `ai-video-studio` | Whisper/Piper laufen auch in Claude-Sitzungen |
| remotion.media | ❌ | vorinstalliertes Chromium nutzen (render.sh macht das) |

## Tests mit Ergebnis
| Test | Ergebnis |
|---|---|
| TestCinematic 5 s rendern | ✅ 150 Frames, 1080×1920, H.264 yuv420p, AAC, QC PASS |
| AvTest (Voiceover espeak + SFX + Musikbett + Untertitel) | ✅ QC PASS, −14,4 LUFS, Untertitel visuell geprüft |
| Gameplay: HEVC 60 fps → Proxy H.264 30 fps | ✅ |
| Gameplay-Analyse (Szenen, Thumbs, Kontaktabzug, Lautheit) | ✅ (mit simuliertem Clip) |
| DocShort mit Video (blurFill / cover) | ✅ Stills geprüft |
| Beat-Erkennung | ✅ 120-BPM-Klick → 117,5 BPM erkannt |
| Piper-TTS (natürliche Stimme de_DE-thorsten-high) | ✅ 6,4 s Sprache in <8 s erzeugt |
| Whisper small (Wort-Zeitstempel) | ✅ 4,5 s; roh mit Fehlern bei Anglizismen → behoben durch `--script`-Abgleich und `--vocab` |
| A/V-Test mit Piper + Whisper | ✅ QC PASS, −14,3 LUFS, Untertitel visuell geprüft |
| GitHub Actions render.yml | ⚠️ ungetestet, bis Push möglich ist |
| Download aus Release / Gameplay-Download | ⚠️ ungetestet, bis Push + erster Upload erfolgt |
