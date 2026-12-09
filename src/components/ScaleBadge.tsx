import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, size, type CandyName } from '@/theme';

const S = 44;

/** Small frosted circle with the world number, used on the world banner. */
export function ScaleBadge({ number }: { number: number; colour?: CandyName }) {
  return (
    <View accessibilityLabel={`Mundo ${number}`} style={styles.badge}>
      <Text style={styles.num}>{number}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: S, height: S, borderRadius: S / 2, backgroundColor: 'rgba(255, 255, 255, 0.55)', alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
});
