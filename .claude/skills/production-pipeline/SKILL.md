---
name: production-pipeline
description: End-to-end orchestration of a short-form video episode (idea → script → gameplay analysis → episode JSON → voiceover/captions → render → QC → delivery to iPhone). Use when the user asks for a new video/episode/short, "mach ein Video", "neue Folge", or a full production run.
---

# Produktions-Pipeline (Episode von A bis Z)

Ziel: ein 9:16-Short (1080×1920, 30 fps, H.264), das wie eine hochwertige Doku aussieht – nicht wie Standard-KI-Content.

## Ablauf
1. **Briefing lesen**: `projects/<projekt>/brief.md` (Zielgruppe, Ton, Look). Fehlt es → aus `projects/_template/` kopieren.
2. **Gameplay holen & analysieren** (Skill `video-analysis`):
   `bash scripts/fetch-gameplay.sh` → `bash scripts/analyze-gameplay.sh public/gameplay/<clip>.proxy.mp4`
   Kontaktabzug mit dem Read-Tool ansehen, beste Momente notieren.
3. **Skript** (Skill `storytelling-script`): Hook ≤3 s, Spannungsbogen, Payoff, CTA. Sprechtext → `projects/<p>/episodes/<ep>.vo.txt` (eine Zeile = ein Satz).
4. **Shotlist → Episode-JSON** (`projects/<p>/episodes/<ep>.json`, Schema in `src/templates/DocShort.tsx`). Szenentypen: hook, gameplay, explainer, stat, beatWords, collage, outro. Abwechslung: nie zwei gleiche Szenentypen hintereinander, alle 2–4 s ein visueller Wechsel.
5. **Audio** (Skills `sound-design`, `audio-sync`, `auto-captions`): `voiceoverScript`, `voiceover`, `captionsFile` im JSON setzen. Lokal: `bash scripts/prepare-audio.sh <json>` (espeak-Fallback); in GitHub Actions automatisch mit Piper + Whisper.
6. **Composition registrieren** in `src/Root.tsx` (DocShort + JSON, `docShortSchema.parse`).
7. **Prüfen**: `npm run typecheck`, Stills an Schlüsselframes (`bash scripts/still.sh <Comp> <frame>`), mit Read ansehen.
8. **Rendern** (Skill `rendering`): lokal `bash scripts/render.sh <Comp> renders/<name>.mp4 --props=<json>` ODER Job in `render-queue.json` eintragen + pushen → GitHub Actions.
9. **QC** (Skill `quality-control`): `scripts/qc.sh` muss PASS sein + visuelle Checkliste.
10. **Ausliefern**: im Cloud-Chat per SendUserFile an den Nutzer; Actions-Renders liegen im Release `renders`.
11. **Dokumentieren**: `projects/<p>/CHANGELOG.md` + ggf. `docs/` aktualisieren, committen.

## Regeln
- Große Medien nie committen (Guard: `bash scripts/guard.sh`).
- Keine bezahlten APIs ohne Zustimmung des Nutzers.
- Nichts als "funktioniert" melden, was nicht gerendert und geprüft wurde.
