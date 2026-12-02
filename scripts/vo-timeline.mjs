#!/usr/bin/env node
// Prints sentence timings of a voiceover in frames – for planning scene durations.
// Usage: node scripts/vo-timeline.mjs public/voiceover/<ep>.segments.json [fps=30]
import fs from 'node:fs';
const [, , file, fpsArg] = process.argv;
const fps = Number(fpsArg ?? 30);
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const f = (ms) => Math.round((ms / 1000) * fps);
console.log(`engine=${data.engine} total=${data.durationMs}ms (${f(data.durationMs)} frames @${fps})`);
for (const [i, s] of data.segments.entries()) {
  console.log(`${String(i + 1).padStart(2)}  f${String(f(s.startMs)).padStart(4)}–${String(f(s.endMs)).padStart(4)}  (${f(s.endMs) - f(s.startMs)}f)  ${s.text}`);
}
