import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { candy, colors, fonts, size } from '@/theme';
import type { LessonState } from '@/data/worlds';
import { CheckIcon, LockIcon } from './icons';

const W = 84;
const H = 80;
const SH = { x: 3, y: 5 };
const BOX_H = H + SH.y + 6;
/** One of Okio's scales: round on top, softly pointed at the bottom. */
const SCALE = 'M12 10 C24 2 60 2 72 10 C81 16 82 34 79 45 C74 62 58 73 42 78 C26 73 10 62 5 45 C2 34 3 16 12 10Z';
const LOCKED = { top: '#F1EDEA', edge: '#DDD6D0', on: '#9A92A6' };
const DONE = { top: '#E85A1F', edge: '#C9470F', on: '#FFF4EC' };

/**
 * A lesson on the map is one of Okio's scales, so the path reads like his back.
 * done = deep orange with a tick, current = bright orange, bigger, with an ink shadow and a flag, bobbing,
 * locked = pale grey with a lock (no skipping, ever), boss = a star. Pressing pushes the scale onto its shadow.
 */
export function LessonNode({ state, number, boss, onPress }: { state: LessonState; number: number; boss?: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  const bob = useRef(new Animated.Value(0)).current;
  const current = state === 'current';
  const tone = state === 'locked' ? LOCKED : state === 'done' ? DONE : candy.orange;
  const scale = current || boss ? 1.18 : 1;

  useEffect(() => {
    if (!current) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: -5, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [current, bob]);

  const press = pressed ? 1 : 0;
  const label = boss ? 'Jefe final' : `Lección ${number}`;
  const stateLabel = state === 'done' ? 'hecha' : current ? 'siguiente' : 'bloqueada';

  return (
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
      <Animated.View style={{ transform: [{ translateY: bob }, { scale }] }}>
        <Svg width={W + SH.x} height={BOX_H} viewBox={`0 0 ${W + SH.x} ${BOX_H}`}>
          {current ? (
            <Path d={SCALE} fill={colors.ink} transform={`translate(${SH.x} ${SH.y})`} />
          ) : (
            <Path d={SCALE} fill={tone.edge} transform="translate(0 4)" />
          )}
          <Path d={SCALE} fill={tone.top} transform={`translate(${press * (current ? SH.x : 0)} ${press * (current ? SH.y : 4)})`} />
        </Svg>
        <View style={[styles.face, { top: 24 + press * 4, left: press * (current ? SH.x : 0) }]}>
          {boss ? (
            <Text style={[styles.number, { color: tone.on }]}>★</Text>
          ) : current ? (
            <Svg width={26} height={26} viewBox="0 0 24 24">
              <Path d="M6 3v19" stroke={colors.ink} strokeWidth={3} strokeLinecap="round" />
              <Path d="M7 4h11l-3 4.5 3 4.5H7z" fill={colors.ink} />
            </Svg>
          ) : state === 'done' ? (
            <CheckIcon size={24} color={tone.on} />
          ) : state === 'locked' ? (
            <LockIcon size={18} color={tone.on} />
          ) : (
            <Text style={[styles.number, { color: tone.on }]}>{number}</Text>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

export const NODE_SIZE = { w: W, h: BOX_H, groundY: H / 2 + 6 };

const styles = StyleSheet.create({
  hit: { width: W + SH.x, height: BOX_H },
  face: { position: 'absolute', width: W, height: 30, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.displayBold, fontSize: size.lg + 2 },
});
