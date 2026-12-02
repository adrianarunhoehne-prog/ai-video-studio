import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, tween} from '../animations/easings';

/**
 * 2.5D parallax layer. depth 0 = far background (moves least), 1 = foreground (moves most).
 * Combine several layers (bg plate, subject cut-out, foreground particles, text) for
 * a 3D-parallax "photo come alive" effect.
 */
export const ParallaxLayer: React.FC<
  React.PropsWithChildren<{
    depth: number;
    travelX?: number;
    travelY?: number;
    zoomRange?: number;
    style?: React.CSSProperties;
  }>
> = ({children, depth, travelX = 120, travelY = 0, zoomRange = 0.12, style}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = tween(frame, [0, durationInFrames], [0, 1], EASE.sine);
  const x = (p - 0.5) * travelX * depth;
  const y = (p - 0.5) * travelY * depth;
  const s = 1 + zoomRange * depth * p;
  return (
    <AbsoluteFill style={{transform: `translate3d(${x}px, ${y}px, 0) scale(${s})`, ...style}}>
      {children}
    </AbsoluteFill>
  );
};
