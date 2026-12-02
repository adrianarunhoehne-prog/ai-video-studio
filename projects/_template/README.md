# Neues Projekt anlegen
1. `cp -r projects/_template projects/<name>` und `brief.md` ausfüllen.
2. Episode: `episodes/ep01.json` (Schema: `src/templates/DocShort.tsx`), `ep01.vo.txt`, optional `ep01.shotlist.md`.
3. In `src/Root.tsx` registrieren (siehe Gta6Ep01) und rendern (Skill `production-pipeline`).
