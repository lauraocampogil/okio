import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { candy, colors, depth, fonts, radius, size } from '@/theme';
import type { LessonState } from '@/data/worlds';
import { CheckIcon, LockIcon } from './icons';

const W = 74;
const H = 52;

/**
 * A lesson on the map: a glossy candy disc seen from slightly above.
 * done = pink with a tick, current = big yellow disc that bobs, locked = lavender with a lock.
 */
export function LessonNode({ state, number, boss, onPress }: { state: LessonState; number: number; boss?: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  const bob = useRef(new Animated.Value(0)).current;
  const current = state === 'current';
  const scale = current || boss ? 1.25 : 1;
  const tone = boss && state === 'locked' ? candy.yellow : state === 'done' ? candy.pink : current ? candy.yellow : candy.locked;

  useEffect(() => {
    if (!current) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: -6, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [current, bob]);

  const label = boss ? 'Jefe final' : `Lección ${number}`;
  const stateLabel = state === 'done' ? 'hecha' : current ? 'siguiente' : 'bloqueada';

  return (
    <Animated.View style={{ transform: [{ translateY: bob }, { scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${stateLabel}`}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          onPress();
        }}
        style={styles.hit}
      >
        <View style={styles.ground} />
        {current && <View style={styles.ring} />}
        <View style={[styles.edge, { backgroundColor: tone.edge }]} />
        <View style={[styles.top, { backgroundColor: tone.top, transform: [{ translateY: pressed ? depth.lg : 0 }] }]}>
          <View style={styles.shine} />
          {boss ? (
            <Text style={[styles.number, { color: tone.on }]}>★</Text>
          ) : state === 'done' ? (
            <CheckIcon color={colors.white} />
          ) : state === 'locked' ? (
            <LockIcon color={tone.on} />
          ) : (
            <Text style={[styles.number, { color: tone.on }]}>{number}</Text>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export const NODE_SIZE = { w: W, h: H + depth.lg };

const styles = StyleSheet.create({
  hit: { width: W, height: H + depth.lg, alignItems: 'center' },
  ring: {
    position: 'absolute',
    top: -10,
    width: W + 24,
    height: H + 24,
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: colors.white,
    opacity: 0.8,
  },
  ground: { position: 'absolute', top: depth.lg + H * 0.55, width: W + 14, height: H * 0.6, borderRadius: radius.pill, backgroundColor: colors.ink, opacity: 0.18 },
  edge: { position: 'absolute', top: depth.lg, width: W, height: H, borderRadius: radius.pill },
  top: { width: W, height: H, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shine: { position: 'absolute', top: 7, left: 16, width: 26, height: 9, borderRadius: radius.pill, backgroundColor: colors.white, opacity: 0.55 },
  number: { fontFamily: fonts.displayBold, fontSize: size.lg },
});
