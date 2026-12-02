import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {createTikTokStyleCaptions, type Caption} from '@remotion/captions';
import {COLORS, SAFE, TYPE} from '../theme/tokens';

/**
 * Word-highlighted social captions from a Caption[] JSON (Whisper output converted by
 * scripts/transcribe.py → public/captions/<name>.json). Active word is coloured.
 */
export const Captions: React.FC<{captions: Caption[]; combineMs?: number; y?: number}> = ({captions, combineMs = 1200, y}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const {pages} = createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: combineMs});
  const page = pages.find((p) => ms >= p.startMs && ms < p.startMs + p.durationMs);
  if (!page) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: y ?? SAFE.bottom + 40, pointerEvents: 'none'}}>
      <div style={{maxWidth: 1080 - SAFE.side * 2 - 60, textAlign: 'center', fontFamily: TYPE.text, fontWeight: 900, fontSize: Math.round(height * 0.036), lineHeight: 1.15, textTransform: 'uppercase', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', whiteSpace: 'normal'}}>
        {page.tokens.map((t) => {
          const active = ms >= t.fromMs && ms < t.toMs;
          // Explicit word gap: plain spaces collapse next to inline-blocks and get eaten by the stroke.
          return (
            <span key={t.fromMs} style={{color: active ? COLORS.gold : COLORS.paper, display: 'inline-block', margin: '0 0.16em', transform: active ? 'scale(1.08)' : 'none'}}>
              {t.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
