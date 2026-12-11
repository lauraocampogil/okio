import { memo, useMemo, type ReactElement } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { worlds, type Look } from '@/data/worlds';
import { allSpots, MAP_H, MAP_W, seeded, trail, worldTop, WORLD_H, type Point } from './layout';

/**
 * The map as a flat, modern illustration (like a picture book, not a video game):
 * solid ground per world, a cream path with a soft edge, rounded trees and bushes,
 * little grass marks and flowers. No gradients, no 3D. Everything in map space (390 wide).
 */

const SHADOW = 'rgba(30, 21, 48, 0.10)';

/** Theme pieces per world, all simple rounded shapes. */
function Tree({ x, y, s, look }: { x: number; y: number; s: number; look: Look }) {
  const [leaf, trunk] = look.propColours;
  switch (look.prop) {
    case 'acacia':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={20 * s} ry={6 * s} fill={SHADOW} />
          <Rect x={x - 3 * s} y={y - 26 * s} width={6 * s} height={28 * s} rx={3 * s} fill={trunk} />
          <Ellipse cx={x} cy={y - 32 * s} rx={30 * s} ry={13 * s} fill={leaf} />
          <Ellipse cx={x - 8 * s} cy={y - 36 * s} rx={14 * s} ry={6 * s} fill="#FFFFFF" opacity={0.14} />
        </G>
      );
    case 'palm':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={16 * s} ry={5 * s} fill={SHADOW} />
          <Path d={`M${x} ${y} q${4 * s} ${-18 * s} ${-2 * s} ${-36 * s}`} stroke={trunk} strokeWidth={6 * s} strokeLinecap="round" fill="none" />
          {[-1, 1, -0.4, 0.4].map((d, i) => (
            <Ellipse key={i} cx={x - 2 * s + d * 14 * s} cy={y - 38 * s + Math.abs(d) * 4 * s} rx={16 * s} ry={6 * s} fill={leaf} transform={`rotate(${d * 28} ${x - 2 * s + d * 14 * s} ${y - 38 * s})`} />
          ))}
        </G>
      );
    case 'bamboo':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={16 * s} ry={5 * s} fill={SHADOW} />
          {[-8, 0, 8].map((dx, i) => (
            <G key={i}>
              <Rect x={x + dx * s - 3 * s} y={y - (44 + i * 8) * s} width={6 * s} height={(44 + i * 8) * s} rx={3 * s} fill={i === 1 ? trunk : leaf} />
              <Ellipse cx={x + dx * s + 7 * s} cy={y - (36 + i * 8) * s} rx={7 * s} ry={3 * s} fill={leaf} />
            </G>
          ))}
        </G>
      );
    case 'rock':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={18 * s} ry={5 * s} fill={SHADOW} />
          <Path d={`M${x - 18 * s} ${y} q${2 * s} ${-22 * s} ${16 * s} ${-24 * s} q${16 * s} ${2 * s} ${20 * s} ${24 * s} z`} fill={leaf} />
          <Path d={`M${x - 6 * s} ${y - 18 * s} q${6 * s} ${-4 * s} ${12 * s} 0`} stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={3 * s} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'pine':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={15 * s} ry={5 * s} fill={SHADOW} />
          <Rect x={x - 3 * s} y={y - 10 * s} width={6 * s} height={12 * s} rx={2 * s} fill={trunk} />
          <Path d={`M${x} ${y - 52 * s} l${17 * s} ${42 * s} h${-34 * s} z`} fill={leaf} />
          <Path d={`M${x} ${y - 52 * s} l${7 * s} ${17 * s} h${-14 * s} z`} fill="#FFFFFF" />
        </G>
      );
    case 'building': {
      const h = 30 * s;
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={20 * s} ry={5 * s} fill={SHADOW} />
          <Rect x={x - 16 * s} y={y - h} width={32 * s} height={h} rx={6 * s} fill={leaf} />
          <Path d={`M${x - 20 * s} ${y - h + 2 * s} l${20 * s} ${-16 * s} l${20 * s} ${16 * s} z`} fill={trunk} />
          <Rect x={x - 5 * s} y={y - 12 * s} width={10 * s} height={12 * s} rx={3 * s} fill="#FFFFFF" opacity={0.85} />
        </G>
      );
    }
  }
}

function Bush({ x, y, s, colour }: { x: number; y: number; s: number; colour: string }) {
  return (
    <G>
      <Ellipse cx={x} cy={y + 1} rx={16 * s} ry={4 * s} fill={SHADOW} />
      <Circle cx={x - 8 * s} cy={y - 6 * s} r={8 * s} fill={colour} />
      <Circle cx={x + 7 * s} cy={y - 7 * s} r={9 * s} fill={colour} />
      <Circle cx={x} cy={y - 12 * s} r={9 * s} fill={colour} />
    </G>
  );
}

