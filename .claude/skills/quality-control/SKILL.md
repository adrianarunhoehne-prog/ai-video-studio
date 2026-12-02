---
name: quality-control
description: Technical and creative quality control of rendered videos – automated ffprobe/ffmpeg checks plus visual checklist (hook, safe zones, readability, sync). Use for "Qualitätskontrolle", "QC", "prüfen", before delivering any video.
---

# Qualitätskontrolle

## 1. Technisch (automatisch)
`bash scripts/qc.sh renders/<file>.mp4 [erwartete_sekunden]` → `quality-control/reports/<name>.qc.txt`
Prüft: 1080×1920, H.264, yuv420p, 30 fps, AAC, Dauer, faststart, vollständige Dekodierung, Schwarzbilder ≥0,5 s, Standbilder ≥1 s, Loudness/True Peak. **Muss PASS sein.**

## 2. Visuell (Claude prüft selbst)
Kontaktabzug erzeugen und mit Read ansehen:
`ffmpeg -i <file> -vf "fps=2,scale=270:-2,tile=6x4" -frames:v 1 /scratchpad/qc-sheet.png`
Checkliste: `quality-control/checklists/release-checklist.md`.

## 3. Kritische Fragen
- **Loop:** erster vs. letzter Frame im Bildbereich vergleichen (`ssim` nach `gblur=sigma=3`, Helligkeit per ImageMagick `%[fx:mean]`).
- Helligkeit Video vs. Standbild gleich? (PNG-gAMA-Falle, siehe CLAUDE.md)
- Hook: Ist in Frame 0–90 ein starkes Bild + Text + Ton?
- Safe Zones frei? Text lesbar auf dem Handy (≥ 60 px)?
- Untertitel synchron, Namen korrekt geschrieben?
- Jede ≤3 s ein visueller Wechsel? Kein KI-Generik-Look?
- Ton: VO verständlich, keine Übersteuerung, SFX passend?

Ergebnis im QC-Bericht ergänzen; erst bei PASS + Checkliste ok ausliefern. Nie "funktioniert" behaupten ohne gerendertes und geprüftes Ergebnis.
