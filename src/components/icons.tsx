import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

type IconProps = { size?: number; color: string };

/** Route: a soft map pin. */
export function RouteIcon({ size = 28, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d="M14 2c6.6 0 11 4.6 11 10.4C25 19.8 14 27 14 27S3 19.8 3 12.4C3 6.6 7.4 2 14 2z" fill={color} />
      <Circle cx={14} cy={12} r={4} fill="#111111" />
    </Svg>
  );
}

/** Missions: a chunky star with rounded points. */
export function MissionIcon({ size = 28, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Polygon
        points="14,3 17.4,10.3 25.4,11.1 19.4,16.5 21.1,24.3 14,20.3 6.9,24.3 8.6,16.5 2.6,11.1 10.6,10.3"
        fill={color}
        stroke={color}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Okio's face: orange dome, cream face, two eyes and yellow cheeks. */
export function OkioFaceIcon({ size = 30, dim = false }: { size?: number; dim?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30" opacity={dim ? 0.75 : 1}>
      <Path d="M2 25C2 11 7.5 2 15 2s13 9 13 23c0 2.6-3 3.5-13 3.5S2 27.6 2 25z" fill="#FF8A2B" />
      <Path d="M9 8a3 3 0 0 0 6 0M15 8a3 3 0 0 0 6 0" stroke="#E0661A" strokeWidth={1.5} fill="none" />
      <Ellipse cx={15} cy={19} rx={9.5} ry={7} fill="#FFE9CC" />
      <Circle cx={11} cy={17.5} r={1.8} fill="#111111" />
      <Circle cx={19} cy={17.5} r={1.8} fill="#111111" />
      <Ellipse cx={15} cy={21} rx={2} ry={1.3} fill="#C9844F" />
      <Circle cx={7.5} cy={21.5} r={1.6} fill="#FFD23F" />
      <Circle cx={22.5} cy={21.5} r={1.6} fill="#FFD23F" />
    </Svg>
  );
}

/** Profile: a soft person shape. */
export function ProfileIcon({ size = 28, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle cx={14} cy={8} r={6} fill={color} />
      <Path d="M3 25c0-7 5-11 11-11s11 4 11 11c0 1.8-2 2.3-11 2.3S3 26.8 3 25z" fill={color} />
    </Svg>
  );
}

/** Social battery (replaces hearts). */
export function BatteryIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M3 6.5C3 5.1 4.1 4 5.5 4h9C15.9 4 17 5.1 17 6.5v7c0 1.4-1.1 2.5-2.5 2.5h-9C4.1 16 3 14.9 3 13.5z" fill={color} />
      <Path d="M17.5 8.2h.8c.4 0 .7.3.7.7v2.2c0 .4-.3.7-.7.7h-.8z" fill={color} />
      <Path d="M10.8 5.8 7 10.6h2.8L9 14.2l3.9-4.9h-2.9z" fill="#FFFFFF" />
    </Svg>
  );
}

export function CoinIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Circle cx={10} cy={10} r={8.5} fill="#FFD23F" />
      <Circle cx={10} cy={10} r={5} fill="#FFE98A" />
    </Svg>
  );
}

/** Streak ("days without hiding"). */
export function FlameIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M10 19c-4.2 0-7-2.8-7-6.6 0-3.5 2.4-5.2 3.8-8 .7 2 1.8 3.2 3.2 3.2 0-2.8 1-4.9 3.1-6.6.4 3.5 3.9 5.6 3.9 11.4 0 3.8-2.8 6.6-7 6.6z" fill={color} />
    </Svg>
  );
}

