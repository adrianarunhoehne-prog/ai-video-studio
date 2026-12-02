---
name: camera-movement
description: Virtual camera moves in Remotion – push-in, pull-out, pan, dutch roll, handheld shake, Ken Burns on stills and gameplay. Use for "Kamerabewegung", "Zoom", "Kamerafahrt", camera rig, Ken Burns.
---

# Kamerabewegungen

`CameraRig` (src/camera/CameraRig.tsx) bewegt die ganze Szene wie eine echte Kamera.
Im Episode-JSON pro Szene: `"camera": {"zoom":[1,1.15], "x":[0,-40], "y":[20,0], "rotate":[-1,0.5], "shake":3}`.

## Vokabular
| Move | Werte | Wirkung |
|---|---|---|
| Push-in | zoom [1, 1.12–1.2] | Spannung, Fokus |
| Pull-out | zoom [1.2, 1] | Enthüllung, Kontext |
| Pan | x [-60, 60] | Raum zeigen |
| Dutch Roll | rotate [-2, 1] | Unruhe, Dynamik |
| Handheld | shake 2–5 | Doku-Echtheit (nie >6) |
| Punch-in | kurze Szene (≤20 f) mit zoom [1, 1.3] + `EASE.outExpo` | Impact auf Beat |

## Regeln
- **Reframe** (`src/camera/Reframe.tsx`): Kamera über einem Quadrat-/16:9-Clip im 9:16-Frame, Keyframes `{f, x, y, zoom, rot}` (x/y = Fokus in % der Quelle). Schnelle Wechsel erzeugen automatisch Bewegungsunschärfe (Whip-Pan). Ideal, um Vorder- und Hintergrund derselben Aufnahme getrennt zu erzählen.
- Kontinuität: Richtung über Schnitte fortsetzen (Szene A endet nach rechts → B beginnt mit Bewegung nach rechts).
- Nie statisch: jede Szene hat mindestens einen langsamen Move (zoom 1→1.06 reicht).
- Easing: `EASE.cinematic` (Standard), `EASE.sine` für Drift, `EASE.outExpo` für Punch.
- Bei Gameplay mit eigener Kamerabewegung: Kamera-Move klein halten, sonst Übelkeit.
