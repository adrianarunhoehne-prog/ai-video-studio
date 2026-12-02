import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {COLORS} from '../theme/tokens';

/** Animated, noise-driven light orbs on a deep background ("living" backdrop). */
export const GradientField: React.FC<{
  colors?: string[];
  base?: string;
  speed?: number;
  intensity?: number;
}> = ({colors = [COLORS.violet, COLORS.accent, COLORS.accent2], base = COLORS.ink, speed = 1, intensity = 0.55}) => {
  const frame = useCurrentFrame();
  const orbs = colors.map((c, i) => {
    const t = (frame * speed) / 120;
    const x = 50 + noise2D(`ox${i}`, t, i) * 38;
    const y = 50 + noise2D(`oy${i}`, i, t) * 42;
    const r = 55 + noise2D(`or${i}`, t * 0.5, i * 3) * 15;
    return `radial-gradient(circle at ${x}% ${y}%, ${c} 0%, transparent ${r}%)`;
  });
  return (
    <AbsoluteFill style={{background: base}}>
      <AbsoluteFill style={{background: orbs.join(','), opacity: intensity, filter: 'blur(60px)'}} />
    </AbsoluteFill>
  );
};
