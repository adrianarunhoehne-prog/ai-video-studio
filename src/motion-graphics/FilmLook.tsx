import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

/** Animated film grain via SVG turbulence – reseeded every frame. */
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(random(`grain-${frame}`) * 1000);
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`g${frame}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${frame})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/** Cinematic letterbox bars (use sparingly in 9:16 – good for "documentary" moments). */
export const Letterbox: React.FC<{size?: number}> = ({size = 140}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: size, background: '#000'}} />
    <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: size, background: '#000'}} />
  </AbsoluteFill>
);

/** Subtle RGB split for impact frames. amount in px. */
export const ChromaticAberration: React.FC<React.PropsWithChildren<{amount: number}>> = ({children, amount}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{transform: `translateX(${-amount}px)`, mixBlendMode: 'screen', opacity: amount ? 0.6 : 0}}>
      <AbsoluteFill style={{filter: 'sepia(1) hue-rotate(-50deg) saturate(6)'}}>{children}</AbsoluteFill>
    </AbsoluteFill>
    <AbsoluteFill>{children}</AbsoluteFill>
  </AbsoluteFill>
);
