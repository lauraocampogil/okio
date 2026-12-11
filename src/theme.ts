/**
 * Okio design tokens (neutral, BitePal-like): white screens, very light grey surfaces, near-black text;
 * Okio is the colour. Orange only for buttons and accents. Flat, no shadows. Gabarito + Inter + Okio's handwriting.
 * Every screen uses these tokens only: never a literal colour, radius or font size.
 */
export const colors = {
  /** screen background (named cream for history; it is white now) */
  cream: '#FFFFFF',
  creamDeep: '#E9E8E6',
  /** surfaces: the colour of Okio's belly */
  card: '#F3F2F0',
  ink: '#23212A',
  inkSoft: '#55525E',
  muted: '#8E8B96',
  white: '#FFFFFF',
  black: '#111111',
  tabOff: '#A9A6B0',
} as const;

/** Vivid colours: face, a deeper tone for depth on the map, text colour on top, and the shadow glow. */
export const candy = {
  /** Okio orange: the one colour for actions, progress and "you are here". Text on it is ink. */
  orange: { top: '#FF7A3D', edge: '#E85A1F', on: '#FFFFFF', glow: 'rgba(255, 122, 61, 0.35)' },
  pink: { top: '#FF5FA2', edge: '#D8427F', on: '#2A2140', glow: 'rgba(255, 95, 162, 0.35)' },
  lime: { top: '#B6F23B', edge: '#8DC51F', on: '#2A2140', glow: 'rgba(141, 197, 31, 0.35)' },
  blue: { top: '#3D7BFF', edge: '#2A5CD6', on: '#FFFFFF', glow: 'rgba(61, 123, 255, 0.35)' },
  yellow: { top: '#FFD23F', edge: '#E5AE12', on: '#4A3300', glow: 'rgba(229, 174, 18, 0.4)' },
  cream: { top: '#F3F2F0', edge: '#E9E8E6', on: '#2A2140', glow: 'rgba(42, 33, 64, 0.10)' },
  locked: { top: '#F1EDEA', edge: '#DDD6D0', on: '#8D8598', glow: 'rgba(42, 33, 64, 0.10)' },
  okio: { top: '#FF7A3D', edge: '#E85A1F', on: '#2A2140', glow: 'rgba(255, 122, 61, 0.35)' },
  ink: { top: '#23212A', edge: '#141218', on: '#FFFFFF', glow: 'rgba(42, 33, 64, 0.3)' },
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

/** Gabarito (round, with character) for titles and numbers; Inter for everything else. */
export const fonts = {
  display: 'Gabarito_700Bold',
  displayBold: 'Gabarito_800ExtraBold',
  body: 'Inter_500Medium',
  bodyBold: 'Inter_600SemiBold',
  /** Okio's handwritten notes stuck on top of the UI */
  hand: 'GochiHand_400Regular',
} as const;

/** The solid ink shadow under buttons and Okio's stickers: it sits down-right and the button presses onto it. */
export const offset = { x: 0, y: 0, colour: 'transparent' } as const;

/** Diffuse shadows tinted with the surface's own colour (pass `candy[x].glow`). */
export const shadow = {
  sm: (glow: string) => `0px 4px 12px ${glow}`,
  md: (glow: string) => `0px 10px 24px ${glow}`,
  lg: (glow: string) => `0px 14px 32px ${glow}`,
} as const;

export const size = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 24,
  xxl: 30,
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
