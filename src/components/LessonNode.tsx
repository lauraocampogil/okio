import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { candy, colors, depth, fonts, size } from '@/theme';
import type { LessonState } from '@/data/worlds';
import { CheckIcon, LockIcon } from './icons';

const R = 40; // radius of the scale dome
const W = R * 2;
const BASE = 8; // flat strip under the dome
const H = R + BASE;
const D = depth.lg;

/** Dome with a short flat base: the outline of one of Okio's scales. */
function dome(r: number, cx: number, baseY: number, base: number) {
  return `M${cx - r} ${baseY} A${r} ${r} 0 0 1 ${cx + r} ${baseY} L${cx + r} ${baseY + base - 4} Q${cx + r} ${baseY + base} ${cx + r - 4} ${baseY + base} L${cx - r + 4} ${baseY + base} Q${cx - r} ${baseY + base} ${cx - r} ${baseY + base - 4} Z`;
}

/** Open arc (no base), for the layered growth rings inside a scale. */
function arc(r: number, cx: number, baseY: number) {
  return `M${cx - r} ${baseY} A${r} ${r} 0 0 1 ${cx + r} ${baseY}`;
}

/**
 * A lesson on the map, drawn as one of Okio's back scales: a dome of layered rings
 * sitting on a darker copy of itself. done = pink with a tick, current = big yellow scale
 * that bobs, locked = lavender with a lock, boss = orange scale with a star.
 */
export function LessonNode({ state, number, boss, onPress }: { state: LessonState; number: number; boss?: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  const bob = useRef(new Animated.Value(0)).current;
  const current = state === 'current';
  const scale = current || boss ? 1.22 : 1;
  const tone = boss ? candy.okio : state === 'done' ? candy.pink : current ? candy.yellow : candy.locked;
  const dimmed = boss && state === 'locked';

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
  const drop = pressed ? D : 0;
  const cx = R + 6;
  const vbW = W + 12;
  const vbH = H + D + 10;

  return (
    <Animated.View style={{ transform: [{ translateY: bob }, { scale }], opacity: dimmed ? 0.85 : 1 }}>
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
        <Svg width={vbW} height={vbH} viewBox={`0 0 ${vbW} ${vbH}`} style={styles.svg}>
          {/* ground shadow */}
          <Ellipse cx={cx} cy={R + BASE + D + 2} rx={R + 6} ry={7} fill={colors.ink} opacity={0.18} />
          {/* current lesson: an extra halo ring, like a scale about to open */}
          {current && <Path d={arc(R + 5, cx, R + 4)} stroke={colors.white} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85} />}
          {/* darker body underneath */}
          <Path d={dome(R, cx, R + 4 + D, BASE)} fill={tone.edge} />
          {/* lit face, drops onto the body when pressed */}
          <Path d={dome(R, cx, R + 4 + drop, BASE)} fill={tone.top} />
          {/* layered growth rings */}
          <Path d={arc(R * 0.74, cx, R + 4 + drop + BASE * 0.5)} stroke={tone.edge} strokeWidth={4} fill="none" opacity={0.55} />
          <Path d={arc(R * 0.48, cx, R + 4 + drop + BASE * 0.5)} stroke={tone.edge} strokeWidth={4} fill="none" opacity={0.35} />
          {/* shine on the top-left of the dome */}
          <Path d={`M${cx - R * 0.72} ${R * 0.62 + drop} A${R * 0.8} ${R * 0.8} 0 0 1 ${cx - R * 0.2} ${R * 0.2 + 4 + drop}`} stroke={colors.white} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.5} />
        </Svg>
        <View style={[styles.content, { transform: [{ translateY: drop }] }]}>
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

export const NODE_SIZE = { w: W + 12, h: H + D + 10 };

const styles = StyleSheet.create({
  hit: { width: NODE_SIZE.w, height: NODE_SIZE.h },
  svg: { position: 'absolute', top: 0, left: 0 },
  content: { position: 'absolute', left: 0, right: 0, top: R * 0.5, height: R * 0.6, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: fonts.displayBold, fontSize: size.lg },
});
