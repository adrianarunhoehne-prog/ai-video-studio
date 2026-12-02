import React from 'react';
import {Img, interpolate, useCurrentFrame, useVideoConfig, spring, Easing} from 'remotion';
import {TYPE} from '../theme/tokens';

/**
 * Polaroid – instant photo that "develops" (overexposed → normal), flies in with spring + rotation
 * and lands on a pile. Optional handwritten-style caption in serif italic.
 */
export const Polaroid: React.FC<{
  src: string;
  at: number;
  x: number; // px centre
  y: number;
  width?: number;
  rot?: number;
  caption?: string;
  from?: [number, number]; // fly-in offset px
  objectPosition?: string;
}> = ({src, at, x, y, width = 560, rot = 0, caption, from = [0, 700], objectPosition = '30% 40%'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at) return null;
  const s = spring({frame: frame - at, fps, config: {damping: 16, stiffness: 120, mass: 0.8}});
  const develop = interpolate(frame, [at, at + 18], [1, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  const pad = width * 0.05;
  return (
    <div
      style={{
        position: 'absolute', left: x - width / 2, top: y - width * 0.6, width,
        background: '#f7f4ee', padding: `${pad}px ${pad}px ${pad * 3.4}px`,
        boxShadow: '0 40px 80px rgba(0,0,0,0.55), 0 6px 14px rgba(0,0,0,0.35)',
        transform: `translate(${from[0] * (1 - s)}px, ${from[1] * (1 - s)}px) rotate(${rot * s + (1 - s) * rot * 3}deg) scale(${0.85 + 0.15 * s})`,
      }}
    >
      <div style={{position: 'relative', width: '100%', aspectRatio: '1 / 1', overflow: 'hidden', background: '#111'}}>
        <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition, filter: `brightness(${1 + develop * 1.6}) saturate(${1 - develop * 0.7}) contrast(${1 - develop * 0.3}) sepia(0.12)`}} />
      </div>
      {caption ? (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: pad * 0.9, textAlign: 'center', fontFamily: TYPE.serif, fontStyle: 'italic', fontSize: width * 0.075, color: '#2a2622', opacity: interpolate(frame, [at + 10, at + 22], [0, 1], {extrapolateRight: 'clamp'})}}>
          {caption}
        </div>
      ) : null}
    </div>
  );
};
