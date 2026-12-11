import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { candy, fonts, size, type CandyName } from '@/theme';

const S = 44;

/** The world number on one of Okio's scales, used on the world banner. */
export function ScaleBadge({ number, colour }: { number: number; colour: CandyName }) {
  const c = candy[colour];
  return (
    <View accessibilityLabel={`Mundo ${number}`} style={styles.badge}>
      <Svg width={S} height={S} viewBox="0 0 84 80" style={StyleSheet.absoluteFill}>
        <Path d="M12 10 C24 2 60 2 72 10 C81 16 82 34 79 45 C74 62 58 73 42 78 C26 73 10 62 5 45 C2 34 3 16 12 10Z" fill={c.top} />
      </Svg>
      <Text style={[styles.num, { color: c.on }]}>{number}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: S, height: S, alignItems: 'center', justifyContent: 'center', paddingBottom: 4 },
  num: { fontFamily: fonts.displayBold, fontSize: size.xl - 2 },
});
