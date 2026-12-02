import React from 'react';
import {interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, TYPE} from '../theme/tokens';

/** SlamText – word crashes in from oversized scale with overshoot, shake and RGB split. */
export const SlamText: React.FC<{text: string; at: number; size?: number; color?: string; exitAt?: number; font?: string; letterSpacing?: string}> = ({text, at, size = 200, color = COLORS.paper, exitAt, font = TYPE.display, letterSpacing = '0.02em'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at) return null;
  const s = spring({frame: frame - at, fps, config: {damping: 11, stiffness: 220, mass: 0.6}});
  const scale = interpolate(s, [0, 1], [3.2, 1]);
  const since = frame - at;
  const shake = since < 10 ? (random(`sl${frame}`) - 0.5) * 24 * Math.exp(-since / 3) : 0;
  const split = since < 12 ? 14 * Math.exp(-since / 4) : 0;
  const exit = exitAt !== undefined ? interpolate(frame, [exitAt, exitAt + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const style: React.CSSProperties = {fontFamily: font, fontSize: size, lineHeight: 1, textTransform: 'uppercase', letterSpacing, whiteSpace: 'nowrap'};
  return (
    <div style={{position: 'relative', transform: `translate(${shake}px, ${-exit * 80}px) scale(${scale * (1 - exit * 0.2)})`, opacity: Math.min(1, s * 2) * (1 - exit)}}>
      {split > 0.5 ? (
        <>
          <div style={{...style, position: 'absolute', left: -split, top: 0, color: '#ff2a55', mixBlendMode: 'screen', opacity: 0.8}}>{text}</div>
          <div style={{...style, position: 'absolute', left: split, top: 0, color: '#22e6ff', mixBlendMode: 'screen', opacity: 0.8}}>{text}</div>
        </>
      ) : null}
      <div style={{...style, color, position: 'relative', textShadow: '0 12px 40px rgba(0,0,0,0.6)'}}>{text}</div>
    </div>
  );
};
