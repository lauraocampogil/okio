/**
 * Okio design tokens. Sticker style: cream base, vivid flat colours, thick black outlines, chunky 3D blocks.
 * Every screen uses these tokens only: never a literal colour, radius or font size.
 */
export const colors = {
  cream: '#FFF4E3',
  creamDeep: '#F1E2C8',
  card: '#FFFFFF',
  ink: '#1A1033',
  inkSoft: '#4A3F66',
  muted: '#7A6F8F',
  white: '#FFFFFF',
  black: '#111111',
  tabOff: '#6E6880',
} as const;

/** Vivid colours, each with its darker "3D" edge. */
export const candy = {
  purple: { top: '#7C5CFF', edge: '#5A3BD9', on: '#FFFFFF' },
  pink: { top: '#FF5FA2', edge: '#C23177', on: '#FFFFFF' },
  lime: { top: '#B6F23B', edge: '#86B81E', on: '#1A1033' },
  blue: { top: '#3D7BFF', edge: '#2A5CD6', on: '#FFFFFF' },
  yellow: { top: '#FFD23F', edge: '#D9A400', on: '#5A3A00' },
  cream: { top: '#FFFFFF', edge: '#E9DCC6', on: '#1A1033' },
  locked: { top: '#D9CCFF', edge: '#A894E8', on: '#6B5BB0' },
  okio: { top: '#FF5FA2', edge: '#7C5CFF', on: '#FFFFFF' },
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
  display: 'BricolageGrotesque_700Bold',
  displayBold: 'BricolageGrotesque_800ExtraBold',
  body: 'BricolageGrotesque_500Medium',
  bodyBold: 'BricolageGrotesque_700Bold',
} as const;

/** The sticker outline every block, node and drawing gets. */
export const outline = { width: 3, color: '#111111' } as const;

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
