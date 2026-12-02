import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from '../theme/tokens';

/** Infinite futuristic floor grid in 3D perspective (synthwave / HUD). */
export const PerspectiveGrid: React.FC<{color?: string; speed?: number; opacity?: number; horizon?: number}> = ({
  color = COLORS.accent2,
  speed = 4,
  opacity = 0.35,
  horizon = 58,
}) => {
  const frame = useCurrentFrame();
  const offset = (frame * speed) % 120;
  return (
    <AbsoluteFill style={{perspective: 900, overflow: 'hidden', opacity}}>
      <div
        style={{
          position: 'absolute',
          left: '-50%',
          width: '200%',
          top: `${horizon}%`,
          height: '120%',
          transformOrigin: '50% 0%',
          transform: 'rotateX(72deg)',
          backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`,
          backgroundSize: '120px 120px',
          backgroundPosition: `0px ${offset}px`,
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 70%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 25%, black 70%, transparent 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
