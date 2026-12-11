import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { candy, colors, fonts, size } from '@/theme';
import type { LessonState } from '@/data/worlds';
import { CheckIcon, LockIcon } from './icons';

const W = 96;
const RY = 22; // half-height of the stone's top face
const T = 11; // thickness of the stone
const BOX_H = RY * 2 + T + 14;
const SAND = { top: '#EBDCC3', edge: '#D3BC98', on: '#8C6A46' };

/**
 * A lesson on the map: a flat stepping stone on the path (picture-book style, flat colours).
 * done = pink with a tick, current = bigger purple stone with a white ring and a flag, bobbing gently,
 * locked = sand with a brown lock, boss = a star. Pressing sinks the top into the stone.
 */
export function LessonNode({ state, number, boss, onPress }: { state: LessonState; number: number; boss?: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  const bob = useRef(new Animated.Value(0)).current;
  const current = state === 'current';
  const tone = state === 'locked' ? SAND : state === 'done' ? candy.pink : candy.purple;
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

  const drop = pressed ? T - 3 : 0;
  const cx = W / 2;
  const cy = RY + 4;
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
        <Svg width={W} height={BOX_H}>
          {/* contact shadow on the ground */}
          <Ellipse cx={cx} cy={cy + T + 4} rx={W / 2 - 2} ry={RY} fill={colors.ink} opacity={0.12} />
          {/* the stone's side */}
          <Ellipse cx={cx} cy={cy + T} rx={W / 2 - 4} ry={RY} fill={tone.edge} />
          {/* the top face, which sinks when pressed */}
          <Ellipse cx={cx} cy={cy + drop} rx={W / 2 - 4} ry={RY} fill={tone.top} stroke={current ? colors.white : 'none'} strokeWidth={current ? 4 : 0} />
        </Svg>
        <View style={[styles.face, { top: cy - 14 + drop }]}>
          {boss ? (
            <Text style={[styles.number, { color: state === 'locked' ? tone.on : colors.white }]}>★</Text>
          ) : current ? (
            <Svg width={24} height={24} viewBox="0 0 24 24">
              <Path d="M6 3v19" stroke={colors.white} strokeWidth={3} strokeLinecap="round" />
              <Path d="M7 4h11l-3 4.5 3 4.5H7z" fill={colors.white} />
            </Svg>
          ) : state === 'done' ? (
            <CheckIcon size={22} color={colors.white} />
          ) : state === 'locked' ? (
            <LockIcon size={17} color={tone.on} />
          ) : (
            <Text style={[styles.number, { color: tone.on }]}>{number}</Text>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

export const NODE_SIZE = { w: W, h: BOX_H, groundY: RY + 4 + T / 2 };

const styles = StyleSheet.create({
  hit: { width: W, height: BOX_H },
  face: { position: 'absolute', left: 0, right: 0, height: 28, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.displayBold, fontSize: size.lg + 2 },
});
