import Svg, { Circle, Ellipse, Path, Polygon } from 'react-native-svg';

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
