import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { candy, colors, fonts, size } from '@/theme';
import type { LessonState } from '@/data/worlds';
import { CheckIcon, LockIcon } from './icons';

const D = 72; // orb diameter
const BOX = D + 28;

/** Mix a hex colour with white (0 = colour, 1 = white). */
function tint(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (255 - c) * amount));
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * A lesson on the map, drawn as a small soft orb, like a tiny planet: light from the top left,
 * a deeper tone at the bottom and a soft shadow on the ground. done = pink with a tick,
 * current = bigger yellow orb with a glow that floats, locked = pale lilac with a lock, boss = purple with a star.
 */
export function LessonNode({ state, number, boss, onPress }: { state: LessonState; number: number; boss?: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  const float = useRef(new Animated.Value(0)).current;
  const current = state === 'current';
  const scale = (current || boss ? 1.18 : 1) * (pressed ? 0.94 : 1);
  const tone = boss ? candy.purple : state === 'done' ? candy.pink : current ? candy.yellow : candy.locked;
  const id = `orb-${number}-${state}`;

  useEffect(() => {
    if (!current) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: -6, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [current, float]);

  const label = boss ? 'Jefe final' : `Lección ${number}`;
  const stateLabel = state === 'done' ? 'hecha' : current ? 'siguiente' : 'bloqueada';
  const c = BOX / 2;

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
      {/* ground shadow stays put while the orb floats */}
      <Svg width={BOX} height={BOX} style={StyleSheet.absoluteFill}>
        <Ellipse cx={c} cy={c + D / 2 + 4} rx={D * 0.42 * scale} ry={6} fill={colors.ink} opacity={0.16} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: float }, { scale }] }]}>
        <Svg width={BOX} height={BOX}>
          <Defs>
            <RadialGradient id={id} cx="36%" cy="30%" r="75%">
              <Stop offset="0" stopColor={tint(tone.top, 0.45)} />
              <Stop offset="0.55" stopColor={tone.top} />
              <Stop offset="1" stopColor={tone.edge} />
            </RadialGradient>
          </Defs>
          {current && <Circle cx={c} cy={c} r={D / 2 + 10} fill={tone.top} opacity={0.28} />}
          {current && <Circle cx={c} cy={c} r={D / 2 + 5} fill={colors.white} opacity={0.55} />}
          <Circle cx={c} cy={c} r={D / 2} fill={`url(#${id})`} />
        </Svg>
        <View style={styles.content}>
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
      </Animated.View>
    </Pressable>
  );
}

export const NODE_SIZE = { w: BOX, h: BOX };

const styles = StyleSheet.create({
  hit: { width: BOX, height: BOX },
  content: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.displayBold, fontSize: size.xl + 2 },
});
