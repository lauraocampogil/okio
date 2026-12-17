import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { candy, colors, fonts, radius, size, space } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * "Tu día": one ring in three parts, like activity rings. A day counts when you do the three:
 * one conversation, one short lesson, one real mission. A nearly-closed ring gives a reason to finish.
 */
export function DayRing({ talk, lesson, mission, streak }: { talk: boolean; lesson: boolean; mission: boolean; streak: number }) {
  const parts = [
    { key: 'talk', on: talk, label: 'Conversación' },
    { key: 'lesson', on: lesson, label: 'Lección' },
    { key: 'mission', on: mission, label: 'Misión real' },
  ];
  const done = parts.filter((x) => x.on).length;
  const R = 42;
  const C = 2 * Math.PI * R;
  const seg = C / 3;
  const gap = 10;
  const fill = useRef(parts.map((x) => new Animated.Value(x.on ? 1 : 0))).current;
  const first = useRef(true);
  useEffect(() => {
    parts.forEach((x, n) =>
      Animated.timing(fill[n], { toValue: x.on ? 1 : 0, duration: first.current ? 0 : 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(),
    );
    if (!first.current && done === 3) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    first.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [talk, lesson, mission]);

  return (
    <View style={s.card} accessibilityLabel={`Tu día: ${done} de 3. Racha de ${streak} días.`}>
      <Svg width={104} height={104} viewBox="0 0 104 104">
        <G rotation={-90} origin="52, 52">
          {parts.map((x, n) => (
            <G key={x.key} rotation={n * 120} origin="52, 52">
              <Circle cx={52} cy={52} r={R} stroke="#E2DED8" strokeWidth={12} fill="none" strokeDasharray={`${seg - gap} ${C}`} strokeLinecap="round" />
              <AnimatedCircle
                cx={52}
                cy={52}
                r={R}
                stroke={candy.orange.top}
                strokeWidth={12}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={fill[n].interpolate({ inputRange: [0, 1], outputRange: [`0 ${C}`, `${seg - gap} ${C}`] })}
              />
            </G>
          ))}
        </G>
      </Svg>
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={s.title}>{done === 3 ? '¡Día completo!' : `Tu día: ${done} de 3`}</Text>
        {parts.map((x) => (
          <View key={x.key} style={s.row}>
            <View style={[s.dot, x.on && { backgroundColor: candy.orange.top }]} />
            <Text style={[s.label, x.on && { color: colors.ink }]}>{x.label}</Text>
          </View>
        ))}
        <Text style={s.streak}>🔥 {streak} {streak === 1 ? 'día' : 'días'} de racha</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.lg, backgroundColor: colors.card, borderRadius: radius.xl, padding: space.lg },
  title: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#E2DED8" },
  label: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted },
  streak: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.edge, marginTop: 2 },
});
