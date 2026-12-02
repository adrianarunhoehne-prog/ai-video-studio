---
name: motion-graphics
description: Build futuristic motion graphics in Remotion – animated backgrounds, HUD frames, grids, light sweeps, particles, data/stat displays. Use for "Motion Graphics", "HUD", "animierter Hintergrund", "Infografik", explainer visuals.
---

# Motion Graphics

## Bausteine (src/motion-graphics/)
| Komponente | Zweck |
|---|---|
| `GradientField` | lebendiger Noise-Hintergrund aus Licht-Orbs (`colors`, `speed`, `intensity`) |
| `PerspectiveGrid` | 3D-Boden-Raster (Synthwave/HUD), `horizon`, `speed` (negativ = rückwärts) |
| `HudFrame` | animierte Ecken + REC-Label – Overlay über Gameplay |
| `LightSweep` / `Particles` | anamorpher Lichtstreif für Reveals; Staub/Bokeh in Tiefe |
| `FilmGrain` / `Vignette` / `Letterbox` / `ChromaticAberration` | Film-Look |
| `Collage` | siehe Skill `animated-collage` |
| `TrackerBox` | HUD-Hervorhebung mit Keyframes (Frame-px) + Label – nur echte Ereignisse markieren |
| `ImpactFrame` | übertriebener Treffer: Blitz, Speed-Lines, Shake |
| `SplitScreen` | zwei Panels mit schrägem, leuchtendem Trenner |
| `Polaroid` / `ShutterFlash` | Sofortbild mit Entwicklungs-Effekt; Kamera-Blitz |

## Regeln
- Alles frame-basiert (`useCurrentFrame`), nie CSS-Animationen/`setTimeout` – sonst flackert der Render.
- Zufall nur über `random(seed)` oder `noise2D` (deterministisch).
- Layer-Reihenfolge: Hintergrund → Medien → Grafik → Text → Film-Look → Untertitel.
- Neue Grafik = neue Datei in `src/motion-graphics/`, Props mit Defaults, Farben aus `tokens.ts`.
- Performance: `filter: blur()` auf großen Flächen ist teuer – lieber einmal, nicht pro Partikel bei >80 Elementen.

## Infografik-Muster
- Zahl hochzählen: Szenentyp `stat` (Easing `outExpo`, deutsches Zahlenformat).
- Liste: Szenentyp `explainer` (MaskedLine pro Punkt, 12 Frames Versatz).
- Karte/Route: `@remotion/paths` (`evolvePath`) für animierte Linien – in `src/motion-graphics/` ergänzen.
