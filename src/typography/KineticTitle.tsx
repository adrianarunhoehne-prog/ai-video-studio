import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, TYPE} from '../theme/tokens';
import {EASE, springIn, tween} from '../animations/easings';

/**
 * Letter-by-letter cinematic title: each glyph rises out of a mask with blur-to-sharp,
 * tracking slowly tightens (classic trailer feel).
 */
export const KineticTitle: React.FC<{
  text: string;
  delay?: number;
  stagger?: number;
  size?: number;
  color?: string;
  font?: string;
  trackingFrom?: number;
  trackingTo?: number;
  exitAt?: number;
}> = ({
  text,
  delay = 0,
  stagger = 2,
  size = 180,
  color = COLORS.paper,
  font = TYPE.display,
  trackingFrom = 0.35,
  trackingTo = 0.04,
  exitAt,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tracking = tween(frame, [delay, delay + 60], [trackingFrom, trackingTo], EASE.outExpo);
  const exit = exitAt !== undefined ? tween(frame, [exitAt, exitAt + 12], [0, 1], EASE.inExpo) : 0;
  return (
    <div
      style={{
        fontFamily: font,
        fontSize: size,
        lineHeight: 0.95,
        color,
        letterSpacing: `${tracking}em`,
        textTransform: 'uppercase',
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        textAlign: 'center',
      }}
    >
      {text.split('').map((ch, i) => {
        const s = springIn(frame, fps, delay + i * stagger, 'snappy');
        const y = (1 - s) * size * 0.9 - exit * size * 0.6;
        const blur = (1 - s) * 18 + exit * 12;
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingTop: '0.22em', marginTop: '-0.22em', paddingBottom: '0.08em', marginBottom: '-0.08em'}}>
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${y}px)`,
                filter: `blur(${blur}px)`,
                opacity: Math.min(1, s * 1.4) * (1 - exit),
                whiteSpace: 'pre',
              }}
            >
              {ch}
            </span>
          </span>
        );
      })}
    </div>
  );
};
