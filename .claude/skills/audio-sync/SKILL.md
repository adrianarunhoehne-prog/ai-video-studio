---
name: audio-sync
description: Sync animations and cuts to speech and music beats – word timestamps, beat detection, frame math. Use for "beat-synchron", "Audio-Sync", "auf den Beat schneiden", lip/word sync, timing animations to voiceover.
---

# Audio-Synchronisierung

## Frame-Mathematik
`frame = Math.round(ms / 1000 * 30)`. Szenenstart in der Gesamtzeit = Summe vorheriger Dauern − (Anzahl Übergänge × transitionFrames).

## Sprache → Animation
1. Wort-Zeitstempel: `public/captions/<ep>.json` (Caption[]: startMs/endMs pro Wort).
2. Schlüsselwort finden → Frame berechnen → Texteinblendung/Schnitt/Punch-in genau dort.
3. Szenendauern so wählen, dass Schnitte auf Satzgrenzen (`<ep>.segments.json` von tts.py) liegen.
   Helfer: `node scripts/vo-timeline.mjs public/voiceover/<ep>.segments.json` gibt Frames pro Satz aus.

## Musik → Animation (Beat-Erkennung, kostenlos)
`python3 tools/beats.py public/audio/music/<track>.mp3` → Beats in Frames (librosa, pip; läuft lokal).
Beats in `beatWords.at` oder als Schnittpunkte verwenden; Akzente auf Taktanfang (jeder 4. Beat).

## Regeln
- Visuelle Akzente 1–2 Frames VOR dem Ton wirken synchroner als exakt gleichzeitig.
- Untertitel nie mehr als 3 Frames verzögert.
- Nach Änderungen am Sprechtext immer Audio + Captions neu erzeugen (`scripts/prepare-audio.sh`).
