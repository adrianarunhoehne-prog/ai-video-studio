# iPhone-Workflow: Gameplay hochladen → Video produzieren → MP4 herunterladen

Alles läuft über Safari, die GitHub-App und die Claude-App. Kein Computer nötig.

## A. Einmalig einrichten
1. **Claude GitHub App installieren** (sonst kann Claude nichts dauerhaft speichern):
   Safari → https://github.com/apps/claude/installations/select_target → dein Konto → *Only select repositories* → `ai-video-studio` → **Install**.
   Danach https://claude.ai/connect-github öffnen und GitHub verbinden (falls noch nicht verbunden).
2. **Sichtbarkeit entscheiden**: Das Repository ist aktuell **öffentlich** → hochgeladene Gameplay-Clips und Renders im Release sind für jeden sichtbar.
   Privat stellen: GitHub → Repository → Settings → General → ganz unten *Change visibility*.
   (Öffentlich = unbegrenzte kostenlose Actions-Minuten; privat = 2.000 kostenlose Minuten/Monat, reicht für viele Shorts.)

## B. Gameplay von der PS5 aufs iPhone
- PS5: Clip aufnehmen (Create-Taste). In der **PlayStation App** → Spielaufnahmen → Clip auf das iPhone laden (landet in Fotos).
- Optional kürzen in der Fotos-App (spart Upload-Zeit). Max. **2 GB pro Datei**.

## C. Gameplay hochladen (GitHub Release „gameplay“)
1. Safari öffnen: **https://github.com/adrianarunhoehne-prog/ai-video-studio/releases**
   - Erstes Mal: https://github.com/adrianarunhoehne-prog/ai-video-studio/releases/new?tag=gameplay&title=Gameplay
   - Später: Release „Gameplay“ öffnen → Stift-Symbol (*Edit*).
   - Tipp: Falls Knöpfe fehlen → in Safari „aA“ → *Desktop-Website anfordern*.
2. Unten auf **„Attach binaries…“** tippen → *Fotomediathek* → Clip wählen. Warten, bis der Upload fertig ist.
3. Dateiname: kurz, ohne Leerzeichen (z. B. `gta6-verfolgung-01.mp4`). Umbenennen geht nach dem Upload über das Stift-Symbol.
4. **Publish release** bzw. **Update release** tippen.
5. In der Claude-App schreiben: *„Neues Gameplay im Release: gta6-verfolgung-01.mp4 – bitte analysieren.“*
   Claude lädt es mit `scripts/fetch-gameplay.sh`, wandelt es um (H.264/30 fps/SDR) und analysiert es.

Die Clips landen **nicht** im Git-Verlauf (`public/gameplay/` ist ausgeschlossen).

## D. Fertige Videos herunterladen – 3 Wege
1. **Direkt in der Claude-App (am einfachsten)**: Claude schickt das MP4 als Datei in den Chat → antippen → Teilen-Symbol → **„Video sichern“** → liegt in Fotos.
2. **Release „renders“ (GitHub Actions)**: Safari → https://github.com/adrianarunhoehne-prog/ai-video-studio/releases/tag/renders → MP4 antippen → spielt ab → Teilen → *In Fotos sichern* (oder *Laden* → Dateien-App → Teilen → Video sichern).
3. **Actions-Artefakt (Backup, 30 Tage)**: GitHub → Actions → Lauf „Render video“ → unten *Artifacts* → ZIP laden → in der Dateien-App antippen (entpackt automatisch).

## E. Rendering in der Cloud auslösen
- **Automatisch**: Claude trägt Jobs in `render-queue.json` ein und pusht → GitHub Actions rendert → Release „renders“.
- **Manuell**: Safari → https://github.com/adrianarunhoehne-prog/ai-video-studio/actions → *Render video* → *Run workflow* → Composition (z. B. `Gta6Ep01`) und optional Props-Datei → *Run*.
  (Der manuelle Knopf erscheint erst, wenn der Workflow im Standard-Branch liegt.)
- Dauer: gemessen 4:50 min für zwei kurze Videos inkl. Installation, KI-Stimme und Untertiteln. Die Run-Zusammenfassung enthält die Download-Links und den QC-Bericht.
- Zu jedem Video liegt im Release eine `…pipeline.txt` (welche Stimme, welche Untertitel-Methode, QC-Ergebnis).
