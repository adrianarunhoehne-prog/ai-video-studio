import React from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame, Easing} from 'remotion';

/**
 * LayerSplit – separates a still into foreground cut-out + background plate and pulls them apart
 * in 2.5D (fg forward/left, bg back/right/desaturated), with a glowing rim on the subject.
 * Needs tools/segment.py output: <name>.png (full), <name>.fg.png (RGBA), <name>.bg.png (clean plate).
 * progress 0 → layers aligned (looks like the original photo), 1 → fully separated.
 */
export const LayerSplit: React.FC<{
  full: string;
  fg: string;
  bg: string;
  start: number;
  duration?: number;
  size: number; // rendered square size in px
  fgShift?: [number, number]; // px at progress 1
  bgShift?: [number, number];
  fgScale?: number;
  bgScale?: number;
  rim?: string;
  /** how much the background is desaturated/darkened/blurred at progress 1 (0–1) */
  bgDim?: number;
}> = ({full, fg, bg, start, duration = 24, size, fgShift = [-60, 30], bgShift = [70, -40], fgScale = 1.12, bgScale = 0.9, rim = 'rgba(255,255,255,0.9)', bgDim = 0.45}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + duration], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const fullOpacity = interpolate(frame, [start, start + 3], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const base: React.CSSProperties = {position: 'absolute', width: size, height: size, left: 0, top: 0};
  return (
    <AbsoluteFill style={{width: size, height: size, perspective: 1400}}>
      <Img src={bg} style={{...base, transform: `translate3d(${bgShift[0] * p}px, ${bgShift[1] * p}px, ${-200 * p}px) scale(${1 + (bgScale - 1) * p})`, filter: `saturate(${1 - bgDim * p}) brightness(${1 - bgDim * 0.6 * p}) blur(${bgDim * 6 * p}px)`}} />
      <Img
        src={fg}
        style={{
          ...base,
          transform: `translate3d(${fgShift[0] * p}px, ${fgShift[1] * p}px, ${120 * p}px) scale(${1 + (fgScale - 1) * p})`,
          filter: `drop-shadow(0 0 ${2 + 6 * p}px ${rim}) drop-shadow(0 30px 40px rgba(0,0,0,${0.6 * p}))`,
        }}
      />
      <Img src={full} style={{...base, opacity: fullOpacity}} />
    </AbsoluteFill>
  );
};
