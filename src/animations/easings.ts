import {Easing, interpolate, spring, type SpringConfig} from 'remotion';

// Cinematic easing curves. Prefer these over linear motion everywhere.
export const EASE = {
  // Smooth, expensive-feeling ease for camera moves.
  cinematic: Easing.bezier(0.65, 0, 0.35, 1),
  // Fast start, long soft landing – titles, reveals.
  outExpo: Easing.bezier(0.16, 1, 0.3, 1),
  // Anticipation into a hard cut / whip.
  inExpo: Easing.bezier(0.7, 0, 0.84, 0),
  // Gentle drift.
  sine: Easing.bezier(0.37, 0, 0.63, 1),
} as const;

export const SPRINGS: Record<string, Partial<SpringConfig>> = {
  snappy: {damping: 200, stiffness: 180, mass: 0.6},
  soft: {damping: 30, stiffness: 80, mass: 1},
  punch: {damping: 12, stiffness: 160, mass: 0.7},
};

/** Clamp-interpolate helper with an easing. */
export const tween = (
  frame: number,
  [from, to]: [number, number],
  [a, b]: [number, number],
  easing: (t: number) => number = EASE.cinematic,
) =>
  interpolate(frame, [from, to], [a, b], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const springIn = (frame: number, fps: number, delay = 0, preset: keyof typeof SPRINGS = 'snappy') =>
  spring({frame: frame - delay, fps, config: SPRINGS[preset]});
