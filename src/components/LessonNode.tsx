import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { breath, colors, fonts, glow, size } from '@/theme';
import type { LessonState } from '@/data/worlds';
import { CheckIcon, LockIcon } from './icons';

const D = 64; // orb diameter
const BOX = D + 56; // room for the aura
const C = BOX / 2;
const R = D / 2;

/** Light for each state: the orb's core, its middle and its rim, and the aura around it. */
const LIGHT = {
  done: { core: glow.peach, mid: glow.coral, rim: glow.lilac, aura: glow.coral, auraO: 0.35 },
  current: { core: '#FFFFFF', mid: glow.peach, rim: glow.pink, aura: glow.peach, auraO: 0.6 },
  locked: { core: 'rgba(255,255,255,0.22)', mid: 'rgba(183,160,255,0.16)', rim: 'rgba(134,188,255,0.12)', aura: glow.sky, auraO: 0.08 },
  boss: { core: glow.mint, mid: glow.sky, rim: glow.lilac, aura: glow.sky, auraO: 0.4 },
};

/**
 * A lesson on the map: a small orb of soft light. Done lessons glow warm with a tick,
 * the next one is brighter and breathes slowly, locked ones are faint glass with a lock,
 * and the boss is a cool mint-and-sky orb with a star.
 */
export function LessonNode({ state, number, boss, onPress }: { state: LessonState; number: number; boss?: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  const breathe = useRef(new Animated.Value(0)).current;
  const current = state === 'current';
  const locked = state === 'locked';
  const light = boss && !locked ? LIGHT.boss : boss ? { ...LIGHT.boss, auraO: 0.15 } : LIGHT[state];
  const id = `orb-${number}`;

  useEffect(() => {
    if (!current) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: breath.in, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: breath.out, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [current, breathe]);

  const base = (current ? 1.15 : boss ? 1.2 : 1) * (pressed ? 0.94 : 1);
  const scale = current ? breathe.interpolate({ inputRange: [0, 1], outputRange: [base, base * 1.06] }) : base;
  const auraOpacity = current ? breathe.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] }) : 1;
  const label = boss ? 'Jefe final' : `Lección ${number}`;
  const stateLabel = state === 'done' ? 'hecha' : current ? 'siguiente' : 'bloqueada';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${stateLabel}`}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {});
        onPress();
      }}
      style={styles.hit}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: auraOpacity, transform: [{ scale }] }]}>
        <Svg width={BOX} height={BOX}>
          <Defs>
            <RadialGradient id={`${id}-aura`} cx="50%" cy="50%" r="50%">
              <Stop offset="0.45" stopColor={light.aura} stopOpacity={light.auraO} />
              <Stop offset="1" stopColor={light.aura} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id={`${id}-orb`} cx="40%" cy="34%" r="70%">
              <Stop offset="0" stopColor={light.core} />
              <Stop offset="0.5" stopColor={light.mid} />
              <Stop offset="1" stopColor={light.rim} />
            </RadialGradient>
          </Defs>
          <Circle cx={C} cy={C} r={BOX / 2} fill={`url(#${id}-aura)`} />
          <Circle cx={C} cy={C} r={R} fill={`url(#${id}-orb)`} />
          {locked && <Circle cx={C} cy={C} r={R - 0.5} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1} />}
        </Svg>
        <View style={styles.content}>
          {boss ? (
            <Text style={[styles.number, { color: locked ? colors.muted : colors.ink }]}>★</Text>
          ) : state === 'done' ? (
            <CheckIcon size={22} color={colors.ink} />
          ) : locked ? (
            <LockIcon size={17} color={colors.muted} />
          ) : (
            <Text style={styles.number}>{number}</Text>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

export const NODE_SIZE = { w: BOX, h: BOX };

const styles = StyleSheet.create({
  hit: { width: BOX, height: BOX },
  content: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
});
