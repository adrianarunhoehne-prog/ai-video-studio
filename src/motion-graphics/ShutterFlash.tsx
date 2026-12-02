import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

/** Camera flash: instant white peak at `at`, exponential falloff. Combine with sfx/shutter.wav. */
export const ShutterFlash: React.FC<{at: number; decay?: number; peak?: number; rampIn?: number}> = ({at, decay = 6, peak = 1, rampIn = 0}) => {
  const frame = useCurrentFrame();
  let o = 0;
  if (rampIn > 0 && frame >= at - rampIn && frame < at) o = interpolate(frame, [at - rampIn, at], [0, peak]);
  else if (frame >= at) o = peak * Math.exp(-(frame - at) / decay);
  if (o < 0.01) return null;
  return <AbsoluteFill style={{background: '#fff', opacity: o, pointerEvents: 'none'}} />;
};
