import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { colors, fonts, size } from '@/theme';
import type { LessonState } from '@/data/worlds';
import { CheckIcon, LockIcon } from './icons';

const D = 76; // ball diameter
const BOX = D + 30;
const C = BOX / 2;
const R = D / 2;

/** Okio's own colours, plus a pale set for lessons that are still locked. */
const SCALES = {
  okio: { pink: '#F46FA8', purple: '#7B63E8', lime: '#B5E64A', line: '#9A5A62', base: '#C24E86' },
  boss: { pink: '#8E72F2', purple: '#5E45D6', lime: '#F46FA8', line: '#5A3F8F', base: '#4B32B5' },
  locked: { pink: '#E8E0F5', purple: '#D6CCF0', lime: '#E4EED6', line: '#B6A9CF', base: '#CFC4E6' },
};

/** One scale: a rounded top and a soft point at the bottom, like the plates on Okio's back. */
function scale(x: number, y: number, w: number, h: number) {
  return `M${x - w / 2} ${y} Q${x - w / 2} ${y + h * 0.62} ${x} ${y + h} Q${x + w / 2} ${y + h * 0.62} ${x + w / 2} ${y} A${w / 2} ${h * 0.42} 0 0 0 ${x - w / 2} ${y} Z`;
}

/** Rows of overlapping scales covering the ball, lower rows drawn over upper ones like roof tiles. */
const LAYOUT = (() => {
  const w = 22, h = 22, out: { d: string; k: number }[] = [];
  let i = 0;
  for (let row = 0, y = C - R - 10; y < C + R; row++, y += 11) {
    for (let x = C - R - (row % 2 ? 0 : w / 2); x < C + R + w; x += w - 3) {
      out.push({ d: scale(x, y, w, h), k: (i * 7 + row * 3) % 10 });
      i++;
    }
  }
  return out;
})();

/**
 * A lesson on the map, drawn as Okio curled into a ball: soft overlapping scales in Okio's pink,
 * purple and lime, with a cream face in the middle holding the number. done = a tick on the face,
 * current = bigger, glowing and floating, locked = pale scales with a lock, boss = purple ball with a star.
 */
export function LessonNode({ state, number, boss, onPress }: { state: LessonState; number: number; boss?: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  const float = useRef(new Animated.Value(0)).current;
  const current = state === 'current';
  const locked = state === 'locked';
  const grow = (current || boss ? 1.16 : 1) * (pressed ? 0.94 : 1);
  const pal = boss ? SCALES.boss : locked ? SCALES.locked : SCALES.okio;
  const id = `ball-${number}`;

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
  const pick = (k: number) => (k < 6 ? pal.pink : k < 9 ? pal.purple : pal.lime);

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
      <Svg width={BOX} height={BOX} style={StyleSheet.absoluteFill}>
        <Ellipse cx={C} cy={C + R + 5} rx={R * 0.8 * grow} ry={6} fill={colors.ink} opacity={0.16} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: float }, { scale: grow }] }]}>
        <Svg width={BOX} height={BOX}>
          <Defs>
            <ClipPath id={`${id}-clip`}>
              <Circle cx={C} cy={C} r={R} />
            </ClipPath>
            <RadialGradient id={`${id}-light`} cx="34%" cy="28%" r="80%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.35} />
              <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="1" stopColor="#2A1240" stopOpacity={0.28} />
            </RadialGradient>
          </Defs>
          {current && <Circle cx={C} cy={C} r={R + 11} fill="#FFD23F" opacity={0.35} />}
          {current && <Circle cx={C} cy={C} r={R + 5} fill={colors.white} opacity={0.7} />}
          <G clipPath={`url(#${id}-clip)`}>
            <Circle cx={C} cy={C} r={R} fill={pal.base} />
            {LAYOUT.map((s, i) => (
              <Path key={i} d={s.d} fill={pick(s.k)} stroke={pal.line} strokeWidth={1.2} strokeOpacity={0.55} />
            ))}
            <Circle cx={C} cy={C} r={R} fill={`url(#${id}-light)`} />
          </G>
          <Circle cx={C} cy={C} r={R - 0.6} fill="none" stroke={pal.line} strokeWidth={1.4} strokeOpacity={0.6} />
          {/* Okio's face peeking out of the ball */}
          <Ellipse cx={C} cy={C + 3} rx={19} ry={16} fill={locked ? '#F4F0FA' : colors.cream} stroke={pal.line} strokeWidth={1.4} strokeOpacity={0.6} />
        </Svg>
        <View style={styles.face}>
          {boss ? (
            <Text style={[styles.number, { color: SCALES.boss.base }]}>★</Text>
          ) : state === 'done' ? (
            <CheckIcon size={20} color={SCALES.okio.base} />
          ) : locked ? (
            <LockIcon size={17} color={SCALES.locked.line} />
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
  face: { position: 'absolute', left: 0, right: 0, top: C + 3 - 16, height: 32, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
});
