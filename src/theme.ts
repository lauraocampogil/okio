/**
 * Okio design tokens. Soft premium: warm cream base, vivid but calm colours, no outlines, diffuse coloured shadows.
 * Every screen uses these tokens only: never a literal colour, radius or font size.
 */
export const colors = {
  cream: '#FBF6EE',
  creamDeep: '#F1E2C8',
  card: '#FFFFFF',
  ink: '#1E1530',
  inkSoft: '#4A3F66',
  muted: '#7A6F8F',
  white: '#FFFFFF',
  black: '#111111',
  tabOff: '#6E6880',
} as const;

/** Vivid colours: face, a deeper tone for depth on the map, text colour on top, and the shadow glow. */
export const candy = {
  purple: { top: '#6B4EFF', edge: '#4B32D1', on: '#FFFFFF', glow: 'rgba(107, 78, 255, 0.35)' },
  pink: { top: '#FF5FA2', edge: '#D8427F', on: '#FFFFFF', glow: 'rgba(255, 95, 162, 0.35)' },
  lime: { top: '#B6F23B', edge: '#8DC51F', on: '#1E1530', glow: 'rgba(141, 197, 31, 0.35)' },
  blue: { top: '#3D7BFF', edge: '#2A5CD6', on: '#FFFFFF', glow: 'rgba(61, 123, 255, 0.35)' },
  yellow: { top: '#FFD23F', edge: '#E5AE12', on: '#4A3300', glow: 'rgba(229, 174, 18, 0.4)' },
  cream: { top: '#FFFFFF', edge: '#EDE4D6', on: '#1E1530', glow: 'rgba(30, 21, 48, 0.10)' },
  locked: { top: '#E4DCFF', edge: '#C3B4F5', on: '#7B6BC4', glow: 'rgba(123, 107, 196, 0.18)' },
  okio: { top: '#FF5FA2', edge: '#6B4EFF', on: '#FFFFFF', glow: 'rgba(255, 95, 162, 0.35)' },
} as const;

export type CandyName = keyof typeof candy;

/** The savanna world (world 1). Other worlds get their own palette later. */
export const savanna = {
  sky: ['#5B3BFF', '#2FA8FF', '#3FE0C8'] as const,
  sun: '#FFE45C',
  hillFar: '#FF8FD0',
  hillMid: '#8EE04A',
  ground: '#FFC23D',
  grassFront: '#7FD13B',
  tree: '#2E9E5B',
  trunk: '#6B3A1E',
  road: '#FFF4E3',
  roadDots: '#FFD23F',
  mound: '#E07A3A',
  moundEdge: '#B5521A',
} as const;

export const fonts = {
  display: 'Fraunces_500Medium',
  displayBold: 'Fraunces_600SemiBold',
  body: 'Figtree_500Medium',
  bodyBold: 'Figtree_700Bold',
} as const;

/** Diffuse shadows tinted with the surface's own colour (pass `candy[x].glow`). */
export const shadow = {
  sm: (glow: string) => `0px 4px 12px ${glow}`,
  md: (glow: string) => `0px 10px 24px ${glow}`,
  lg: (glow: string) => `0px 14px 32px ${glow}`,
} as const;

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

/** How far the darker edge sits below a 3D element. */
export const depth = {
  sm: 4,
  md: 6,
  lg: 8,
} as const;
