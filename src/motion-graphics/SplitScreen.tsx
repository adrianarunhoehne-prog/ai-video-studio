import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {COLORS} from '../theme/tokens';

/**
 * SplitScreen – two panels (top/bottom) slide in from opposite sides; the seam is a slanted,
 * glowing divider that draws across. Children receive the full frame; panel clipping is done here.
 * angle = slant of the seam in px (difference between left and right edge height).
 */
export const SplitScreen: React.FC<{
  top: React.ReactNode;
  bottom: React.ReactNode;
  start?: number;
  duration?: number;
  seamY?: number; // px, seam centre
  slant?: number; // px
  color?: string;
}> = ({top, bottom, start = 0, duration = 14, seamY = 960, slant = 140, color = COLORS.accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + duration], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const yl = seamY - slant / 2, yr = seamY + slant / 2;
  const topClip = `polygon(0 0, 100% 0, 100% ${yr}px, 0 ${yl}px)`;
  const botClip = `polygon(0 ${yl}px, 100% ${yr}px, 100% 100%, 0 100%)`;
  const line = interpolate(frame, [start + 4, start + duration + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1)});
  const len = Math.hypot(1080, slant);
  const ang = (Math.atan2(slant, 1080) * 180) / Math.PI;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: botClip, transform: `translateX(${(1 - p) * 1080}px)`}}>{bottom}</AbsoluteFill>
      <AbsoluteFill style={{clipPath: topClip, transform: `translateX(${(p - 1) * 1080}px)`}}>{top}</AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: yl - 4, width: len * line, height: 8, background: color, boxShadow: `0 0 24px ${color}, 0 0 60px ${color}`, transformOrigin: '0 50%', transform: `rotate(${ang}deg)`}} />
    </AbsoluteFill>
  );
};
