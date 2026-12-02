import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';

/**
 * ImpactFrame – exaggerated hit accent for comedic/action beats: 1–2 frame white/invert flash,
 * radial speed lines and a decaying screen shake applied to children.
 */
export const ImpactFrame: React.FC<React.PropsWithChildren<{at: number[]; strength?: number; cx?: number; cy?: number; color?: string}>> = ({children, at, strength = 1, cx = 50, cy = 45, color = '#fff'}) => {
  const frame = useCurrentFrame();
  const since = Math.min(...at.map((a) => (frame >= a ? frame - a : 999)));
  const active = since < 999;
  const decay = active ? Math.exp(-since / 4) : 0;
  const shakeX = active ? (random(`sx${frame}`) - 0.5) * 50 * strength * decay : 0;
  const shakeY = active ? (random(`sy${frame}`) - 0.5) * 40 * strength * decay : 0;
  const flash = active && since <= 1 ? (since === 0 ? 0.85 : 0.35) : 0;
  const lines = active && since < 7;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + 0.06 * decay * strength})`}}>{children}</AbsoluteFill>
      {lines ? (
        <AbsoluteFill style={{opacity: interpolate(since, [0, 7], [0.9, 0]), pointerEvents: 'none'}}>
          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            {new Array(28).fill(0).map((_, i) => {
              const a = (i / 28) * Math.PI * 2 + random(`a${i}`) * 0.2;
              const r1 = 18 + random(`r${i}`) * 10 + since * 2, r2 = 80;
              return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1 * 0.56} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2 * 0.56} stroke={color} strokeWidth={0.25 + random(`w${i}`) * 0.5} />;
            })}
          </svg>
        </AbsoluteFill>
      ) : null}
      {flash ? <AbsoluteFill style={{background: color, opacity: flash, mixBlendMode: 'screen'}} /> : null}
    </AbsoluteFill>
  );
};
