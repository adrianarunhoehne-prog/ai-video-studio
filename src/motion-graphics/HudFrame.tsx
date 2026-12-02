import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, SAFE, TYPE} from '../theme/tokens';
import {springIn, tween} from '../animations/easings';

/** Futuristic HUD corners + data readout. Good for tech/explainer overlays on gameplay. */
export const HudFrame: React.FC<{label?: string; color?: string; delay?: number}> = ({
  label = 'REC',
  color = COLORS.accent2,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = springIn(frame, fps, delay);
  const len = 90 * s;
  const corner = (style: React.CSSProperties, rot: number) => (
    <div style={{position: 'absolute', width: len, height: len, ...style, transform: `rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', top: 0, left: 0, width: '100%', height: 4, background: color}} />
      <div style={{position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: color}} />
    </div>
  );
  const blink = Math.floor(frame / 15) % 2 === 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: tween(frame, [delay, delay + 10], [0, 1])}}>
      {corner({top: SAFE.top - 40, left: SAFE.side}, 0)}
      {corner({top: SAFE.top - 40, right: SAFE.side}, 90)}
      {corner({bottom: SAFE.bottom - 40, right: SAFE.side}, 180)}
      {corner({bottom: SAFE.bottom - 40, left: SAFE.side}, 270)}
      <div
        style={{
          position: 'absolute',
          top: SAFE.top - 10,
          left: SAFE.side + 30,
          fontFamily: TYPE.mono,
          fontSize: 30,
          letterSpacing: 4,
          color,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <span style={{width: 18, height: 18, borderRadius: 9, background: COLORS.accent, opacity: blink ? 1 : 0.2}} />
        {label}
      </div>
    </AbsoluteFill>
  );
};
