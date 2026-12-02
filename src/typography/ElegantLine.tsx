import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {COLORS, TYPE} from '../theme/tokens';

/** ElegantLine – serif (italic) text: letters fade up softly with slow tracking drift. Calm, editorial. */
export const ElegantLine: React.FC<{text: string; at: number; size?: number; color?: string; italic?: boolean; stagger?: number; exitAt?: number; weight?: number}> = ({text, at, size = 90, color = COLORS.paper, italic = true, stagger = 1.2, exitAt, weight = 400}) => {
  const frame = useCurrentFrame();
  const track = interpolate(frame, [at, at + 70], [0.06, 0.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const exit = exitAt !== undefined ? interpolate(frame, [exitAt, exitAt + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{fontFamily: TYPE.serif, fontStyle: italic ? 'italic' : 'normal', fontWeight: weight, fontSize: size, color, letterSpacing: `${track}em`, whiteSpace: 'pre', textShadow: '0 6px 30px rgba(0,0,0,0.55)', opacity: exit}}>
      {text.split('').map((ch, i) => {
        const p = interpolate(frame, [at + i * stagger, at + i * stagger + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        return <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 18}px)`, filter: `blur(${(1 - p) * 6}px)`}}>{ch}</span>;
      })}
    </div>
  );
};
