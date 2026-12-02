import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Reframe – a virtual camera over a (square or landscape) source inside the 9:16 frame.
 * Keyframes define where the camera looks: x/y = focus point in % of the SOURCE, zoom = 1 → source
 * height fills the frame height ("cover"). Moves between keyframes are eased; fast moves get
 * directional motion blur automatically (whip pan feel). Use it to tell "two stories" in one shot:
 * frame the foreground, then pan to the background – without inventing anything.
 */
export type FrameKey = {f: number; x: number; y?: number; zoom?: number; rot?: number};

export const Reframe: React.FC<{
  src: string;
  isVideo?: boolean;
  keys: FrameKey[];
  /** source aspect = width / height */
  aspect?: number;
  startFrom?: number;
  muted?: boolean;
  easing?: (t: number) => number;
  blurScale?: number;
  style?: React.CSSProperties;
  filter?: string;
}> = ({src, isVideo = true, keys, aspect = 1, startFrom, muted = true, easing = Easing.bezier(0.7, 0, 0.2, 1), blurScale = 0.6, style, filter = ''}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const ks = [...keys].sort((a, b) => a.f - b.f);
  const at = (fr: number) => {
    const fs = ks.map((k) => k.f);
    const o = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const, easing};
    return {
      x: ks.length > 1 ? interpolate(fr, fs, ks.map((k) => k.x), o) : ks[0].x,
      y: ks.length > 1 ? interpolate(fr, fs, ks.map((k) => k.y ?? 50), o) : ks[0].y ?? 50,
      zoom: ks.length > 1 ? interpolate(fr, fs, ks.map((k) => k.zoom ?? 1), o) : ks[0].zoom ?? 1,
      rot: ks.length > 1 ? interpolate(fr, fs, ks.map((k) => k.rot ?? 0), o) : ks[0].rot ?? 0,
    };
  };
  const c = at(frame);
  const p = at(frame - 1);
  // rendered source size: height = frame height * zoom
  const h = height * c.zoom;
  const w = h * aspect;
  // translate so that focus point lands in frame centre, clamped to source edges
  let tx = width / 2 - (c.x / 100) * w;
  let ty = height / 2 - (c.y / 100) * h;
  tx = Math.min(0, Math.max(width - w, tx));
  ty = Math.min(0, Math.max(height - h, ty));
  // motion blur from pan speed (px/frame)
  const ph = height * p.zoom, pw = ph * aspect;
  let ptx = Math.min(0, Math.max(width - pw, width / 2 - (p.x / 100) * pw));
  const speed = Math.abs(tx - ptx);
  const blur = Math.min(40, speed * blurScale * 0.08);
  const common: React.CSSProperties = {position: 'absolute', left: tx, top: ty, width: w, height: h, objectFit: 'cover', transform: `rotate(${c.rot}deg)`, filter: `${blur > 0.5 ? `blur(${blur}px)` : ''} ${filter}`.trim() || undefined};
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      {isVideo ? <OffthreadVideo src={src} startFrom={startFrom} muted={muted} style={common} /> : <Img src={src} style={common} />}
    </AbsoluteFill>
  );
};
