import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/**
 * The moment the day counts: the week's days fill in one by one up to today, the flame lights,
 * and the phone gives one success vibration. Glides and fades only, no bounce.
 */
export function StreakCelebration({ days }: { days: number }) {
  const shown = Math.min(7, Math.max(days, 1));
  const cells = useRef(Array.from({ length: 7 }, () => new Animated.Value(0))).current;
  const flame = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anims = cells.slice(0, shown).map((v, n) =>
      Animated.timing(v, { toValue: 1, duration: 260, delay: n === shown - 1 ? 200 : 0, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    );
    Animated.sequence([
      Animated.stagger(90, anims),
      Animated.timing(flame, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}), 90 * shown + 450);
    return () => clearTimeout(t);
  }, [cells, flame, shown]);
  return (
    <View style={s.card} accessibilityLabel={`Racha de ${days} días`}>
      <Animated.Text style={[s.flame, { opacity: flame, transform: [{ scale: flame.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }]}>🔥</Animated.Text>
      <Text style={s.title}>{days === 1 ? '¡Día 1 de tu racha!' : `¡${days} días seguidos!`}</Text>
      <View style={s.week}>
        {cells.map((v, n) => (
          <View key={n} style={s.cell}>
            <Animated.View style={[StyleSheet.absoluteFill, s.cellOn, { opacity: v }]} />
            <Text style={[s.cellText, n < shown && { color: '#FFFFFF' }]}>{n < shown ? '✓' : ''}</Text>
          </View>
        ))}
      </View>
      <Text style={s.sub}>{days === 1 ? 'Vuelve mañana para que no se apague.' : 'Okio está orgullosísimo. No se lo digas.'}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { alignSelf: 'stretch', alignItems: 'center', gap: space.sm, backgroundColor: '#FFF4EE', borderRadius: radius.xl, padding: space.lg },
  flame: { fontSize: 44 },
  title: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  week: { flexDirection: 'row', gap: 6 },
  cell: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.creamDeep, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  cellOn: { backgroundColor: candy.orange.top, borderRadius: 17 },
  cellText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted },
  sub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.inkSoft },
});
