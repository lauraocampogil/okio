import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

/**
 * A small flat portrait for the people you practise with (Marta, Dani, Sara…).
 * Same simple style for everyone: a soft background, shoulders, a face with two dots and a smile,
 * and one of a few hair shapes. Known names have a fixed look; any other name gets one from its letters.
 */
type Hair = 'short' | 'long' | 'bun' | 'curly' | 'bob' | 'side';
type Look = { bg: string; skin: string; hair: string; shirt: string; style: Hair };

const LOOKS: Record<string, Look> = {
  Marta: { bg: '#FFE3D3', skin: '#F2C3A0', hair: '#5A3522', shirt: '#4F7BD9', style: 'bun' },
  Dani: { bg: '#E3EEFF', skin: '#D9A27C', hair: '#2B2126', shirt: '#2F9E74', style: 'short' },
  Sara: { bg: '#EAF6E6', skin: '#F5D2B8', hair: '#B5532B', shirt: '#7A5AE0', style: 'long' },
  Pablo: { bg: '#FFF2CC', skin: '#E9B48E', hair: '#3B2A20', shirt: '#E0533D', style: 'curly' },
  Lucía: { bg: '#F1E6FF', skin: '#8D5A3B', hair: '#1E1715', shirt: '#F2A33A', style: 'bob' },
};
const BG = ['#FFE3D3', '#E3EEFF', '#EAF6E6', '#FFF2CC', '#F1E6FF', '#E6F4F7'];
const SKIN = ['#F5D2B8', '#E9B48E', '#D9A27C', '#B97A55', '#8D5A3B', '#F2C3A0'];
const HAIR = ['#2B2126', '#5A3522', '#B5532B', '#3B2A20', '#1E1715', '#C9A15A'];
const SHIRT = ['#4F7BD9', '#2F9E74', '#7A5AE0', '#E0533D', '#F2A33A', '#23212A'];
const STYLES: Hair[] = ['short', 'long', 'bun', 'curly', 'bob', 'side'];

function lookFor(name: string): Look {
  if (LOOKS[name]) return LOOKS[name];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const at = (list: string[] | Hair[], k: number) => list[Math.floor(h / k) % list.length];
  return { bg: at(BG, 1) as string, skin: at(SKIN, 7) as string, hair: at(HAIR, 13) as string, shirt: at(SHIRT, 17) as string, style: at(STYLES, 23) as Hair };
}

function HairBack({ style, color }: { style: Hair; color: string }) {
  if (style === 'long') return <Path d="M17 30c0-11 6-18 15-18s15 7 15 18v18H17z" fill={color} />;
  if (style === 'bob') return <Path d="M18 31c0-11 6-18 14-18s14 7 14 18v8c0 2-2 3-4 3H22c-2 0-4-1-4-3z" fill={color} />;
  return null;
}
function HairFront({ style, color }: { style: Hair; color: string }) {
  switch (style) {
    case 'short':
      return <Path d="M21 28c0-8 5-13 11-13s11 5 11 12c-3-3-7-4-11-4s-8 2-11 5z" fill={color} />;
    case 'side':
      return <Path d="M21 29c0-9 5-14 11-14s11 5 11 13c-6-1-12-4-15-8-1 4-4 7-7 9z" fill={color} />;
    case 'curly':
      return (
        <G fill={color}>
          <Circle cx={23} cy={24} r={5} />
          <Circle cx={29} cy={19} r={5.5} />
          <Circle cx={36} cy={19} r={5.5} />
          <Circle cx={41} cy={24} r={5} />
          <Circle cx={32} cy={22} r={5} />
        </G>
      );
    case 'bun':
      return (
        <G fill={color}>
          <Circle cx={32} cy={11} r={5.5} />
          <Path d="M21 29c0-9 5-14 11-14s11 5 11 14c-2-4-6-7-11-7s-9 3-11 7z" />
        </G>
      );
    case 'long':
    case 'bob':
      return <Path d="M21 30c0-9 5-15 11-15s11 6 11 15c-4-2-7-6-9-10-3 5-8 8-13 10z" fill={color} />;
  }
}

export function PersonAvatar({ name, size = 40 }: { name: string; size?: number }) {
  const l = lookFor(name);
  const id = `clip-${name.replace(/[^a-z]/gi, '') || 'p'}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel={name}>
      <Defs>
        <ClipPath id={id}>
          <Circle cx={32} cy={32} r={32} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${id})`}>
        <Rect width={64} height={64} fill={l.bg} />
        <HairBack style={l.style} color={l.hair} />
        <Path d="M12 64c1-10 9-16 20-16s19 6 20 16z" fill={l.shirt} />
        <Rect x={28} y={40} width={8} height={9} rx={3} fill={l.skin} />
        <Circle cx={32} cy={30} r={11} fill={l.skin} />
        <HairFront style={l.style} color={l.hair} />
        <Circle cx={28} cy={31} r={1.4} fill="#23212A" />
        <Circle cx={36} cy={31} r={1.4} fill="#23212A" />
        <Path d="M28.5 35.5c1.9 1.7 5.1 1.7 7 0" stroke="#23212A" strokeWidth={1.5} strokeLinecap="round" fill="none" />
      </G>
    </Svg>
  );
}
