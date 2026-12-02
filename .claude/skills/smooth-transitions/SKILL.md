---
name: smooth-transitions
description: Creative, fluid transitions between scenes – zoom-through, whip pan, wipes, match cuts, light flashes, with matching SFX. Use for "Übergang", "Transition", scene changes, match cut.
---

# Flüssige Übergänge

## Bibliothek (src/transitions/)
| Name (`transition` im JSON) | Datei | Einsatz |
|---|---|---|
| `zoomThrough` | zoomThrough.tsx | Standard-Impact: Reinzoomen + Blur + Lichtblitz |
| `whipLeft` / `whipUp` | whipPan.tsx | schneller Themenwechsel, Energie |
| `fade` | @remotion/transitions | ruhige Momente, Outro |
| `slide` | @remotion/transitions | Listen, Kapitel |
| `wipe` | @remotion/transitions | Vorher/Nachher |
| `cut` | – | harter Schnitt (oft die beste Wahl!) |
Dauer global `transitionFrames` (Standard 16 = 0,53 s).

## Regeln
- Max. 1 auffälliger Übergang pro 3 Szenen; dazwischen harte Schnitte auf Beat.
- Jeder auffällige Übergang hat Sound: `whoosh.wav` ~0,4 s VOR dem Höhepunkt, `impact.wav` auf dem Blitz.
- Match Cut: gleiche Form/Position/Bewegung in beiden Szenen (z. B. Rad → Lenkrad) – mit `cut`.
- Neuer Übergang: `TransitionPresentation` nach Vorbild `zoomThrough.tsx`, in `index.ts` exportieren und im Schema-Enum von `DocShort.tsx` ergänzen.
