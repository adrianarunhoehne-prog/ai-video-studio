---
name: animated-collage
description: Animated paper-cut / scrapbook collages from gameplay stills and images with spring physics and depth drift. Use for "Collage", "animierte Collage", montage of stills, mood board style scenes.
---

# Animierte Collagen

## Nutzung
Szenentyp `collage` im Episode-JSON:
```json
{"type":"collage","durationInFrames":75,"title":"VICE CITY",
 "images":[{"src":"assets/images/s1.jpg","x":30,"y":35,"w":55,"rot":-6},
           {"src":"assets/images/s2.jpg","x":68,"y":50,"w":50,"rot":5},
           {"src":"assets/images/s3.jpg","x":40,"y":66,"w":48,"rot":-3}]}
```
x/y = Mittelpunkt in % des Bildes, w = Breite in %. Komponente: `src/motion-graphics/Collage.tsx`.

## Bilder vorbereiten
`bash scripts/analyze-gameplay.sh <clip>` liefert `thumbs/`; beste Frames in voller Auflösung extrahieren:
`ffmpeg -ss <t> -i <clip>.proxy.mp4 -frames:v 1 -q:v 2 public/assets/images/<name>.jpg`
(Bilder in `public/assets/images` – unter ~1 MB halten; große/rohe Stills nicht committen.)

## Gestaltung
- 3–5 Elemente, leichte Rotation (−8°…+8°), Überlappung erwünscht.
- Einflug mit 4–6 Frames Versatz, Whoosh/Tick-SFX pro Karte (`sfx` mit `at`).
- Optional Titel unten (innerhalb Safe Zone). Hintergrund ruhig halten.
