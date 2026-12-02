import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, TYPE} from '../theme/tokens';
import {EASE, tween} from '../animations/easings';

/** A line of text revealed by a horizontal wipe mask, with a sliding accent bar. */
export const MaskedLine: React.FC<{
  text: string;
  delay?: number;
  duration?: number;
  size?: number;
  color?: string;
  bar?: string;
  font?: string;
  weight?: number;
}> = ({text, delay = 0, duration = 18, size = 44, color = COLORS.paper, bar = COLORS.accent, font = TYPE.text, weight = 600}) => {
  const frame = useCurrentFrame();
  const reveal = tween(frame, [delay, delay + duration], [0, 100], EASE.outExpo);
  const barX = tween(frame, [delay, delay + duration * 1.6], [0, 101], EASE.outExpo);
  return (
    <div style={{position: 'relative', display: 'inline-block', padding: '6px 14px'}}>
      <div
        style={{
          fontFamily: font,
          fontWeight: weight,
          fontSize: size,
          color,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          clipPath: `inset(0 ${100 - reveal}% 0 0)`,
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${barX}%`,
          width: barX > 0 && barX < 100 ? 10 : 0,
          background: bar,
        }}
      />
    </div>
  );
};
