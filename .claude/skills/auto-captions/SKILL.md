---
name: auto-captions
description: Automatic subtitles/transcription with word-level timing (Whisper) or from a known script, rendered as animated TikTok-style captions; also SRT export. Use for "Untertitel", "Captions", "Transkription", "SRT", subtitles.
---

# Automatische Untertitel

## Zwei Wege
| Weg | Werkzeug | Wann |
|---|---|---|
| **Whisper** (echte Erkennung, wortgenau) | `tools/transcribe.py <audio/video> public/captions/<ep>.json --lang de [--script vo.txt] [--vocab "GTA 6, Vice City"]` (faster-whisper `small`) | echte Sprache + finale Renders. Braucht huggingface.co (Umgebung `ai-video-studio` oder GitHub Actions). |
| **Skript-Timing** (offline) | `tools/script_captions.py <ep>.segments.json public/captions/<ep>.json` | eigene TTS-Voiceovers, schnelle Vorschau, Fallback |
`scripts/prepare-audio.sh <episode.json>` versucht Whisper und fällt automatisch auf Skript-Timing zurück.

## Genauigkeit (getestet)
- Roh verhört Whisper Anglizismen/Namen ("Voiceover" → "Wojki Hova").
- **Eigenes VO**: immer `--script` → Zeiten von Whisper, Wörter exakt aus dem Skript (difflib-Abgleich). prepare-audio.sh macht das automatisch.
- **Fremde Sprache/Kommentar**: `--vocab` mit allen Namen/Fachbegriffen; danach JSON prüfen.

## Darstellung
`src/typography/Captions.tsx` – Seiten à ~1,2 s, aktives Wort gold + leicht vergrößert, dicke schwarze Kontur, über der unteren Safe Zone.
Im Episode-JSON: `"captionsFile": "captions/<ep>.json"` (wird in `calculateMetadata` geladen).

## Qualität
- Fachbegriffe/Namen nach Whisper prüfen und im JSON korrigieren (z. B. "Vice City", "Lucia").
- Max. 2 Zeilen, ~3–5 Wörter pro Seite. `combineMs` in `<Captions>` anpassen.
- `.srt` wird mitgeschrieben (für YouTube-Upload).
