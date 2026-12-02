// Design tokens – the single source of truth for the studio look.
// Projects may override via their own theme file (see projects/<name>/theme.ts pattern).

export const FORMAT = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

// Safe zones for TikTok / Reels / Shorts UI overlays (px, 1080x1920).
export const SAFE = {
  top: 220, // status bar + platform header
  bottom: 420, // caption, buttons, music ticker
  side: 72,
  rightRail: 160, // like/comment/share column
} as const;

export const COLORS = {
  ink: '#05060A',
  night: '#0B0E17',
  deep: '#111827',
  paper: '#F4F1EA',
  muted: '#8A93A6',
  accent: '#FF3D5A', // signal red
  accent2: '#2DE2E6', // cyan
  gold: '#FFC857',
  violet: '#7B5CFF',
} as const;

export const TYPE = {
  display: '"Anton", "Impact", sans-serif',
  text: '"Inter Variable", "Inter", system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
  serif: '"Playfair Display", Georgia, serif',
} as const;
