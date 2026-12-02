---
name: storytelling-script
description: Write hooks, scripts, voiceover text and shotlists for short-form documentary videos (TikTok/Reels/Shorts). Use for "Skript", "Hook", "Storytelling", "Voiceover-Text", "Shotlist", script writing in German.
---

# Storytelling & Skripterstellung

## Struktur eines 30–60 s Shorts
| Phase | Zeit | Zweck |
|---|---|---|
| Hook | 0–3 s | Neugier/Widerspruch/Versprechen. Bild + Text + Ton gleichzeitig. |
| Kontext | 3–8 s | Warum das wichtig ist (1 Satz). |
| Eskalation | 8–40 s | 3 Beats, jeder mit neuer Info + neuem Visual. Mini-Cliffhanger zwischen Beats ("Aber das ist nicht alles…"). |
| Payoff | letzte 5–10 s | Auflösung, stärkstes Bild. |
| CTA/Loop | letzte 2 s | Folgen / Teil 2 – idealerweise Loop zurück zum Hook. |

## Hook-Formeln (immer 3 Varianten schreiben, beste wählen)
- **Widerspruch**: "Alle denken X. Falsch."
- **Konkretes Detail**: "Dieses eine Detail in GTA 6 verrät…"
- **Zahl/Superlativ**: "4 Jahre Entwicklung für diese 3 Sekunden."
- **Frage mit Lücke**: "Warum fährt hier niemand bei Rot?"
- **Ergebnis zuerst**: Zeige das spektakulärste Bild, dann "So kam es dazu."

## Sprechtext-Regeln (für TTS und echte Stimme)
- Kurze Sätze (≤12 Wörter), aktive Verben, Präsens. Eine Zeile = ein Satz in `<ep>.vo.txt`.
- Zahlen ausschreiben, wenn TTS sie falsch liest ("zweitausendsechsundzwanzig").
- ~2,6 Wörter/Sekunde Deutsch → 45 s ≈ 115 Wörter.
- Jede Behauptung über Spiele/Fakten: nur Belegbares oder klar als Gerücht/Spekulation markieren.

## Shotlist-Format (`projects/<p>/episodes/<ep>.shotlist.md`)
`| # | Zeit | VO-Satz | Visual (Szenentyp + Quelle) | Text on Screen | SFX/Musik | Übergang |`
Daraus wird 1:1 das Episode-JSON gebaut.

## Qualitätscheck
- Kommt im ersten Satz ein konkretes, visuelles Versprechen?
- Wechselt das Bild spätestens alle 3 s?
- Gibt es einen Grund, bis zum Ende zu schauen?
