import { StyleSheet } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Pose } from './Okio';
import { place } from './okioRig';

/** An accessory drawn on top of Okio's picture. */
export function Outfit({ id, pose, size }: { id: string; pose: Pose; size: number }) {
  const S = size;
  const { r, k, x: X, y: Y } = place(pose, S);
  const a = {
    head: [X(r.hat[0]) / S, Y(r.hat[1]) / S] as [number, number],
    neck: [X(r.neck[0]) / S, Y(r.neck[1]) / S, (r.neck[2] * k) / S] as [number, number, number],
  };
  let el: React.ReactNode = null;
  if (id === 'gorro') {
    const [x, y] = a.head;
    el = (
      <G transform={`translate(${x * S} ${y * S}) rotate(-12)`}>
        <Path d={`M${-S * 0.09} 0 L0 ${-S * 0.24} L${S * 0.09} 0 Z`} fill="#7C5CFF" />
        <Path d={`M${-S * 0.045} ${-S * 0.12} L${S * 0.045} ${-S * 0.12}`} stroke="#FFD23F" strokeWidth={S * 0.025} />
        <Circle cx={0} cy={-S * 0.25} r={S * 0.03} fill="#FF5FA2" />
      </G>
    );
  } else if (id === 'corona') {
    const [x, y] = a.head;
    const w = S * 0.22;
    el = (
      <G transform={`translate(${x * S - w / 2} ${y * S - S * 0.1})`}>
        <Path d={`M0 ${S * 0.1} L0 ${S * 0.02} L${w * 0.25} ${S * 0.06} L${w * 0.5} 0 L${w * 0.75} ${S * 0.06} L${w} ${S * 0.02} L${w} ${S * 0.1} Z`} fill="#FFD23F" stroke="#D9A400" strokeWidth={1.5} />
        <Circle cx={w * 0.5} cy={S * 0.065} r={S * 0.014} fill="#FF5FA2" />
      </G>
    );
  } else if (id === 'gafas') {
    // one lens over each measured eye, joined by a bridge, tilted with the head
    if (r.eyes.length === 2) {
      const [[lx, ly, lw, lh], [rx, ry, rw, rh]] = r.eyes;
      const lens = (cx: number, cy: number, w: number) => {
        const W = Math.max(w, 58) * k * 1.45;
        const H = W * 0.72;
        return { x: X(cx) - W / 2, y: Y(cy) - H / 2, W, H };
      };
      const L = lens(lx + lw / 2, ly + lh / 2, lw);
      const R = lens(rx + rw / 2, ry + rh / 2, rw);
      const c = [(L.x + R.x + R.W) / 2, (L.y + R.y + R.H) / 2];
      el = (
        <G transform={`rotate(${r.tilt} ${c[0]} ${c[1]})`}>
          <Rect x={L.x} y={L.y} width={L.W} height={L.H} rx={L.H * 0.42} fill="#1E1530" fillOpacity={0.92} />
          <Rect x={R.x} y={R.y} width={R.W} height={R.H} rx={R.H * 0.42} fill="#1E1530" fillOpacity={0.92} />
          <Path d={`M${L.x + L.W} ${L.y + L.H * 0.35} Q${(L.x + L.W + R.x) / 2} ${L.y + L.H * 0.15} ${R.x} ${R.y + R.H * 0.35}`} stroke="#1E1530" strokeWidth={Math.max(2, 5 * k)} fill="none" />
          <Path d={`M${L.x + L.W * 0.22} ${L.y + L.H * 0.3} l${L.W * 0.18} ${-L.H * 0.12}`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={Math.max(1.5, 4 * k)} strokeLinecap="round" />
          <Path d={`M${R.x + R.W * 0.22} ${R.y + R.H * 0.3} l${R.W * 0.18} ${-R.H * 0.12}`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={Math.max(1.5, 4 * k)} strokeLinecap="round" />
        </G>
      );
    }
  } else if (id === 'bufanda') {
    const [x, y, w] = a.neck;
    el = (
      <G transform={`translate(${x * S} ${y * S})`}>
        <Ellipse cx={0} cy={0} rx={(w * S) / 2} ry={S * 0.05} fill="#FF5FA2" />
        <Rect x={w * S * 0.12} y={0} width={S * 0.07} height={S * 0.16} rx={S * 0.02} fill="#FF5FA2" />
        <Path d={`M${(-w * S) / 2.4} ${-S * 0.01} L${(w * S) / 2.4} ${-S * 0.01}`} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2} strokeDasharray="4 6" />
      </G>
    );
  } else if (id === 'lazo') {
    const [x, y] = a.neck;
    const b = S * 0.07;
    el = (
      <G transform={`translate(${x * S} ${y * S})`}>
        <Path d={`M0 0 L${-b} ${-b * 0.7} L${-b} ${b * 0.7} Z`} fill="#7C5CFF" />
        <Path d={`M0 0 L${b} ${-b * 0.7} L${b} ${b * 0.7} Z`} fill="#7C5CFF" />
        <Circle cx={0} cy={0} r={b * 0.32} fill="#5A3BD9" />
      </G>
    );
  }
  // the drawing area reaches above Okio's head, so hats and crowns aren't cut off
  const pad = S * 0.35;
  return (
    <Svg width={S} height={S + pad} style={[StyleSheet.absoluteFill, { top: -pad, height: S + pad }]} pointerEvents="none">
      <G transform={`translate(0 ${pad})`}>{el}</G>
    </Svg>
  );
}
