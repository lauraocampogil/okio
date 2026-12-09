import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { glow, savanna } from '@/theme';

/** Design space for the world map: everything is laid out in this box and scaled to the screen. */
export const MAP_W = 390;
export const MAP_H = 1560;

export type Point = { x: number; y: number };

/** Lesson spots, top (lesson 1, done first) down to the termite-mound boss at the bottom. */
export const spots: Point[] = [
  { x: 195, y: 295 },
  { x: 285, y: 405 },
  { x: 175, y: 520 },
  { x: 95, y: 640 },
  { x: 185, y: 760 },
  { x: 290, y: 885 },
  { x: 210, y: 1010 },
  { x: 100, y: 1130 },
  { x: 180, y: 1245 },
  { x: 195, y: 1350 },
];

function pathThrough(points: Point[]) {
  return points.reduce((d, p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`;
    const prev = points[i - 1];
    const pull = p.y > prev.y ? 60 : -60;
    return `${d} C${prev.x} ${prev.y + pull} ${p.x} ${p.y - pull} ${p.x} ${p.y}`;
  }, '');
}

/** A soft blob of light, for the aurora in the sky and the haze over the hills. */
function Haze({ id, x, y, r, colour, o = 0.55 }: { id: string; x: number; y: number; r: number; colour: string; o?: number }) {
  return (
    <>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={colour} stopOpacity={o} />
          <Stop offset="1" stopColor={colour} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </>
  );
}

/** A rolling hill filled with a vertical wash of light. */
function Hill({ id, d, from, to, o = 1 }: { id: string; d: string; from: string; to: string; o?: number }) {
  return (
    <>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={from} stopOpacity={o} />
          <Stop offset="0.35" stopColor={to} stopOpacity={o} />
          <Stop offset="1" stopColor={to} stopOpacity={o * 0.9} />
        </LinearGradient>
      </Defs>
      <Path d={d} fill={`url(#${id})`} />
    </>
  );
}

/** Acacia as a soft lilac silhouette with a faint warm rim. */
function Acacia({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`} opacity={0.55}>
      <Path d="M-2 0 C-1 -14 0 -26 1 -36 L5 -36 C5 -26 5 -14 6 0 Z" fill={savanna.tree} />
      <Path d="M3 -24 L18 -38 M2 -28 L-12 -38" stroke={savanna.tree} strokeWidth={4} strokeLinecap="round" />
      <Ellipse cx={3} cy={-42} rx={38} ry={12} fill={savanna.tree} />
      <Ellipse cx={3} cy={-46} rx={34} ry={7} fill={glow.peach} opacity={0.35} />
    </G>
  );
}

/** Fireflies and stars: tiny dots of light. */
const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 83) % MAP_W,
  y: 20 + ((i * 137) % 520),
  r: i % 7 === 0 ? 1.8 : 1,
  o: 0.35 + ((i * 29) % 50) / 100,
}));
const FIREFLIES = Array.from({ length: 22 }, (_, i) => ({
  x: 20 + ((i * 97) % (MAP_W - 40)),
  y: 620 + ((i * 211) % 880),
  c: ['#FFFFFF', glow.peach, glow.mint][i % 3],
}));

/** The savanna world at golden hour, behind the lessons: pastel sky, a low soft sun, hills washed in light. */
export function SavannaScene({ width }: { width: number }) {
  const height = (width * MAP_H) / MAP_W;
  const trail = pathThrough(spots);
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${MAP_W} ${MAP_H}`}>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={savanna.sky[0]} />
          <Stop offset="0.3" stopColor={savanna.sky[1]} />
          <Stop offset="0.55" stopColor={savanna.sky[2]} />
          <Stop offset="1" stopColor={glow.peach} />
        </LinearGradient>
        <RadialGradient id="moon" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={savanna.moon} />
          <Stop offset="0.6" stopColor={glow.peach} />
          <Stop offset="1" stopColor={glow.coral} />
        </RadialGradient>
        <LinearGradient id="mound" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={savanna.mound[0]} />
          <Stop offset="1" stopColor={savanna.mound[1]} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={MAP_W} height={MAP_H} fill="url(#sky)" />

      {/* aurora: soft blobs of coral, lilac and sky light */}
      <Haze id="h1" x={60} y={160} r={190} colour={glow.lilac} o={0.35} />
      <Haze id="h2" x={340} y={250} r={170} colour={glow.coral} o={0.3} />
      <Haze id="h3" x={180} y={460} r={220} colour={glow.sky} o={0.25} />

      {STARS.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={s.o * 0.7} />
      ))}

      {/* the moon and its halo */}
      <Haze id="moonHalo" x={312} y={140} r={110} colour={glow.peach} o={0.5} />
      <Circle cx={312} cy={140} r={38} fill="url(#moon)" />

      {/* hills, far to near: each one a wash of light */}
      <Hill id="hillFar" d="M0 470 C80 410 160 450 230 420 S340 390 390 425 L390 1560 L0 1560 Z" from={savanna.hillFar[0]} to={savanna.hillFar[1]} />
      <Haze id="h4" x={300} y={600} r={200} colour={glow.pink} o={0.25} />
      <Hill id="hillMid" d="M0 660 C90 600 170 660 260 610 S360 590 390 615 L390 1560 L0 1560 Z" from={savanna.hillMid[0]} to={savanna.hillMid[1]} o={0.9} />
      <Hill id="hillNear" d="M0 930 C80 880 180 950 270 895 S370 880 390 900 L390 1560 L0 1560 Z" from={savanna.hillNear[0]} to={savanna.hillMid[1]} o={0.85} />
      <Haze id="h5" x={80} y={1120} r={220} colour={glow.sky} o={0.3} />
      <Hill id="ground" d="M0 1150 C110 1100 220 1170 320 1120 S385 1110 390 1120 L390 1560 L0 1560 Z" from={savanna.ground[0]} to={savanna.ground[1]} o={0.9} />
      <Hill id="front" d="M0 1450 C120 1420 260 1470 390 1435 L390 1560 L0 1560 Z" from={glow.peach} to={glow.pink} o={0.9} />

      <Acacia x={335} y={650} s={1.1} />
      <Acacia x={45} y={950} />
      <Acacia x={345} y={1150} s={0.9} />
      <Acacia x={40} y={1440} s={1.2} />

      {FIREFLIES.map((f, i) => (
        <G key={i}>
          <Circle cx={f.x} cy={f.y} r={6} fill={f.c} opacity={0.18} />
          <Circle cx={f.x} cy={f.y} r={1.8} fill={f.c} opacity={0.9} />
        </G>
      ))}

      {/* the trail: a wide soft glow with a fine bright thread */}
      <Path d={trail} fill="none" stroke={savanna.pathGlow} strokeWidth={26} strokeLinecap="round" />
      <Path d={trail} fill="none" stroke={savanna.path} strokeWidth={3} strokeLinecap="round" strokeDasharray="1 10" />

      {/* termite mound boss, glowing softly at the bottom */}
      <G transform="translate(195 1460)">
        <Haze id="moundGlow" x={0} y={-50} r={90} colour={glow.coral} o={0.4} />
        <Path d="M-40 0 C-36 -42 -18 -80 0 -100 C18 -80 36 -42 40 0 Z" fill="url(#mound)" />
      </G>
    </Svg>
  );
}
