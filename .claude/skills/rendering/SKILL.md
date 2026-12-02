---
name: rendering
description: Render Remotion compositions to social-ready MP4 (1080x1920, 30fps, H.264, yuv420p, AAC, -14 LUFS) locally in the cloud sandbox or via GitHub Actions; deliver to iPhone. Use for "rendern", "exportieren", "MP4", render queue, GitHub Actions render.
---

# Rendering

## Lokal (Claude-Cloud-Sitzung)
```bash
bash scripts/render.sh <CompositionId> renders/<name>.mp4 [--props=projects/<p>/episodes/<ep>.json]
bash scripts/still.sh <CompositionId> <frame>      # Einzelbild-Check (schnell)
```
- render.sh nutzt automatisch das vorinstallierte Chromium (`/opt/pw-browsers/...`), weil `remotion.media` hier blockiert ist.
- Einstellungen: H.264, CRF 18, preset slow, yuv420p, `--color-space=bt709`, AAC 320k, faststart, Loudness −14 LUFS, danach automatisch `scripts/qc.sh`.
- Dauer: ~20 s Renderzeit pro Sekunde Video (4 Kerne). Lange Videos lieber in GitHub Actions.
- Ergebnis an den Nutzer: **SendUserFile** mit `renders/<name>.mp4` (erscheint direkt in der Claude-App auf dem iPhone).

## GitHub Actions (.github/workflows/render.yml)
- Automatisch: `render-queue.json` ändern + pushen → rendert alle `jobs` (`composition`, optional `props`, `output`).
- Manuell: GitHub → Actions → "Render video" → Run workflow.
- Ausgabe: Release **renders** (direkte MP4-Links) + Artefakt-ZIP (30 Tage) + QC-Bericht in der Run-Zusammenfassung.
- Dort laufen auch Piper-TTS und Whisper (Hugging Face erreichbar).
- Ergebnis prüfen ohne Actions-API (über Proxy gesperrt): `gh api repos/<owner>/<repo>/commits/<sha>/check-runs` (Status) und `gh api repos/<owner>/<repo>/releases/tags/renders` (Assets); MP4 + `<name>.pipeline.txt` per `curl -L https://github.com/<owner>/<repo>/releases/download/renders/<datei>` laden.
- Achtung: Der erste Push eines neuen Branches löst den `paths`-Trigger nicht aus.

## Exportvorgaben
1080×1920 · 9:16 · 30 fps · H.264 High · yuv420p · AAC 48 kHz · −14 LUFS · faststart. Andere Formate (16:9 YouTube) nur über neue Composition mit eigenem FORMAT.

## Fehlerbilder
- "Could not download Chrome Headless Shell" → `--browser-executable` fehlt (render.sh nutzen).
- `yuvj420p` in QC → `--color-space=bt709` fehlt.
- Video-Assets fehlen in CI → nicht committet; über Release `gameplay` bzw. `voiceoverScript` erzeugen.