function Flower({ x, y, colour }: { x: number; y: number; colour: string }) {
  return (
    <G>
      {[0, 72, 144, 216, 288].map((a) => (
        <Circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 2.6} cy={y + Math.sin((a * Math.PI) / 180) * 2.6} r={2.2} fill={colour} />
      ))}
      <Circle cx={x} cy={y} r={1.6} fill="#FFD23F" />
    </G>
  );
}

const grass = (x: number, y: number, c: string) => <Path key={`g${x}-${y}`} d={`M${x - 4} ${y} l2 -6 M${x} ${y} v-7 M${x + 4} ${y} l-2 -6`} stroke={c} strokeWidth={1.8} strokeLinecap="round" />;

/** The boss landmark: a bigger, special thing at the end of each world. */
function Landmark({ x, y, look }: { x: number; y: number; look: Look }) {
  const c = look.propColours;
  switch (look.boss) {
    case 'mound':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={44} ry={10} fill={SHADOW} />
          <Path d={`M${x - 40} ${y} q10 -70 40 -74 q30 4 40 74 z`} fill="#E89A5F" />
          <Path d={`M${x - 14} ${y - 40} q14 -8 28 0`} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={5} strokeLinecap="round" fill="none" />
          <Ellipse cx={x} cy={y - 10} rx={9} ry={11} fill="#8A4F2A" />
        </G>
      );
    case 'tree':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={46} ry={10} fill={SHADOW} />
          <Rect x={x - 9} y={y - 56} width={18} height={58} rx={8} fill={c[1]} />
          <Circle cx={x - 22} cy={y - 70} r={30} fill={c[0]} />
          <Circle cx={x + 22} cy={y - 72} r={32} fill={c[0]} />
          <Circle cx={x} cy={y - 96} r={32} fill={c[0]} />
        </G>
      );
    case 'gate':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={48} ry={9} fill={SHADOW} />
          <Rect x={x - 34} y={y - 64} width={9} height={66} rx={4} fill="#E2574C" />
          <Rect x={x + 25} y={y - 64} width={9} height={66} rx={4} fill="#E2574C" />
          <Rect x={x - 42} y={y - 74} width={84} height={10} rx={5} fill="#3A2B44" />
          <Rect x={x - 36} y={y - 58} width={72} height={8} rx={4} fill="#E2574C" />
        </G>
      );
    case 'crater':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={50} ry={10} fill={SHADOW} />
          <Path d={`M${x - 46} ${y} l18 -56 h56 l18 56 z`} fill="#7A4E6E" />
          <Ellipse cx={x} cy={y - 56} rx={28} ry={7} fill="#FF7A3D" />
          <Path d={`M${x - 6} ${y - 56} q-4 18 4 30`} stroke="#FF7A3D" strokeWidth={6} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'peak':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={52} ry={10} fill={SHADOW} />
          <Path d={`M${x - 52} ${y} l52 -100 l52 100 z`} fill={look.groundSide} />
          <Path d={`M${x - 18} ${y - 66} l18 -34 l18 34 l-9 -6 l-9 8 l-9 -8 z`} fill="#FFFFFF" />
        </G>
      );
    case 'tower':
      return (
        <G>
          <Ellipse cx={x} cy={y + 2} rx={34} ry={8} fill={SHADOW} />
          <Rect x={x - 20} y={y - 110} width={40} height={112} rx={10} fill="#7C5CFF" />
          <Rect x={x - 13} y={y - 136} width={26} height={30} rx={8} fill="#FF8FC4" />
          <Rect x={x - 1.5} y={y - 160} width={3} height={26} fill="#3A2B44" />
          {[0, 1, 2, 3].map((r) => (
            <Rect key={r} x={x - 10} y={y - 96 + r * 22} width={20} height={9} rx={3} fill="#FFFFFF" opacity={0.8} />
          ))}
        </G>
      );
  }
}

const near = (x: number, y: number, path: Point[], gap: number) => path.some((p) => Math.abs(p.y - y) < gap && Math.abs(p.x - x) < gap);

