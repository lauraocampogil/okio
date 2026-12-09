import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { savanna } from '@/theme';

/** No outlines in the soft style: shapes are read by their colour and their shadows. */
const LINE = {};

/** Design space for the world map: everything is laid out in this box and scaled to the screen. */
export const MAP_W = 390;
export const MAP_H = 1560;

export type Point = { x: number; y: number };

/** Lesson spots, top (lesson 1, done first) down to the termite-mound boss at the bottom. */
export const spots: Point[] = [
  { x: 195, y: 295 },
  { x: 285, y: 385 },
  { x: 175, y: 510 },
  { x: 90, y: 635 },
  { x: 185, y: 760 },
  { x: 290, y: 885 },
  { x: 210, y: 1010 },
  { x: 100, y: 1135 },
  { x: 180, y: 1250 },
  { x: 195, y: 1335 },
];

/** Extra 3D shades for the terrain: each layer has a lit top and a darker side face. */
const terrain = {
  pinkTop: '#FF9AD6',
  pinkSide: '#E46BB4',
  limeTop: '#9BE85A',
  limeSide: '#5FB02E',
  lime2Top: '#B3F06A',
  lime2Side: '#72C23A',
  goldTop: '#FFC94A',
  goldSide: '#E89A1C',
  gold2Top: '#FFB52E',
  gold2Side: '#D9820F',
  grassTop: '#86DA42',
  grassSide: '#4E9E22',
  shadow: '#1A1033',
  padTop: '#FFE7B8',
  padSide: '#E2B66A',
  roadEdge: '#E7C99B',
  rockTop: '#C9B8FF',
  rockSide: '#8F7BE0',
  cloudBottom: '#D9CCFF',
  canopyDark: '#227A45',
  canopyLight: '#4FC77F',
  trunkLight: '#8A4E28',
};

