import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, TYPE} from '../theme/tokens';
import {springIn} from '../animations/easings';

/** Words appear one by one on a beat grid (beat-synced kinetic typography). */
export const WordPop: React.FC<{
  words: string[];
  /** Frame at which each word lands (e.g. from beat detection or VO word timestamps). */
  at: number[];
  size?: number;
  highlight?: number[];
}> = ({words, at, size = 110, highlight = []}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 0.25em', fontFamily: TYPE.display, fontSize: size, textTransform: 'uppercase', lineHeight: 1}}>
      {words.map((w, i) => {
        const s = springIn(frame, fps, at[i] ?? 0, 'punch');
        return (
          <span key={i} style={{display: 'inline-block', transform: `scale(${0.6 + 0.4 * s}) translateY(${(1 - s) * 40}px)`, opacity: s, color: highlight.includes(i) ? COLORS.accent : COLORS.paper}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};
