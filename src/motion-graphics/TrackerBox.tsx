import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {COLORS, TYPE} from '../theme/tokens';

/**
 * TrackerBox – animated HUD highlight that follows a subject via keyframes (frame-space px).
 * Corner brackets draw in, a label chip pops, optional pulse ring. Keyframes come from
 * manual frame inspection (video-analysis skill) – it marks real events only.
 */
export type TrackKey = {f: number; x: number; y: number; w: number; h: number};

export const TrackerBox: React.FC<{keys: TrackKey[]; label?: string; color?: string; start?: number; end?: number; corner?: number}> = ({
  keys, label, color = COLORS.accent, start = keys[0].f, end = keys[keys.length - 1].f, corner = 46,
}) => {
  const frame = useCurrentFrame();
  if (frame < start || frame > end + 6) return null;
  const fs = keys.map((k) => k.f);
  const o = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const, easing: Easing.bezier(0.45, 0, 0.55, 1)};
  const v = (sel: (k: TrackKey) => number) => (keys.length > 1 ? interpolate(frame, fs, keys.map(sel), o) : sel(keys[0]));
  const x = v((k) => k.x), y = v((k) => k.y), w = v((k) => k.w), h = v((k) => k.h);
  const inP = interpolate(frame, [start, start + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const outP = interpolate(frame, [end, end + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const grow = 1.25 - 0.25 * inP; // brackets snap inwards
  const W = w * grow, H = h * grow, X = x - W / 2, Y = y - H / 2;
  const c = corner * inP;
  const line = (st: React.CSSProperties) => <div style={{position: 'absolute', background: color, boxShadow: `0 0 12px ${color}`, ...st}} />;
  const t = 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: outP}}>
      <div style={{position: 'absolute', left: X, top: Y, width: W, height: H}}>
        {line({left: 0, top: 0, width: c, height: t})}{line({left: 0, top: 0, width: t, height: c})}
        {line({right: 0, top: 0, width: c, height: t})}{line({right: 0, top: 0, width: t, height: c})}
        {line({left: 0, bottom: 0, width: c, height: t})}{line({left: 0, bottom: 0, width: t, height: c})}
        {line({right: 0, bottom: 0, width: c, height: t})}{line({right: 0, bottom: 0, width: t, height: c})}
        {label ? (
          <div style={{position: 'absolute', left: 0, top: -64, transform: `scaleX(${inP})`, transformOrigin: 'left', background: color, color: COLORS.ink, fontFamily: TYPE.mono, fontWeight: 700, fontSize: 34, letterSpacing: 3, padding: '6px 14px', whiteSpace: 'nowrap'}}>
            {label}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
