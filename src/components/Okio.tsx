import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { colors, fonts, radius, size, space } from '@/theme';
import { Outfit } from './Outfit';

/**
 * Okio, soft inflated 3D style. The body is a rendered image without a face; the face is drawn here
 * in thick black line, so Okio's gestures live in his face: he blinks, looks around, talks and changes
 * expression, always with the same line. The body squashes like a squishy toy when touched.
 * When scared he curls into a ball of scales (the `ball` pose).
 */
const body = require('../../assets/okio3d/body.png');
const ball = require('../../assets/okio3d/ball.png');

/** Kept for compatibility with older screens: wave/mic/head all show the body with a face. */
export type Pose = 'wave' | 'mic' | 'ball' | 'head';
export type Face = 'bored' | 'happy' | 'scared' | 'sarcastic' | 'sad' | 'wow';

const INK = '#1E1530';
/** Face layout on the body, in a 100×100 box (where the smooth pink front is). */
export const FACE = { eyeY: 47, eyeL: 39, eyeR: 61, mouthY: 60, cx: 50 };

/** The face, drawn in thick black line. `blink` 0..1 closes the eyes, `look` −1..1 moves them, `talk` 0..1 opens the mouth. */
function FaceArt({ face, blink, look, talk }: { face: Face; blink: number; look: number; talk: number }) {
  const sw = 4.2;
  const lx = FACE.eyeL + look * 2.2;
  const rx = FACE.eyeR + look * 2.2;
  const y = FACE.eyeY;
  const shut = blink > 0.5;
  const eyes = () => {
    if (shut) return <Path d={`M${lx - 4.5} ${y} h9 M${rx - 4.5} ${y} h9`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
    switch (face) {
      case 'happy':
        return <Path d={`M${lx - 5} ${y + 2} q5 -7 10 0 M${rx - 5} ${y + 2} q5 -7 10 0`} stroke={INK} strokeWidth={sw} strokeLinecap="round" fill="none" />;
      case 'scared':
        return <Path d={`M${lx - 4} ${y - 4} l6 4 l-6 4 M${rx + 4} ${y - 4} l-6 4 l6 4`} stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
      case 'sad':
        return <Path d={`M${lx - 5} ${y - 2} h10 M${lx} ${y - 2} v7 M${rx - 5} ${y - 2} h10 M${rx} ${y - 2} v7`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
      case 'wow':
        return (
          <G>
            <Circle cx={lx} cy={y} r={3.4} fill={INK} />
            <Circle cx={rx} cy={y} r={3.4} fill={INK} />
          </G>
        );
      case 'sarcastic':
        return <Path d={`M${lx - 5} ${y + 1} h10 M${rx - 5} ${y - 1} q5 -5 10 0`} stroke={INK} strokeWidth={sw} strokeLinecap="round" fill="none" />;
      default:
        // bored: heavy half-closed lids
        return <Path d={`M${lx - 5} ${y - 1} q5 3 10 0 M${rx - 5} ${y - 1} q5 3 10 0`} stroke={INK} strokeWidth={sw + 0.4} strokeLinecap="round" fill="none" />;
    }
  };
  const my = FACE.mouthY;
  const mouth = () => {
    if (talk > 0.15) return <Ellipse cx={FACE.cx} cy={my + 1} rx={3 + talk * 1.5} ry={1.2 + talk * 3.2} fill={INK} />;
    switch (face) {
      case 'happy':
        return <Path d={`M${FACE.cx - 6} ${my - 1} q6 7 12 0 z`} fill={INK} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />;
      case 'scared':
        return <Path d={`M${FACE.cx - 5} ${my + 1} q1.7 -2 3.3 0 q1.7 2 3.3 0 q1.7 -2 3.3 0`} stroke={INK} strokeWidth={sw - 0.6} strokeLinecap="round" fill="none" />;
      case 'sad':
        return <Path d={`M${FACE.cx - 4} ${my + 2} q4 -4 8 0`} stroke={INK} strokeWidth={sw - 0.4} strokeLinecap="round" fill="none" />;
      case 'wow':
        return <Circle cx={FACE.cx} cy={my + 1} r={2.6} fill={INK} />;
      case 'sarcastic':
        return <Path d={`M${FACE.cx - 4} ${my} q5 2 9 -2`} stroke={INK} strokeWidth={sw - 0.4} strokeLinecap="round" fill="none" />;
      default:
        return <Path d={`M${FACE.cx - 3} ${my} q4 2.4 8 -1`} stroke={INK} strokeWidth={sw - 0.4} strokeLinecap="round" fill="none" />;
    }
  };
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* soft blush */}
      <Ellipse cx={FACE.eyeL - 5} cy={y + 8} rx={4.5} ry={2.4} fill="#FF7FB0" opacity={0.35} />
      <Ellipse cx={FACE.eyeR + 5} cy={y + 8} rx={4.5} ry={2.4} fill="#FF7FB0" opacity={0.35} />
      {eyes()}
      {mouth()}
    </Svg>
  );
}

/** Small, still Okio (no animation, no touch): for the tab bar and small spots. */
export function OkioIcon({ size: s = 40, face = 'bored' }: { size?: number; face?: Face }) {
  return (
    <View style={{ width: s, height: s }} pointerEvents="none">
      <Image source={body} style={{ width: s, height: s }} resizeMode="contain" />
      <FaceArt face={face} blink={0} look={0} talk={0} />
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
  const spin = roll.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Okio" onPress={touch} style={[{ width: s, height: s }, style]}>
      {/* soft contact shadow, drawn here so it works on any background */}
      <View pointerEvents="none" style={{ position: 'absolute', bottom: s * 0.01, left: s * 0.2, width: s * 0.6, height: s * 0.07, borderRadius: s, backgroundColor: 'rgba(30, 21, 48, 0.12)' }} />
      <Animated.View style={{ width: s, height: s, transform: [{ translateY: lift }, { scaleX }, { scaleY }], transformOrigin: 'bottom' }}>
        {curled ? (
          <Animated.Image source={ball} style={{ width: s, height: s, transform: [{ scale: 0.82 }, { rotate: spin }] }} resizeMode="contain" />
        ) : (
          <>
            <Image source={body} style={{ width: s, height: s }} resizeMode="contain" />
            <FaceArt face={expression} blink={blink} look={look} talk={talk} />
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