/** Everything for one world: ground, meadows, path, scenery. */
function worldLayer(w: number, path: Point[], nodes: Point[]): { ground: ReactElement; road: ReactElement; scenery: ReactElement } {
  const look = worlds[w].look;
  const top = worldTop(w) - (w === 0 ? 300 : 0);
  const rnd = seeded(77 + w * 131);
  const y0 = worldTop(w);
  const items: ReactElement[] = [];

  // soft lighter meadows (flat colour blobs)
  for (let i = 0; i < 6; i++) {
    const cy = y0 + 80 + i * (WORLD_H / 6) + rnd() * 60;
    const cx = rnd() > 0.5 ? 40 + rnd() * 60 : 290 + rnd() * 60;
    items.push(<Ellipse key={`m${i}`} cx={cx} cy={cy} rx={90 + rnd() * 50} ry={50 + rnd() * 30} fill={look.terrace[0]} />);
  }
  // little grass marks and flowers, off the path
  for (let i = 0; i < 90; i++) {
    const x = 10 + rnd() * (MAP_W - 20);
    const y = y0 + rnd() * WORLD_H;
    if (near(x, y, path, 30)) continue;
    if (rnd() > 0.6) items.push(<Flower key={`f${i}`} x={x} y={y} colour={['#FF8FC4', '#FFFFFF', '#B9A6FF', '#FFD23F'][Math.floor(rnd() * 4)]} />);
    else items.push(grass(x, y, look.groundSide));
  }
  // trees and bushes, sorted by y so nearer ones overlap farther ones
  const props: { y: number; el: ReactElement }[] = [];
  for (let i = 0, placed = 0; placed < 18 && i < 200; i++) {
    const x = 16 + rnd() * (MAP_W - 32);
    const y = y0 + 40 + rnd() * (WORLD_H - 80);
    if (near(x, y, path, 52) || nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 70)) continue;
    const s = 0.8 + rnd() * 0.5;
    props.push({ y, el: rnd() > 0.35 ? <Tree key={`t${i}`} x={x} y={y} s={s} look={look} /> : <Bush key={`b${i}`} x={x} y={y} s={s} colour={look.terrace[1]} /> });
    placed++;
  }
  const last = nodes[nodes.length - 1];
  props.push({ y: last.y - 80, el: <Landmark key="boss" x={last.x < MAP_W / 2 ? last.x + 120 : last.x - 120} y={last.y - 20} look={look} /> });
  props.sort((a, b) => a.y - b.y);

  // the path of this world
  const own = path.filter((p) => p.y >= y0 - 60 && p.y <= y0 + WORLD_H + 60);
  const d = own.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  // a soft wavy edge where the world begins
  const wave = Array.from({ length: 14 }, (_, i) => `Q${i * 30 + 15} ${top + (i % 2 ? -14 : 14)} ${i * 30 + 30} ${top}`).join(' ');

  return {
    ground: (
      <G key={`g${w}`}>
        <Path d={`M0 ${top} ${wave} L${MAP_W} ${y0 + WORLD_H + 20} L0 ${y0 + WORLD_H + 20} Z`} fill={look.ground} />
        {items}
      </G>
    ),
    road: (
      <G key={`r${w}`}>
        <Path d={d} stroke={look.groundSide} strokeOpacity={0.45} strokeWidth={50} strokeLinecap="butt" strokeLinejoin="round" fill="none" />
        <Path d={d} stroke={look.path} strokeWidth={42} strokeLinecap="butt" strokeLinejoin="round" fill="none" />
      </G>
    ),
    scenery: <G key={`s${w}`}>{props.map((p) => p.el)}</G>,
  };
}

/** The whole map, drawn once (it never changes). Sized to the screen width. */
export const WorldMap = memo(function WorldMap({ width }: { width: number }) {
  const layers = useMemo(() => {
    const path = trail(allSpots, 10);
    return worlds.map((_, w) => worldLayer(w, path, allSpots.slice(w * 10, w * 10 + 10)));
  }, []);
  const k = width / MAP_W;
  return (
    <Svg width={width} height={MAP_H * k} viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ position: 'absolute', top: 0, left: 0 }}>
      <Rect x={0} y={0} width={MAP_W} height={MAP_H} fill={worlds[0].look.ground} />
      {layers.map((l) => l.ground)}
      {layers.map((l) => l.road)}
      {layers.map((l) => l.scenery)}
    </Svg>
  );
});

/** A small scene of one world, for the world picker cards. */
export function WorldPreview({ w, size }: { w: number; size: number }) {
  const look = worlds[w].look;
  const rnd = seeded(500 + w);
  return (
    <Svg width={size} height={size * 0.8} viewBox="0 0 200 160">
      <Ellipse cx={100} cy={118} rx={96} ry={36} fill={look.groundSide} />
      <Ellipse cx={100} cy={110} rx={96} ry={36} fill={look.ground} />
      <Ellipse cx={60} cy={104} rx={40} ry={16} fill={look.terrace[0]} />
      <Path d="M30 128 Q80 96 110 112 T180 96" stroke={look.path} strokeWidth={14} strokeLinecap="round" fill="none" />
      <Landmark x={140} y={104} look={look} />
      <Tree x={52} y={110} s={0.9} look={look} />
      <Bush x={92} y={128} s={0.7} colour={look.terrace[1]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Flower key={i} x={30 + rnd() * 140} y={100 + rnd() * 30} colour={['#FF8FC4', '#FFFFFF', '#FFD23F'][i % 3]} />
      ))}
    </Svg>
  );
}
