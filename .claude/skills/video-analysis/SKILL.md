---
name: video-analysis
description: Analyze gameplay or source footage (PS5 captures, screen recordings) to find hooks, action moments, scene cuts and usable shots. Use for "Gameplay analysieren", "Clip ansehen", "beste Momente finden", footage review, ingest of new uploads.
---

# Videoanalyse (Gameplay-Ingest)

## Schritte
1. **Holen**: `bash scripts/fetch-gameplay.sh` (Release `gameplay`) oder `--url <direktlink>`.
   Erzeugt automatisch `<clip>.proxy.mp4` (H.264, 30 fps konstant, SDR, max 1920 px) via `scripts/prep-gameplay.sh` – HDR (PS5!) wird getonemappt.
2. **Analysieren**: `bash scripts/analyze-gameplay.sh public/gameplay/<clip>.proxy.mp4`
   → `projects/_analysis/<clip>/analysis.md`, `contact-sheet.jpg`, `thumbs/*.jpg` (mit Timecode), `scenes.txt`, `loudness.txt`.
3. **Ansehen**: `contact-sheet.jpg` und interessante `thumbs/` mit dem Read-Tool öffnen (Claude kann Bilder sehen). Für genaue Stellen: `ffmpeg -ss <t> -i <clip> -frames:v 1 -vf scale=540:-1 /scratchpad/x.png`.
4. **Logbuch schreiben** in `analysis.md` unter "Schnittideen": Timecode · Inhalt · Nutzung (Hook / B-Roll / Payoff) · Crop-Empfehlung (`fit: blurFill` vs. `cover` + `focusX`).

## Worauf achten
- **Foto-/Selfie-Modus-Aufnahmen:** nur der mittlere Ausschnitt ist Bild (Rest Unschärfe + Menü) → mit `cropdetect`/Vollbild-Frame die exakte Box bestimmen.
- Erst grob (2 fps Kontaktabzug), dann Schlüsselstellen mit 6–20 fps aus dem 60-fps-Original; Ereignisprotokoll mit Zeiten in `analysis.md`.
- Behauptung je Szene gegen das Bild prüfen (z. B. zeigt ein Abschnitt wirklich das Hinfallen?).
- **Hook-Kandidaten**: lauteste Sekunden (Explosion, Crash), starke Szenenwechsel, ungewöhnliche Perspektiven.
- **9:16-Tauglichkeit**: Ist das Wichtige mittig? Sonst `focusX` setzen oder `blurFill` nutzen.
- **HUD/UI des Spiels**: Minimap/Spieler-Namen ggf. per Crop vermeiden.
- **Technisch**: Ruckler (VFR), Banding, zu dunkle HDR-Konvertierung → im Proxy prüfen.
- Rechtliches: Nur eigene Aufnahmen verwenden; keine fremden Trailer/Musik ohne Lizenz.
