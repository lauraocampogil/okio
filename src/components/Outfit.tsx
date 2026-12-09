import { StyleSheet } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Pose } from './Okio';

/** Where Okio's head, eyes and neck are in each pose, as fractions of the image box. */
const anchors: Record<Pose, { head: [number, number]; eyes: [number, number, number]; neck: [number, number, number] }> = {
  wave: { head: [0.43, 0.04], eyes: [0.41, 0.31, 0.38], neck: [0.44, 0.53, 0.42] },
  mic: { head: [0.37, 0.04], eyes: [0.36, 0.3, 0.38], neck: [0.39, 0.5, 0.42] },
  head: { head: [0.47, 0.03], eyes: [0.48, 0.56, 0.56], neck: [0.5, 0.95, 0.6] },
  ball: { head: [0.5, 0.05], eyes: [0.5, 0.45, 0.3], neck: [0.5, 0.8, 0.4] },
};

/** An accessory drawn on top of Okio's picture. */
export function Outfit({ id, pose, size }: { id: string; pose: Pose; size: number }) {
  const a = anchors[pose];
  const S = size;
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
    const [x, y, w] = a.eyes;
    const r = w * S * 0.2;
    el = (
      <G transform={`translate(${x * S} ${y * S})`}>
        <Rect x={-w * S * 0.48} y={-r * 0.8} width={r * 2.1} height={r * 1.5} rx={r * 0.5} fill="#1E1530" />
        <Rect x={w * S * 0.48 - r * 2.1} y={-r * 0.8} width={r * 2.1} height={r * 1.5} rx={r * 0.5} fill="#1E1530" />
        <Path d={`M${-w * S * 0.48 + r * 2.1} ${-r * 0.3} L${w * S * 0.48 - r * 2.1} ${-r * 0.3}`} stroke="#1E1530" strokeWidth={3} />
      </G>
    );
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
