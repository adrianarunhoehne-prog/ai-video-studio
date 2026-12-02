---
name: cinematic-editing
description: Cinematic editing rules for documentary-style shorts – pacing, shot variety, cut timing, color/film look, letterbox moments. Use for "Schnitt", "cinematic", "Netflix-Doku-Look", pacing, edit decisions.
---

# Cinematic Editing

## Pacing (9:16 Social)
- Schnittfrequenz: Hook 0,5–1 s pro Bild, danach 1,5–3 s. Nie >4 s ohne visuelle Änderung (Schnitt, Kamerafahrt, Texteinblendung, Zoom).
- **Schnitt auf Bewegung** oder **auf Wort/Beat** (siehe `audio-sync`), nie mitten in einen Satz ohne Grund.
- J-Cuts: Ton der nächsten Szene 4–8 Frames vor dem Bild starten (Szene-SFX mit negativem Versatz in vorheriger Szene).
- Wechsel der Einstellungsgrößen: Totale → Detail → Halbnah. Gleiches Motiv zweimal hintereinander nur mit deutlich anderer Kamera.

## Look
- Basis immer: `<Vignette/>` + `<FilmGrain/>` (in DocShort bereits global).
- Doku-Momente: `letterbox: true` auf einer Gameplay-Szene (sparsam, max. 1–2× pro Video).
- Farbe: Akzentfarbe pro Projekt (`accent` im JSON), sonst Tokens aus `src/theme/tokens.ts`. Max. 2 Akzentfarben.
- Kontrast: Text immer auf abgedunkeltem/unscharfem Grund (Gradient-Overlay, Blur-Fill).

## Safe Zones (wichtig!)
`SAFE` in `tokens.ts`: oben 220 px, unten 420 px, rechts 160 px (Buttons). Keine wichtigen Texte dort.

## Anti-"KI-Look"-Regeln
- Keine generischen Stock-Übergänge, keine Emojis als Gestaltungsmittel, kein Dauer-Zoom.
- Jede Bewegung mit Easing aus `src/animations/easings.ts` (nie linear).
- Leerraum zulassen; eine Hauptaussage pro Bild.
