import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts, radius, size, space } from '@/theme';
import { Outfit } from './Outfit';

/**
 * Okio: a tangerine pangolin with a crest of scales, a cream mask and belly, in six poses (one per expression). On touch he squashes, gets scared and curls into a ball.
 */
export type Pose = 'wave' | 'mic' | 'ball' | 'head';
export type Face = 'bored' | 'happy' | 'scared' | 'sarcastic' | 'sad' | 'wow';

/** Okio's six poses, one per expression (from the Gemini character sheet). Curled = the scared ball. */
const POSES: Record<Face, number> = {
  bored: require('../../assets/okio/bored.png'),
  happy: require('../../assets/okio/happy.png'),
  scared: require('../../assets/okio/scared.png'),
  sarcastic: require('../../assets/okio/sarcastic.png'),
  sad: require('../../assets/okio/sad.png'),
  wow: require('../../assets/okio/wow.png'),
};

/** The whole drawing in an s×s box. */
export function OkioArt({ size: s, face = 'bored', curled }: { size: number; face?: Face; curled?: boolean; blink?: number; look?: number; talk?: number }) {
  return <Image source={POSES[curled ? 'scared' : face]} style={{ width: s, height: s }} resizeMode="contain" />;
}

/** Small, still Okio (no animation, no touch): for the tab bar and small spots. */
export function OkioIcon({ size: s = 40, face = 'bored' }: { size?: number; face?: Face }) {
  return (
    <View style={{ width: s, height: s }} pointerEvents="none">
      <OkioArt size={s} face={face} />
    </View>
  );
}

/**
 * Okio peeking over the top edge of whatever sits below him: only his head and paws show.
 * Put it right above a card; `hidden` ducks him down (when you fail), and he pops back up when it clears.
 */
export function OkioPeek({ size: s = 110, face = 'bored', hidden = false, style }: { size?: number; face?: Face; hidden?: boolean; style?: StyleProp<ViewStyle> }) {
  const y = useRef(new Animated.Value(hidden ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(y, { toValue: hidden ? 1 : 0, useNativeDriver: true, speed: 10, bounciness: hidden ? 0 : 12 }).start();
  }, [hidden, y]);
  const h = s * 0.5;
  const ty = y.interpolate({ inputRange: [0, 1], outputRange: [0, h + 8] });
  return (
    <View pointerEvents="none" style={[{ width: s, height: h, overflow: 'hidden' }, style]}>
      <Animated.View style={{ transform: [{ translateY: ty }] }}>
        <View style={{ marginTop: -s * 0.02 }}>
          <OkioArt size={s} face={face} />
        </View>
        {/* paws gripping the edge */}
        <View style={[styles.paw, { width: s * 0.13, height: s * 0.08, left: s * 0.46, top: h - s * 0.06 }]} />
        <View style={[styles.paw, { width: s * 0.13, height: s * 0.08, left: s * 0.66, top: h - s * 0.06 }]} />
      </Animated.View>
    </View>
  );
}

export function Okio({
  pose = 'wave',
  size: s = 110,
  mood = 'idle',
  face,
  talking,
  wearing,
  style,
  onPress,
}: {
  pose?: Pose;
  size?: number;
  mood?: 'idle' | 'party' | 'shy';
  /** Force an expression; otherwise it follows the mood. */
  face?: Face;
  /** Move the mouth as if talking (defaults to true for the `mic` pose). */
  talking?: boolean;
  wearing?: string | null;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const squish = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const roll = useRef(new Animated.Value(0)).current;
  const [curled, setCurled] = useState(mood === 'shy' || pose === 'ball');
  const [blink, setBlink] = useState(0);
  const [look, setLook] = useState(0);
  const [talk, setTalk] = useState(0);
  const [startled, setStartled] = useState(false);
  const isTalking = talking ?? pose === 'mic';

  useEffect(() => setCurled(mood === 'shy' || pose === 'ball'), [mood, pose]);

  // blink at uneven intervals, sometimes twice; now and then glance to one side
  useEffect(() => {
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      t = setTimeout(() => {
        if (!alive) return;
        if (Math.random() < 0.3) {
          setLook(Math.random() < 0.5 ? -1 : 1);
          setTimeout(() => alive && setLook(0), 900 + Math.random() * 700);
        } else {
          setBlink(1);
          setTimeout(() => alive && setBlink(0), 120);
          if (Math.random() < 0.25) setTimeout(() => alive && (setBlink(1), setTimeout(() => alive && setBlink(0), 110)), 260);
        }
        tick();
      }, 2200 + Math.random() * 2800);
    };
    tick();
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, []);

  // talking: the mouth opens and closes in an uneven rhythm
  useEffect(() => {
    if (!isTalking) return setTalk(0);
    const id = setInterval(() => setTalk(Math.random() < 0.25 ? 0 : 0.3 + Math.random() * 0.7), 140);
    return () => clearInterval(id);
  }, [isTalking]);

  // happy: small soft hops (a squishy toy landing)
  useEffect(() => {
    if (mood !== 'party') return;
    const one = Animated.sequence([
      Animated.timing(hop, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(hop, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(squish, { toValue: 1, duration: 90, useNativeDriver: true }),
        Animated.spring(squish, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 14 }),
      ]),
    ]);
    const loop = Animated.loop(Animated.sequence([one, Animated.delay(200), one, Animated.delay(1500)]));
    loop.start();
    return () => loop.stop();
  }, [hop, mood, squish]);

  const touch = () => {
    if (onPress) return onPress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    // squish, startled face, then curl into a ball and pop back out
    setStartled(true);
    Animated.sequence([
      Animated.timing(squish, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.spring(squish, { toValue: 0, useNativeDriver: true, speed: 12, bounciness: 18 }),
    ]).start();
    setTimeout(() => {
      setCurled(true);
      roll.setValue(0);
      Animated.timing(roll, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(() => {
        setTimeout(() => {
          setCurled(mood === 'shy' || pose === 'ball');
          setStartled(false);
        }, 450);
      });
    }, 350);
  };

  const expression: Face = startled ? 'scared' : face ?? (mood === 'party' ? 'happy' : 'bored');
  const lift = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -s * 0.14] });
  const scaleX = squish.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const scaleY = squish.interpolate({ inputRange: [0, 1], outputRange: [1, 0.86] });
  const spin = roll.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-10deg'] });

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Okio" onPress={touch} style={[{ width: s, height: s }, style]}>
      <Animated.View style={{ width: s, height: s, transform: [{ translateY: lift }, { scaleX }, { scaleY }], transformOrigin: 'bottom' }}>
        {curled ? (
          <Animated.View style={{ width: s, height: s, transform: [{ rotate: spin }] }}>
            <OkioArt size={s} curled />
          </Animated.View>
        ) : (
          <>
            <OkioArt size={s} face={expression} blink={blink} look={look} talk={talk} />
            {wearing ? <Outfit id={wearing} pose="wave" size={s} /> : null}
          </>
        )}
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
            <Path d="M14 2 C9 7 5 10 0 11.5 C5 13 9 16 14 20 Z" fill={colors.card} />
          </Svg>
        ) : (
          <Svg width={24} height={14} viewBox="0 0 24 14">
            <Path d="M2 0 C7 5 10 9 11.5 14 C13 9 16 5 22 0 Z" fill={colors.card} />
          </Svg>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.md,
  },
  paw: { position: 'absolute', borderRadius: 999, backgroundColor: '#FF7A3D', borderWidth: 2.5, borderColor: '#E0561D' },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink, lineHeight: size.sm * 1.35 },
});
