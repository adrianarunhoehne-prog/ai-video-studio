# Changelog – AI Video Studio

## 2026-12-02 – Ersteinrichtung
- Remotion 4.0.548, React 19.2, TypeScript 5.9, Zod 4; Schriften offline via @fontsource (Anton, Inter, JetBrains Mono).
- Bausteine: Kamera (CameraRig, Parallax), Motion Graphics (GradientField, PerspectiveGrid, HUD, LightSweep, Particles, FilmLook, Collage), Typografie (KineticTitle, MaskedLine, WordPop, Captions), Übergänge (zoomThrough, whipPan + Built-ins).
- Vorlage `DocShort` (datengetrieben, Zod-Schema) mit Szenentypen hook/gameplay/explainer/stat/beatWords/collage/outro; Gameplay-Modi `cover` (+focusX) und `blurFill`.
- Audio: SFX-Starterkit (SoX, selbst erzeugt), TTS (`tools/tts.py`: Piper/espeak), Untertitel (`tools/transcribe.py` Whisper, `tools/script_captions.py`), Beat-Erkennung (`tools/beats.py`), Loudness-Mastering −14 LUFS.
- Skripte: render, still, qc, fetch/prep/analyze-gameplay, prepare-audio, guard, setup, check-setup.
- GitHub Actions: `render.yml` (Queue/Manuell → Release `renders` + Artefakt), `guard.yml`.
- 15 Skills unter `.claude/skills/`.
- Getestet (lokal gerendert + QC PASS): TestCinematic (5 s), AvTest (7,5 s, VO+SFX+Captions), Gameplay-Stills mit simuliertem PS5-HEVC-60fps-Clip.
- Fixes während des Tests: Pixelformat yuvj420p → yuv420p (`--color-space=bt709`), Untertitel-Wortabstände, Chromium-Pfad, Rendering mit allen Kernen.
- Visuelle QC des Piloten fand + behob: abgeschnittene Umlaute in KineticTitle (Ä-Punkte), Jahreszahl mit Tausenderpunkt (Option `grouping`, Jahre automatisch ohne), zu greller LightSweep.
- Eigene Cloud-Umgebung `ai-video-studio` (HF-Zugang + Auto-Setup). Piper-TTS und Whisper lokal getestet.
- transcribe.py: FFmpeg-Dekodierung (PyAV-19-Inkompatibilität), `--script`-Abgleich, `--vocab`, Bindestrich-Zusammenführung.
- Umgebungs-Setup-Skript abgesichert (`if [ -f ai-video-studio/scripts/setup.sh ] … || echo non-fatal`), damit neue Sitzungen nie am Setup scheitern. Frischer Sitzungsstart in Umgebung `ai-video-studio` verifiziert.
- Erster Push nach Installation der Claude GitHub App; erster erfolgreicher Cloud-Render (GitHub Actions) mit Release-Download.
- render.yml: Pipeline-Bericht `renders/<name>.pipeline.txt` (TTS-Engine, Untertitel-Methode, QC) wird mit ins Release geladen – Actions-Logs sind aus der Claude-Sandbox nicht lesbar.
- Captions: Wortabstand bei hervorgehobenen langen Wörtern (margin 0.2em, scale 1.04).
- Hinweis: Der erste Push eines neuen Branches löste den `paths`-Trigger nicht aus → Queue-Datei erneut ändern.

## 2026-12-02 – GTA: MEANWHILE… Episode 001
- Erste echte Episode aus eigenem Gameplay (Release `gameplay`, `meanwhile-001.mp4`): `MeanwhileEp001` (15 s, Loop).
- Neue wiederverwendbare Bausteine: `camera/Reframe` (virtuelle Kamera mit Keyframes + Whip-Blur), `camera/LayerSplit` (Vorder-/Hintergrund-Trennung), `motion-graphics/TrackerBox`, `ImpactFrame`, `SplitScreen`, `Polaroid`, `ShutterFlash`, `typography/SlamText`, `ElegantLine`; Serie: `series/meanwhile/MeanwhileBrand` + `StoryTag`.
- Neue Werkzeuge: `tools/segment.py` (Freistellung, BiRefNet-lite ONNX, MIT), `tools/synth_audio.py` (eigene Musik-Stems + SFX).
- Schrift Playfair Display (OFL) als `TYPE.serif`.
- Fixes: `fetch-gameplay.sh` nutzt REST statt `gh release download` (GraphQL ist in Claude-Sitzungen gesperrt); PNG-Stills ohne gAMA/cHRM (`mogrify -strip`), sonst rendert Chrome sie dunkler als Video-Frames; Loop-Ende per `<Freeze>` desselben Video-Frames.
