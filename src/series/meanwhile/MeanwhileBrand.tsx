import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {COLORS, TYPE} from '../../theme/tokens';

/**
 * Series identity "GTA: MEANWHILE…" – own typographic mark (no Rockstar logo styling).
 * Reuse in every episode: <MeanwhileBrand at={…} episode="001" />
 */
export const MeanwhileBrand: React.FC<{at: number; episode?: string; exitAt?: number; scale?: number}> = ({at, episode, exitAt, scale = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < at) return null;
  const s = spring({frame: frame - at, fps, config: {damping: 14, stiffness: 160, mass: 0.7}});
  const wipe = interpolate(frame, [at + 2, at + 14], [0, 100], {extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const dots = Math.min(3, Math.max(0, Math.floor((frame - at - 10) / 4)));
  const exit = exitAt !== undefined ? interpolate(frame, [exitAt, exitAt + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * scale, transform: `scale(${(0.9 + 0.1 * s) * scale})`, opacity: s * (1 - exit), filter: `blur(${exit * 10}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{background: COLORS.accent, color: COLORS.ink, fontFamily: TYPE.mono, fontWeight: 700, fontSize: 44, letterSpacing: 6, padding: '4px 16px', transform: `scaleX(${s})`}}>GTA:</div>
        <div style={{fontFamily: TYPE.display, fontSize: 150, lineHeight: 1, color: COLORS.paper, letterSpacing: '0.03em', clipPath: `inset(0 ${100 - wipe}% 0 0)`, textShadow: '0 10px 40px rgba(0,0,0,0.6)'}}>
          MEANWHILE<span style={{color: COLORS.accent2}}>{'.'.repeat(dots)}</span><span style={{opacity: 0}}>{'.'.repeat(3 - dots)}</span>
        </div>
      </div>
      <div style={{width: `${wipe}%`, maxWidth: 760, height: 4, background: `linear-gradient(90deg, ${COLORS.accent}, ${COLORS.accent2})`}} />
      {episode ? <div style={{fontFamily: TYPE.mono, fontSize: 30, letterSpacing: 10, color: COLORS.paper, opacity: interpolate(frame, [at + 12, at + 20], [0, 0.85], {extrapolateRight: 'clamp'})}}>EPISODE {episode}</div> : null}
    </div>
  );
};

/** Small chapter chip: "STORY A" / "STORY B". */
export const StoryTag: React.FC<{label: string; at: number; color?: string; exitAt?: number; align?: 'left' | 'right'}> = ({label, at, color = COLORS.paper, exitAt, align = 'left'}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = interpolate(frame, [at, at + 8], [0, 1], {extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const exit = exitAt !== undefined ? interpolate(frame, [exitAt, exitAt + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontFamily: TYPE.mono, fontWeight: 700, fontSize: 32, letterSpacing: 6, color, opacity: p * exit, transform: `translateX(${(1 - p) * (align === 'left' ? -30 : 30)}px)`, background: 'rgba(5,6,10,0.55)', padding: '8px 16px', borderLeft: align === 'left' ? `6px solid ${color}` : undefined, borderRight: align === 'right' ? `6px solid ${color}` : undefined}}>
      {label}
    </div>
  );
};
