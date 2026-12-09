/**
 * Okio design tokens. "Glow": a calm night base, colour that behaves like soft light
 * (coral, peach, sky, mint, lilac blending into each other), frosted glass surfaces, slow breathing motion.
 * Every screen uses these tokens only: never a literal colour, radius or font size.
 */
export const colors = {
  bg: '#0D1135', // night indigo
  bgDeep: '#080B26',
  text: '#F5F1FF',
  textSoft: 'rgba(245, 241, 255, 0.74)',
  muted: 'rgba(245, 241, 255, 0.5)',
  glass: 'rgba(255, 255, 255, 0.08)',
  glassStrong: 'rgba(255, 255, 255, 0.14)',
  glassLine: 'rgba(255, 255, 255, 0.16)',
  white: '#FFFFFF',
  black: '#05061A',
  tabOff: 'rgba(245, 241, 255, 0.42)',
  ink: '#1B1640', // dark text on light glows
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

/** World 1 at night: a dreamy savanna under a soft moon. */
export const savanna = {
  sky: ['#0B0F33', '#1B1752', '#3B2A6E'] as const,
  moon: '#FFE3C9',
  hillFar: ['#5A4AB8', '#2F2C80'] as const,
  hillMid: ['#E07FA7', '#7A5BC8'] as const,
  hillNear: ['#FF9C8E', '#B26ACB'] as const,
  ground: ['#6DA8F5', '#3F57C9'] as const,
  tree: '#1A1446',
  path: 'rgba(255, 236, 214, 0.85)',
  pathGlow: 'rgba(255, 198, 165, 0.35)',
  mound: ['#FFB38F', '#C4627E'] as const,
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

