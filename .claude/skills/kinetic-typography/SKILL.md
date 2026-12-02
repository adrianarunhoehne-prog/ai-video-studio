---
name: kinetic-typography
description: Dynamic, cinematic typography – letter reveals, masked lines, beat-synced word pops, trailer titles. Use for "Typografie", "Text-Animation", "Kinetic Typography", titles, lower thirds, on-screen text.
---

# Kinetic Typography

## Bausteine (src/typography/)
- `KineticTitle` – Buchstaben steigen aus Maske, Blur→scharf, Tracking zieht sich zusammen (Trailer-Look). Props: `delay`, `stagger`, `size`, `color`, `exitAt`.
- `MaskedLine` – Zeile per Wipe mit Akzentbalken (Kicker, Lower Third, Listenpunkte).
- `WordPop` – Wörter landen auf vorgegebenen Frames (`at[]` aus Beat- oder Wort-Zeitstempeln), `highlight[]` färbt Schlüsselwörter.
- `Captions` – Untertitel (Skill `auto-captions`).
- `SlamText` – Wort kracht mit Overshoot, Shake und RGB-Split rein ("MEANWHILE…", "VS").
- `ElegantLine` – Serif-Italic (Playfair, `TYPE.serif`), Buchstaben gleiten weich ein – Kontrast zu harten Display-Titeln.

## Schriften (offline, npm @fontsource)
- `TYPE.display` = Anton (Headlines, IMMER Großbuchstaben)
- `TYPE.text` = Inter Variable (Fließtext, Untertitel)
- `TYPE.mono` = JetBrains Mono (HUD, Daten, Kicker)
Neue Schrift: `npm i @fontsource/<name>` → in `src/theme/fonts.ts` importieren. Keine Google-Fonts-Laufzeit-Requests.

## Regeln
- Max. 6 Wörter gleichzeitig groß im Bild; Headline ≥110 px, Untertitel ≈ 70 px.
- Text innerhalb der Safe Zones (`SAFE`).
- Erst Bewegung, dann Lesbarkeit: Text muss ≥ 0,4 s ruhig stehen, bevor er wieder geht.
- Hervorhebung über Farbe (`accent`) ODER Größe, nicht beides + Effekt gleichzeitig.
- Typo-Bewegung auf Sprache/Beat legen (Skill `audio-sync`).
