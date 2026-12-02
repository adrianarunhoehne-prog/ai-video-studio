import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {springIn} from '../animations/easings';

export type CollageItem = {src: string; x: number; y: number; w: number; rot?: number; delay?: number; depth?: number};

/**
 * Animated paper-cut collage: cards fly in with spring + rotation, then drift by depth.
 * x/y/w are in % of the frame. Use stills from gameplay (scripts/analyze-gameplay.sh extracts them).
 */
export const Collage: React.FC<{items: CollageItem[]; border?: string}> = ({items, border = '#F4F1EA'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      {items.map((it, i) => {
        const s = springIn(frame, fps, it.delay ?? i * 4, 'punch');
        const drift = (frame / fps) * 10 * (it.depth ?? 0.5);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${it.x}%`,
              top: `${it.y}%`,
              width: `${it.w}%`,
              transform: `translate(-50%, -50%) translateY(${(1 - s) * 400 - drift}px) rotate(${(it.rot ?? 0) * s + (1 - s) * 25}deg) scale(${0.7 + 0.3 * s})`,
              opacity: s,
              border: `14px solid ${border}`,
              boxShadow: '0 30px 60px rgba(0,0,0,0.55)',
            }}
          >
            <Img src={it.src} style={{width: '100%', display: 'block'}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
