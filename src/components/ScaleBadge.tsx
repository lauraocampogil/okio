import { StyleSheet, Text, View } from 'react-native';
import { candy, colors, fonts, size, type CandyName } from '@/theme';

const S = 46;

/** Small cream circle with the world number, used on the world banner. */
export function ScaleBadge({ number, colour }: { number: number; colour: CandyName }) {
  return (
    <View accessibilityLabel={`Mundo ${number}`} style={styles.badge}>
      <Text style={[styles.num, { color: colour === 'okio' ? candy.pink.top : candy[colour].edge }]}>{number}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: S, height: S, borderRadius: S / 2, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: fonts.displayBold, fontSize: size.xl },
});
