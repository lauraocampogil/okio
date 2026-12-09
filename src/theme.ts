/**
 * Okio design tokens. "Glow, pastel": the whole app sits on a soft pastel gradient (peach, lilac, sky),
 * colour behaves like soft light, surfaces are frosted white glass, motion breathes slowly.
 * Every screen uses these tokens only: never a literal colour, radius or font size.
 */
export const colors = {
  bg: '#F6E6F0', // fallback behind the gradient
  bgDeep: '#E9DDF5',
  text: '#241B4A',
  textSoft: 'rgba(36, 27, 74, 0.72)',
  muted: 'rgba(36, 27, 74, 0.48)',
  glass: 'rgba(255, 255, 255, 0.5)',
  glassStrong: 'rgba(255, 255, 255, 0.72)',
  glassLine: 'rgba(255, 255, 255, 0.85)',
  white: '#FFFFFF',
  black: '#241B4A',
  tabOff: 'rgba(36, 27, 74, 0.38)',
  ink: '#241B4A', // dark text on light glows
} as const;

/** The light itself: soft colours that blend into each other. */
export const glow = {
  coral: '#FF8A86',
  peach: '#FFC6A5',
  sky: '#86BCFF',
  blue: '#5C7BFF',
  mint: '#93F0D6',
  lilac: '#B7A0FF',
  pink: '#FF9BD2',
} as const;

/** Gradients for buttons, banners and orbs (start → end). */
export const aura = {
  dawn: [glow.coral, glow.lilac, glow.sky] as const,
  sea: [glow.sky, glow.mint] as const,
  dusk: [glow.pink, glow.lilac] as const,
  sun: [glow.peach, glow.coral] as const,
} as const;

/** Kept for world colours: each world has an aura and a soft glow colour for its shadow. */
export const candy = {
  purple: { top: glow.lilac, edge: '#7D63E8', on: colors.text, glow: 'rgba(183, 160, 255, 0.45)' },
  pink: { top: glow.pink, edge: '#E070AE', on: colors.text, glow: 'rgba(255, 155, 210, 0.45)' },
  lime: { top: glow.mint, edge: '#56C7A8', on: colors.text, glow: 'rgba(147, 240, 214, 0.45)' },
  blue: { top: glow.sky, edge: '#5C8EE0', on: colors.text, glow: 'rgba(134, 188, 255, 0.45)' },
  yellow: { top: glow.peach, edge: '#E8A07A', on: colors.text, glow: 'rgba(255, 198, 165, 0.5)' },
  glass: { top: 'rgba(255, 255, 255, 0.08)', edge: 'rgba(255, 255, 255, 0.04)', on: colors.text, glow: 'rgba(0, 0, 0, 0.25)' },
  locked: { top: 'rgba(255, 255, 255, 0.1)', edge: 'rgba(255, 255, 255, 0.05)', on: colors.muted, glow: 'rgba(0, 0, 0, 0.2)' },
  okio: { top: glow.coral, edge: '#E0656A', on: colors.text, glow: 'rgba(255, 138, 134, 0.45)' },
} as const;

export type CandyName = keyof typeof candy;

/** The app's backdrop: a soft pastel gradient, top to bottom. */
export const backdrop = ['#8FB6F2', '#B9A8EE', '#F2B3CC', '#FFD7B8'] as const;

/** World 1 at golden hour: a dreamy pastel savanna. */
export const savanna = {
  sky: ['#86B2F0', '#B4A6EE', '#F3B6CF'] as const,
  moon: '#FFF4E6', // the low sun
  hillFar: ['#D9B8F2', '#B79BEA'] as const,
  hillMid: ['#FFC2CF', '#E7A3D2'] as const,
  hillNear: ['#FFD2B6', '#F2A9BE'] as const,
  ground: ['#BFE9DF', '#9CC8F0'] as const,
  tree: '#7A68B8',
  path: 'rgba(255, 255, 255, 0.95)',
  pathGlow: 'rgba(255, 255, 255, 0.45)',
  mound: ['#FFC9A8', '#E58FA6'] as const,
} as const;

export const fonts = {
  display: 'Sora_500Medium',
  displayBold: 'Sora_600SemiBold',
  body: 'Figtree_500Medium',
  bodyBold: 'Figtree_700Bold',
} as const;

/** Soft glows instead of drop shadows (pass a colour). */
export const shadow = {
  sm: (glowColour: string) => `0px 4px 16px ${glowColour}`,
  md: (glowColour: string) => `0px 8px 28px ${glowColour}`,
  lg: (glowColour: string) => `0px 10px 40px ${glowColour}`,
} as const;

/** Breathing rhythm used by every slow animation (ms): in, out. */
export const breath = { in: 2400, out: 2800 } as const;

export const size = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 26,
  xxl: 34,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