function roadPath(points: Point[]) {
  return points.reduce((d, p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`;
    const prev = points[i - 1];
    const pull = p.y > prev.y ? 70 : -70;
    return `${d} C${prev.x} ${prev.y + pull} ${p.x} ${p.y - pull} ${p.x} ${p.y}`;
  }, '');
}

/**
 * A terrain step seen from below: the darker cliff face shows on top, a soft contact shadow
 * under it, then the walkable top surface. Further steps sit higher, like climbing a hill.
 */
function Terrace({ d, top, side, lip = 26 }: { d: string; top: string; side: string; lip?: number }) {
  return (
    <G>
      <Path d={d} fill={side} {...LINE} />
      <Path d={d} fill={terrain.shadow} opacity={0.22} transform={`translate(0 ${lip})`} />
      <Path d={d} fill={top} transform={`translate(0 ${lip + 6})`} {...LINE} />
    </G>
  );
}

/** A little round platform under each lesson so it sits on the ground, not floating. */
function Pad({ x, y }: { x: number; y: number }) {
  return (
    <G>
      <Ellipse cx={x} cy={y + 9} rx={54} ry={16} fill={terrain.padSide} {...LINE} />
      <Ellipse cx={x} cy={y} rx={54} ry={16} fill={terrain.padTop} {...LINE} />
    </G>
  );
}

function Shadow({ x, y, rx, ry = rx * 0.28, o = 0.18 }: { x: number; y: number; rx: number; ry?: number; o?: number }) {
  return <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={terrain.shadow} opacity={o} />;
}

/** Acacia with a chunky two-tone canopy and a ground shadow. */
function Acacia({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={6} y={2} rx={30} />
      <Path d="M-3 0 C-2 -14 -1 -26 0 -36 L5 -36 C5 -26 5 -14 6 0 Z" fill={savanna.trunk} {...LINE} />
      <Path d="M3 -24 L18 -38" stroke={savanna.trunk} strokeWidth={4} strokeLinecap="round" />
      <Path d="M2 -28 L-12 -38" stroke={savanna.trunk} strokeWidth={4} strokeLinecap="round" />
      <Ellipse cx={4} cy={-38} rx={38} ry={13} fill={terrain.canopyDark} {...LINE} />
      <Ellipse cx={2} cy={-44} rx={36} ry={11} fill={savanna.tree} {...LINE} />
    </G>
  );
}

function Rock({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={2} y={4} rx={20} />
      <Path d="M-18 4 C-20 -8 -10 -18 0 -18 C12 -18 20 -8 18 4 Z" fill={terrain.rockSide} {...LINE} />
      <Path d="M-16 -2 C-17 -12 -9 -18 0 -18 C11 -18 17 -11 16 -2 C8 -6 -6 -6 -16 -2 Z" fill={terrain.rockTop} {...LINE} />
    </G>
  );
}

function Grass({ x, y }: { x: number; y: number }) {
  return (
    <G>
      <Path d={`M${x} ${y} C${x - 2} ${y - 6} ${x - 6} ${y - 10} ${x - 7} ${y - 14} C${x - 3} ${y - 11} ${x} ${y - 7} ${x + 1} ${y} Z`} fill={terrain.limeSide} />
      <Path d={`M${x} ${y} C${x} ${y - 7} ${x + 1} ${y - 13} ${x + 2} ${y - 18} C${x + 4} ${y - 12} ${x + 3} ${y - 6} ${x + 3} ${y} Z`} fill={terrain.grassTop} />
      <Path d={`M${x + 2} ${y} C${x + 4} ${y - 5} ${x + 8} ${y - 9} ${x + 10} ${y - 12} C${x + 8} ${y - 7} ${x + 6} ${y - 3} ${x + 5} ${y} Z`} fill={terrain.limeSide} />
    </G>
  );
}

/** A puffy cloud: white top, lavender underside. */
function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M-40 10 C-46 -6 -28 -16 -18 -10 C-14 -26 12 -28 18 -12 C32 -18 46 -4 38 10 Z" fill={terrain.cloudBottom} transform="translate(0 6)" {...LINE} />
      <Path d="M-40 10 C-46 -6 -28 -16 -18 -10 C-14 -26 12 -28 18 -12 C32 -18 46 -4 38 10 Z" fill="#FFFFFF" {...LINE} />
    </G>
  );
}

function Bubble({ x, y, r, o }: { x: number; y: number; r: number; o: number }) {
  return <Circle cx={x} cy={y} r={r} fill="#FFFFFF" opacity={o} />;
}

/** The savanna world behind the lessons, drawn as stacked 3D terraces. */
export function SavannaScene({ width }: { width: number }) {
  const height = (width * MAP_H) / MAP_W;
  const road = roadPath(spots);
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${MAP_W} ${MAP_H}`}>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={savanna.sky[0]} />
          <Stop offset="0.45" stopColor={savanna.sky[1]} />
          <Stop offset="1" stopColor={savanna.sky[2]} />
        </LinearGradient>
        <LinearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF3A6" />
          <Stop offset="1" stopColor="#FFC93C" />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={MAP_W} height={MAP_H} fill="url(#sky)" />

      {/* sky: stars, bubbles, sun, clouds */}
      <Bubble x={40} y={120} r={3} o={0.8} />
      <Bubble x={250} y={60} r={2.5} o={0.8} />
      <Bubble x={70} y={330} r={26} o={0.1} />
      <Bubble x={350} y={420} r={12} o={0.15} />
      <Circle cx={320} cy={150} r={52} fill="#FFE45C" opacity={0.25} />
      <Circle cx={320} cy={150} r={32} fill={savanna.sun} {...LINE} />
      <Cloud x={80} y={200} />
      <Cloud x={300} y={300} s={0.8} />
      <Cloud x={60} y={480} s={0.7} />

      {/* terraces, back to front */}
      <Terrace d="M0 470 C70 400 150 450 220 410 S340 380 390 420 L390 1560 L0 1560 Z" top={terrain.pinkTop} side={terrain.pinkSide} />
      <Ellipse cx={195} cy={344} rx={112} ry={28} fill={terrain.limeSide} {...LINE} />
      <Ellipse cx={195} cy={330} rx={110} ry={26} fill={terrain.limeTop} {...LINE} />
      <Terrace d="M0 640 C90 590 170 650 260 600 S360 580 390 600 L390 1560 L0 1560 Z" top={terrain.limeTop} side={terrain.limeSide} />
      <Terrace d="M0 900 C80 860 180 920 270 870 S370 860 390 880 L390 1560 L0 1560 Z" top={terrain.lime2Top} side={terrain.lime2Side} />
      <Terrace d="M0 1080 C100 1030 200 1100 300 1050 S380 1040 390 1050 L390 1560 L0 1560 Z" top={terrain.goldTop} side={terrain.goldSide} />
      <Terrace d="M0 1350 C90 1310 210 1370 300 1330 S380 1320 390 1330 L390 1560 L0 1560 Z" top={terrain.gold2Top} side={terrain.gold2Side} />
      <Terrace d="M0 1490 C120 1460 260 1500 390 1470 L390 1560 L0 1560 Z" top={terrain.grassTop} side={terrain.grassSide} />

      {/* trees, rocks and grass */}
      <Acacia x={330} y={650} s={1.1} />
      <Acacia x={50} y={950} />
      <Acacia x={345} y={1120} s={0.9} />
      <Acacia x={50} y={1420} s={1.2} />
      <Acacia x={335} y={1510} s={0.8} />
      <Rock x={345} y={770} s={0.9} />
      <Rock x={330} y={1230} />
      <Rock x={310} y={1480} s={0.8} />
      <Grass x={300} y={1210} />
      <Grass x={70} y={1120} />
      <Grass x={250} y={1460} />
      <Grass x={120} y={710} />
      <Grass x={40} y={760} />

      {/* the road: darker edge underneath, cream surface, yellow dots */}
      <Path d={road} fill="none" stroke={terrain.shadow} opacity={0.14} strokeWidth={30} strokeLinecap="round" transform="translate(0 7)" />
      <Path d={road} fill="none" stroke={terrain.roadEdge} strokeWidth={28} strokeLinecap="round" transform="translate(0 4)" />
      <Path d={road} fill="none" stroke={savanna.road} strokeWidth={26} strokeLinecap="round" />
      <Path d={road} fill="none" stroke={savanna.roadDots} strokeWidth={4} strokeLinecap="round" strokeDasharray="2 12" />

      {/* platforms under the lessons (the boss stands on its mound) */}
      {spots.slice(0, -1).map((p, i) => (
        <Pad key={i} x={p.x} y={p.y + 30} />
      ))}

      {/* termite mound boss: lit left half, shaded right half, ground shadow */}
      <G transform="translate(195 1450)">
        <Shadow x={8} y={2} rx={48} o={0.22} />
        <Path d="M-38 0 C-34 -40 -18 -78 0 -96 C18 -78 34 -40 38 0 Z" fill={savanna.moundEdge} {...LINE} />
        <Path d="M-38 0 C-34 -40 -18 -78 0 -96 C4 -60 6 -30 4 0 Z" fill={savanna.mound} />
        <Path d="M-14 -30 C-6 -34 6 -34 14 -30 M-8 -58 C-3 -61 3 -61 8 -58" stroke="#8F3E12" strokeWidth={4} strokeLinecap="round" fill="none" />
        <Circle cx={-10} cy={-14} r={3} fill="#8F3E12" />
        <Circle cx={14} cy={-44} r={2.5} fill="#8F3E12" />
      </G>
    </Svg>
  );
}