export function CheckIcon({ size = 22, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22">
      <Path d="M4.5 11.5l4.2 4.2L17.5 6.5" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function LockIcon({ size = 20, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M6.5 8.5V6.8a3.5 3.5 0 0 1 7 0v1.7" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <Path d="M4 10.5C4 9.4 4.9 8.5 6 8.5h8c1.1 0 2 .9 2 2v5c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2z" fill={color} />
    </Svg>
  );
}

/** Back: same chunky, rounded stroke as the nav icons. */
export function BackIcon({ size = 28, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d="M17.5 5.5 9 14l8.5 8.5" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** Close: same chunky, rounded stroke as the nav icons. */
export function CloseIcon({ size = 28, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d="M7.5 7.5l13 13M20.5 7.5l-13 13" stroke={color} strokeWidth={4.5} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** Microphone, chunky and filled like the nav icons. */
export function MicIcon({ size = 28, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d="M14 2.5c2.9 0 5 2.2 5 5v6c0 2.8-2.1 5-5 5s-5-2.2-5-5v-6c0-2.8 2.1-5 5-5z" fill={color} />
      <Path d="M6 13c0 4.6 3.6 8 8 8s8-3.4 8-8M14 21v4.5" stroke={color} strokeWidth={3} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/* ---------- Okio's house: illustrated icons, same chunky solid style ---------- */

const INK = '#5A3A2E';

/** Ants (food for Okio): three little ants in a row. */
export function AntsIcon({ size = 40 }: { size?: number }) {
  const ant = (x: number, y: number, s: number) => (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M-6 -4l-3 -3M-2 -4l-1 -4M3 -4l1 -4M6 -3l3 -3M-6 3l-3 3M0 4v4M6 3l3 3" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      <Ellipse cx={-6} cy={0} rx={3.6} ry={3.2} fill={INK} />
      <Ellipse cx={0} cy={0} rx={2.8} ry={2.6} fill={INK} />
      <Ellipse cx={6.5} cy={0} rx={4.4} ry={3.6} fill={INK} />
    </G>
  );
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Ellipse cx={20} cy={30} rx={17} ry={6} fill="#F5D7A8" />
      {ant(12, 18, 0.85)}
      {ant(27, 24, 1)}
      {ant(14, 30, 0.7)}
    </Svg>
  );
}

/** Backpack (send Okio on an adventure). */
export function BackpackIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M14 9a6 6 0 0 1 12 0" stroke="#5A3BD9" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Rect x={7} y={9} width={26} height={27} rx={9} fill="#FF7A3D" />
      <Rect x={11} y={21} width={18} height={11} rx={4} fill="#5A3BD9" />
      <Rect x={18} y={19} width={4} height={6} rx={2} fill="#FFD23F" />
      <Rect x={10} y={13} width={20} height={4} rx={2} fill="#9E85FF" />
    </Svg>
  );
}

/** Gift (Okio came back with something). */
export function GiftIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M20 13c-3-6-10-6-9-1 1 3 6 2 9 1zM20 13c3-6 10-6 9-1-1 3-6 2-9 1z" fill="#FF5FA2" />
      <Rect x={6} y={13} width={28} height={8} rx={3} fill="#FF8FC4" />
      <Rect x={8} y={20} width={24} height={16} rx={4} fill="#FFB3D6" />
      <Rect x={18} y={13} width={4} height={23} fill="#FF5FA2" />
    </Svg>
  );
}

/** Hanger (the wardrobe). */
export function HangerIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M20 13v-2.5a3.5 3.5 0 1 0-3.5-3.5" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <Path d="M20 13L4 25c-1.6 1.2-.8 3 1.2 3h29.6c2 0 2.8-1.8 1.2-3z" fill="#E29A45" />
      <Path d="M20 17L9 25h22z" fill="#FFE9D2" />
      <Rect x={9} y={28} width={22} height={9} rx={3} fill="#FF8FC4" />
    </Svg>
  );
}

/** Hideout (streak freeze): a burrow Okio can hide in. */
export function HideoutIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M3 34c0-13 7.6-23 17-23s17 10 17 23z" fill="#8DC51F" />
      <Path d="M10 34c0-8 4.5-14 10-14s10 6 10 14z" fill="#3B2A1F" />
      <Circle cx={16.5} cy={28} r={1.6} fill="#FFFFFF" />
      <Circle cx={23.5} cy={28} r={1.6} fill="#FFFFFF" />
      <Path d="M6 16l2-4M33 15l-1-4M20 8V4" stroke="#B6F23B" strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Coins: a stack that grows with the pack (1 small, 2 medium, 3 big bag). */
export function CoinStackIcon({ size = 44, level = 1 }: { size?: number; level?: 1 | 2 | 3 }) {
  const coin = (x: number, y: number) => (
    <G key={`${x}-${y}`}>
      <Ellipse cx={x} cy={y + 2.5} rx={8} ry={3.5} fill="#D9A400" />
      <Ellipse cx={x} cy={y} rx={8} ry={3.5} fill="#FFD23F" />
    </G>
  );
  const stack = (x: number, n: number) => Array.from({ length: n }, (_, i) => coin(x, 36 - i * 5));
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      {level === 3 ? (
        <>
          <Path d="M14 14c-6 4-10 11-10 18 0 6 4 9 18 9s18-3 18-9c0-7-4-14-10-18z" fill="#C9802F" />
          <Path d="M15 9h14l-3 6H18z" fill="#A9631E" />
          <Circle cx={22} cy={29} r={7} fill="#FFD23F" />
          <Path d="M22 25v8M19.5 27h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" stroke="#D9A400" strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </>
      ) : level === 2 ? (
        <>
          {stack(15, 4)}
          {stack(29, 2)}
        </>
      ) : (
        stack(22, 3)
      )}
    </Svg>
  );
}

/** Mood faces for the daily check-in (1 = awful … 5 = great), drawn like Okio's eyes. */
export function MoodFace({ n, size = 36 }: { n: number; size?: number }) {
  const fill = ['#C9B8FF', '#BFD8FF', '#FFE9A8', '#C9F27A', '#FFB3D6'][n - 1];
  const mouth = ['M12 27q6-5 12 0', 'M12 26q6-2 12 0', 'M12 25h12', 'M12 24q6 4 12 0', 'M11 23q7 7 14 0'][n - 1];
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      <Circle cx={18} cy={18} r={16} fill={fill} />
      {n === 1 ? (
        <Path d="M10 14l4 2M26 14l-4 2" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      ) : (
        <>
          <Circle cx={12.5} cy={15} r={2.2} fill={INK} />
          <Circle cx={23.5} cy={15} r={2.2} fill={INK} />
        </>
      )}
      <Path d={mouth} stroke={INK} strokeWidth={2.4} fill={n === 5 ? INK : 'none'} strokeLinecap="round" />
    </Svg>
  );
}
