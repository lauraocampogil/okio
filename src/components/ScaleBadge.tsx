import { Text, View, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { candy, colors, fonts, outline, size, type CandyName } from '@/theme';

const S = 52;

/** Layered arcs like the rings on one of Okio's scales, centred low in the circle. */
function arc(r: number) {
  return `M${26 - r} 36 A${r} ${r} 0 0 1 ${26 + r} 36`;
}

/** Round cream medallion with the world number inside nested scale rings. Used on the world banner. */
export function ScaleBadge({ number, colour }: { number: number; colour: CandyName }) {
  const c = candy[colour];
  return (
    <View accessibilityLabel={`Mundo ${number}`} style={styles.wrap}>
      <Svg width={S} height={S} viewBox="0 0 52 52">
        <Circle cx={26} cy={26} r={24} fill={colors.cream} stroke={outline.color} strokeWidth={outline.width} />
        <Path d={arc(21)} stroke={c.edge} strokeWidth={4} strokeLinecap="round" fill="none" />
        <Path d={arc(14)} stroke={c.top} strokeWidth={4} strokeLinecap="round" fill="none" />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.num, { color: c.edge }]}>{number}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: S, height: S },
  center: { position: 'absolute', left: 0, right: 0, top: 22, alignItems: 'center' },
  num: { fontFamily: fonts.displayBold, fontSize: size.md, lineHeight: size.md * 1.1 },
});
