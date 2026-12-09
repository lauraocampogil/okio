import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, fonts, radius, size, space } from '@/theme';
import { Outfit } from './Outfit';

const poses = {
  wave: require('../../assets/okio/wave.png'),
  mic: require('../../assets/okio/mic.png'),
  ball: require('../../assets/okio/ball.png'),
  head: require('../../assets/okio/head.png'),
};
export type Pose = keyof typeof poses;

/**
 * Okio, always alive: he breathes, sways, blinks his weight from foot to foot and hops now and then.
 * Tap him and he curls into a ball, rolls, and pops back out. `mood="party"` makes him bounce and spin
 * (used when a lesson is finished). Real frame-by-frame animation comes later with a rigged mascot (Rive).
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
  const sway = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const roll = useRef(new Animated.Value(0)).current;
  const [curled, setCurled] = useState(mood === 'shy');

  // breathing and swaying, forever, at slightly different speeds so it never looks mechanical
  useEffect(() => {
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const w = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, { toValue: 1, duration: 2100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(sway, { toValue: -1, duration: 2100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    b.start();
    w.start();
    return () => {
      b.stop();
      w.stop();
    };
  }, [breathe, sway]);

  // a little hop every few seconds (a lot of hops when partying)
  useEffect(() => {
    const party = mood === 'party';
    const one = Animated.sequence([
      Animated.timing(hop, { toValue: 1, duration: party ? 220 : 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(hop, { toValue: 0, duration: party ? 260 : 320, easing: Easing.bounce, useNativeDriver: true }),
    ]);
    const loop = Animated.loop(Animated.sequence([party ? Animated.delay(120) : Animated.delay(3600), one, party ? one : Animated.delay(0)]));
    loop.start();
    return () => loop.stop();
  }, [hop, mood]);

  // wiggle while partying
  const wiggle = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (mood !== 'party') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wiggle, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.timing(wiggle, { toValue: -1, duration: 180, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [mood, wiggle]);

  const curl = () => {
    if (onPress) return onPress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setCurled(true);
    roll.setValue(0);
    Animated.timing(roll, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(() => {
      setTimeout(() => setCurled(mood === 'shy'), 500);
    });
  };

  const scaleY = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] });
  const scaleX = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 0.985] });
  const rotate = sway.interpolate({ inputRange: [-1, 1], outputRange: ['-3deg', '3deg'] });
  const lift = hop.interpolate({ inputRange: [0, 1], outputRange: [0, mood === 'party' ? -22 : -9] });
  const spin = roll.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const party = wiggle.interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'] });
  const src = curled ? poses.ball : poses[pose];

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Okio" onPress={curl} style={[{ width: s, height: s }, style]}>
      <Animated.View
        style={{
          width: s,
          height: s,
          transform: [{ translateY: lift }, { rotate: curled ? spin : mood === 'party' ? party : rotate }, { scaleX }, { scaleY }],
          transformOrigin: curled ? 'center' : 'bottom',
        }}
      >
        <Image source={src} style={{ width: s, height: s }} resizeMode="contain" />
        {!curled && wearing ? <Outfit id={wearing} pose={pose} size={s} /> : null}
      </Animated.View>
    </Pressable>
  );
}

/** What Okio says: a speech bubble with a tail that points at him. */
export function OkioSays({ text, tail = 'bottom', style }: { text: string; tail?: 'bottom' | 'left' | 'right' | 'bottom-left' | 'bottom-right'; style?: StyleProp<ViewStyle> }) {
  const tailStyle =
    tail === 'left'
      ? styles.tailLeft
      : tail === 'right'
        ? styles.tailRight
        : tail === 'bottom-left'
          ? [styles.tailBottom, { left: 24 }]
          : tail === 'bottom-right'
            ? [styles.tailBottom, { right: 24 }]
            : [styles.tailBottom, { alignSelf: 'center' as const }];
  return (
    <View style={[styles.bubble, style]}>
      <Text style={styles.bubbleText}>{text}</Text>
      <View style={[styles.tail, tailStyle]} />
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
  tail: { position: 'absolute', width: 16, height: 16, backgroundColor: colors.white, transform: [{ rotate: '45deg' }] },
  tailBottom: { bottom: -7 },
  tailLeft: { left: -7, top: '50%', marginTop: -8 },
  tailRight: { right: -7, top: '50%', marginTop: -8 },
});
