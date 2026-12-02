import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, tween} from '../animations/easings';

/** Diagonal anamorphic light sweep – for reveals and transition accents. */
export const LightSweep: React.FC<{start: number; duration?: number; color?: string; angle?: number}> = ({
  start,
  duration = 24,
  color = 'rgba(255,255,255,0.22)',
  angle = 115,
}) => {
  const frame = useCurrentFrame();
  const p = tween(frame, [start, start + duration], [-60, 160], EASE.inExpo);
  const visible = frame >= start && frame <= start + duration;
  if (!visible) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        background: `linear-gradient(${angle}deg, transparent ${p - 7}%, ${color} ${p}%, transparent ${p + 7}%)`,
        filter: 'blur(8px)',
      }}
    />
  );
};

/** Floating dust / bokeh particles at a given depth. */
export const Particles: React.FC<{count?: number; seed?: string; color?: string; size?: number; drift?: number}> = ({
  count = 40,
  seed = 'p',
  color = 'rgba(255,255,255,0.6)',
  size = 6,
  drift = 1,
}) => {
  const frame = useCurrentFrame();
  const items = new Array(count).fill(0).map((_, i) => {
    const rx = (Math.sin(i * 91.7 + seed.length) * 0.5 + 0.5) * 100;
    const ry = (Math.cos(i * 37.3 + seed.length * 3) * 0.5 + 0.5) * 100;
    const s = size * (0.4 + ((i * 13) % 10) / 10);
    const y = (ry - frame * 0.08 * drift * (1 + (i % 5) / 5) + 200) % 110 - 5;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: `${rx}%`,
          top: `${y}%`,
          width: s,
          height: s,
          borderRadius: '50%',
          background: color,
          filter: `blur(${s / 3}px)`,
          opacity: 0.25 + ((i * 7) % 10) / 15,
        }}
      />
    );
  });
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{items}</AbsoluteFill>;
};
