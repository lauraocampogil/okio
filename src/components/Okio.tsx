import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, fonts, radius, size, space } from '@/theme';
import Svg, { Path } from 'react-native-svg';
import { Outfit } from './Outfit';

const poses = {
  wave: require('../../assets/okio/wave.png'),
  mic: require('../../assets/okio/mic.png'),
  ball: require('../../assets/okio/ball.png'),
  head: require('../../assets/okio/head.png'),
};
export type Pose = keyof typeof poses;

/** Image size and eye boxes (source px) for each pose, so the eyelids can blink on top of the drawing. */
const rig: Record<Pose, { w: number; h: number; eyes: [number, number, number, number][] }> = {
  wave: { w: 600, h: 584, eyes: [[114, 160, 48, 25], [257, 165, 67, 36]] },
  mic: { w: 547, h: 600, eyes: [[44, 166, 52, 29], [196, 169, 65, 38]] },
  ball: { w: 600, h: 590, eyes: [] },
  head: { w: 600, h: 576, eyes: [[53, 259, 78, 54], [280, 265, 106, 58]] },
};
const SKIN = '#F8E1C8';
const LASH = '#6E4637';

/**
 * Okio moves by parts, like a real animal, not as one bouncing sticker: he breathes (barely),
 * blinks at uneven intervals (sometimes twice), and only hops when he is happy (`mood="party"`).
 * Tap him and he curls into a ball, rolls, and pops back out.
 * Waving hand and talking mouth need the mascot drawn in separate layers (next step, Rive or layered PNGs).
 */
export function Okio({
  pose = 'wave',
  size: s = 110,
  mood = 'idle',
  wearing,
  style,
  onPress,
}: {
  pose?: Pose;
  size?: number;
  mood?: 'idle' | 'party' | 'shy';
  wearing?: string | null;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const breathe = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const roll = useRef(new Animated.Value(0)).current;
  const [curled, setCurled] = useState(mood === 'shy');

  // slow breathing: chest rises a little, nothing else moves
  useEffect(() => {
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    b.start();
    return () => b.stop();
  }, [breathe]);

  // blinking at random intervals, now and then a double blink
  useEffect(() => {
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const once = (cb?: () => void) =>
      Animated.sequence([
        Animated.timing(blink, { toValue: 1, duration: 70, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(blink, { toValue: 0, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start(() => cb?.());
    const schedule = () => {
      t = setTimeout(() => {
        if (!alive) return;
        once(() => (Math.random() < 0.25 ? setTimeout(() => alive && once(), 120) : null));
        schedule();
      }, 2400 + Math.random() * 3200);
    };
    schedule();
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [blink]);

  // happy hops only when partying
  useEffect(() => {
    if (mood !== 'party') return;
    const one = Animated.sequence([
      Animated.timing(hop, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(hop, { toValue: 0, duration: 280, easing: Easing.bounce, useNativeDriver: true }),
    ]);
    const loop = Animated.loop(Animated.sequence([one, Animated.delay(140), one, Animated.delay(1400)]));
    loop.start();
    return () => loop.stop();
  }, [hop, mood]);

  const curl = () => {
    if (onPress) return onPress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setCurled(true);
    roll.setValue(0);
    Animated.timing(roll, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(() => {
      setTimeout(() => setCurled(mood === 'shy'), 500);
    });
  };

  const scaleY = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.018] });
  const scaleX = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 0.994] });
  const lift = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -18] });
  const spin = roll.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const current: Pose = curled ? 'ball' : pose;
  const r = rig[current];
  const k = s / Math.max(r.w, r.h);
  const ox = (s - r.w * k) / 2;
  const oy = (s - r.h * k) / 2;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Okio" onPress={curl} style={[{ width: s, height: s }, style]}>
      <Animated.View
        style={{
          width: s,
          height: s,
          transform: [{ translateY: lift }, { rotate: curled ? spin : '0deg' }, { scaleX }, { scaleY }],
          transformOrigin: curled ? 'center' : 'bottom',
        }}
      >
        <Image source={poses[current]} style={{ width: s, height: s }} resizeMode="contain" />
        {r.eyes.map(([x, y, w, h], n) => {
          const pad = 4;
          return (
            <Animated.View
              key={n}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: ox + (x - pad) * k,
                top: oy + (y - pad - 2) * k,
                width: (w + pad * 2) * k,
                height: (h + pad * 2 + 2) * k,
                borderRadius: 999,
                backgroundColor: SKIN,
                borderBottomWidth: Math.max(1.5, 4 * k),
                borderColor: LASH,
                opacity: blink.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
                transform: [{ scaleY: blink }],
                transformOrigin: 'top',
              }}
            />
          );
        })}
        {!curled && wearing ? <Outfit id={wearing} pose={pose} size={s} /> : null}
      </Animated.View>
    </Pressable>
  );
}

/** What Okio says: a speech bubble with a pointed tail that comes from his mouth. */
export function OkioSays({ text, tail = 'bottom', style }: { text: string; tail?: 'bottom' | 'left' | 'right' | 'bottom-left' | 'bottom-right'; style?: StyleProp<ViewStyle> }) {
  const side = tail === 'left' || tail === 'right';
  const pos: ViewStyle =
    tail === 'left'
      ? { left: -13, top: '50%', marginTop: -11 }
      : tail === 'right'
        ? { right: -13, top: '50%', marginTop: -11, transform: [{ scaleX: -1 }] }
        : tail === 'bottom-left'
          ? { bottom: -13, left: 22 }
          : tail === 'bottom-right'
            ? { bottom: -13, right: 22 }
            : { bottom: -13, left: '50%', marginLeft: -12 };
  return (
    <View style={[styles.bubble, style]}>
      <Text style={styles.bubbleText}>{text}</Text>
      <View pointerEvents="none" style={[{ position: 'absolute' }, pos]}>
        {side ? (
          <Svg width={14} height={22} viewBox="0 0 14 22">
            <Path d="M14 2 C9 7 5 10 0 11.5 C5 13 9 16 14 20 Z" fill={colors.white} />
          </Svg>
        ) : (
          <Svg width={24} height={14} viewBox="0 0 24 14">
            <Path d="M2 0 C7 5 10 9 11.5 14 C13 9 16 5 22 0 Z" fill={colors.white} />
          </Svg>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.md,
    boxShadow: '0px 6px 18px rgba(30, 21, 48, 0.14)',
  },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink, lineHeight: size.sm * 1.35 },
});
