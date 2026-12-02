# AI Video Studio – Anleitung für Claude

Wiederverwendbares, cloud-basiertes KI-Videoproduktionssystem (Remotion 4 + FFmpeg + freie Python-Tools).
**Nutzer arbeitet nur mit iPhone + Claude Code in der Cloud, programmiert nicht selbst. Kommunikation auf Deutsch.**

## Arbeitsregeln (verbindlich)
1. Nichts als funktionierend melden, was nicht tatsächlich gerendert/ausgeführt und geprüft wurde.
2. Nur kostenlose Werkzeuge. Kostenpflichtige Dienste/API-Keys (ElevenLabs, OpenAI, Cloud-Render) **vorher** mit dem Nutzer absprechen.
3. Keine großen Medien, Zugangsdaten oder Keys ins Git. Gameplay → GitHub Release `gameplay`; Renders → Release `renders`. Vor jedem Commit: `bash scripts/guard.sh`.
4. Externe Skills/Pakete nicht blind installieren: Herkunft, Lizenz, Inhalt prüfen.
5. Jede Änderung am System dokumentieren (`docs/CHANGELOG.md`, betroffene Skills/Docs).
6. Videos an den Nutzer per **SendUserFile** (`renders/*.mp4`) schicken – das ist der direkteste Weg aufs iPhone.

## Schnellstart für eine neue Sitzung
```bash
bash scripts/setup.sh          # Systempakete, npm ci, Python-venv (idempotent, ~1–2 min)
bash scripts/check-setup.sh    # Selbsttest der Werkzeuge
npm run typecheck
bash scripts/render.sh TestCinematic renders/test.mp4   # Rendertest inkl. QC
```

## Struktur
| Pfad | Inhalt |
|---|---|
| `src/theme/` | Design-Tokens (Farben, Schriften, Safe Zones, FORMAT 1080×1920@30) |
| `src/animations/` | Easings, Spring-Presets, `tween()` |
| `src/camera/` | `CameraRig` (virtuelle Kamera), `ParallaxLayer` (3D-Parallax) |
| `src/motion-graphics/` | Hintergründe, HUD, Grid, Licht, Partikel, Film-Look, Collage |
| `src/typography/` | KineticTitle, MaskedLine, WordPop, Captions |
| `src/transitions/` | zoomThrough, whipPan + Remotion-Built-ins |
| `src/templates/DocShort.tsx` | **Haupt-Vorlage**: datengetriebenes Doku-Short (Schema = Zod) |
| `src/compositions/` | Einzel-Kompositionen (z. B. TestCinematic) |
| `src/projects/<projekt>/` | Episoden mit eigener Dramaturgie (z. B. `gta6/MeanwhileEp001.tsx`) |
| `src/series/<serie>/` | Serien-Identität (Branding, Tags) – z. B. `meanwhile/` |
| `src/Root.tsx` | Registrierung aller Kompositionen |
| `projects/<name>/` | Projekt: `brief.md`, `episodes/*.json` (+ `.vo.txt`, `.shotlist.md`), `episodes/<ep>/prepare.sh` (Schnittliste → Clips), `analysis/`, `CHANGELOG.md` |
| `projects/_template/` | Vorlage für neue Projekte/Nischen |
| `projects/_system/` | System-Tests (A/V-Test, Gameplay-Test) |
| `public/` | Remotion-Static-Root: `assets/`, `gameplay/` (nicht im Git), `audio/sfx`, `audio/music`, `voiceover/`, `captions/` |
| `tools/` | Python: `tts.py` (Piper/espeak), `transcribe.py` (Whisper), `script_captions.py`, `beats.py`, `segment.py` (Freistellung), `synth_audio.py` (eigene Musik/SFX) |
| `scripts/` | `render.sh`, `still.sh`, `qc.sh`, `fetch-gameplay.sh`, `prep-gameplay.sh`, `analyze-gameplay.sh`, `prepare-audio.sh`, `generate-sfx.sh`, `guard.sh`, `setup.sh` |
| `renders/` | Ausgaben (nicht im Git) |
| `quality-control/` | Checklisten, QC-Berichte |
| `.claude/skills/` | 15 Skills (siehe unten) |
| `.github/workflows/` | `render.yml` (Cloud-Render + Release-Download), `guard.yml` |
| `docs/` | iPhone-Workflow, Setup-Bericht, Rendering, Changelog |

## Skills (.claude/skills/)
production-pipeline · storytelling-script · video-analysis · cinematic-editing · motion-graphics · parallax-3d ·
kinetic-typography · animated-collage · camera-movement · smooth-transitions · sound-design · audio-sync ·
auto-captions · rendering · quality-control

## Cloud-Sandbox: bekannte Einschränkungen (Stand 2026-12-02, getestet)
- **Blockiert**: `remotion.media` (Remotion-Chrome-Download) → render.sh nutzt `/opt/pw-browsers/chromium_headless_shell-*/…/chrome-headless-shell`.
- Umgebung **`ai-video-studio`** erlaubt huggingface.co + CDN (us/eu.aws.cdn.hf.co, xethub) → Whisper & Piper laufen lokal. In der Default-Umgebung blockiert → espeak + Skript-Timing als Fallback (automatisch in prepare-audio.sh).
- **Blockiert**: `github.com` Downloads/Clone fremder Repos; `api.github.com` (REST) geht; Actions-API über Proxy gesperrt (Runs nicht von hier steuerbar).
- **Erreichbar**: npm, PyPI, Ubuntu-apt.
- Git-Push erfordert installierte Claude GitHub App für das Repo.
- Whisper: immer `--script <vo.txt>` (eigenes VO) bzw. `--vocab "Namen"` nutzen – roh verhört es Anglizismen ("Voiceover" → "Wojki Hova").
- PyAV ≥16 bricht faster-whispers Decoder → transcribe.py dekodiert selbst per FFmpeg (nicht zurückbauen).
- `gh release download` nutzt GraphQL → in Claude-Sitzungen gesperrt. Immer `scripts/fetch-gameplay.sh` (REST) verwenden.
- PNG-Stills von FFmpeg enthalten gAMA 0.51 → Chrome rendert sie dunkler als Video. Immer `mogrify -strip` (siehe prepare.sh).
- Gleiches Bild am Anfang/Ende (Loop) nie über zwei Pfade (Video vs. PNG) rendern → `<Freeze>` desselben Clips.
- Kein GPU; 4 CPU-Kerne, ~15 GB RAM → ~20 s Renderzeit pro Videosekunde.

## Kreative Leitlinien (Kurzform)
Netflix-Doku-Look, futuristische Motion Graphics, Tiefe durch Parallax, dynamische Typo, flüssige Übergänge mit Sound,
sprach-/beat-synchrone Animation, Hook in den ersten 3 s, visueller Wechsel ≤3 s, Safe Zones beachten, nie linear animieren.
Details in den Skills. Projekt-spezifisches in `projects/<name>/brief.md`.

## Lizenz-Hinweis
Remotion ist kostenlos für Einzelpersonen und Firmen bis 3 Mitarbeitende; größere Firmen brauchen eine Remotion-Firmenlizenz.
