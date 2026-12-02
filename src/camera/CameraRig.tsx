import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';
import {EASE, tween} from '../animations/easings';

export type CameraMove = {
  /** Start/end zoom (1 = no zoom). */
  zoom?: [number, number];
  /** Start/end pan in px. */
  x?: [number, number];
  y?: [number, number];
  /** Start/end roll in degrees (dutch angle). */
  rotate?: [number, number];
  /** Organic handheld shake amplitude in px (0 = locked off). */
  shake?: number;
  easing?: (t: number) => number;
};

/**
 * Virtual camera: wraps a scene and applies push-in / pan / roll / handheld drift.
 * Animate the whole frame instead of individual elements to get "real camera" feel.
 */
export const CameraRig: React.FC<React.PropsWithChildren<CameraMove & {durationInFrames?: number}>> = ({
  children,
  zoom = [1, 1],
  x = [0, 0],
  y = [0, 0],
  rotate = [0, 0],
  shake = 0,
  easing = EASE.cinematic,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const end = durationInFrames ?? d;
  const t = (a: [number, number]) => tween(frame, [0, end], a, easing);
  const sx = shake ? noise2D('cam-x', frame / 45, 0) * shake : 0;
  const sy = shake ? noise2D('cam-y', 0, frame / 45) * shake : 0;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${t(x) + sx}px, ${t(y) + sy}px) scale(${t(zoom)}) rotate(${t(rotate)}deg)`,
        transformOrigin: '50% 50%',
        willChange: 'transform',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
