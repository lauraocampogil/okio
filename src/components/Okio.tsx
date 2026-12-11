import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts, radius, size, space } from '@/theme';
import { Outfit } from './Outfit';
import { Appear, useTyped } from './motion';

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

/** A heart that floats up from Okio and fades (petting). */
function Heart({ x, s, onDone }: { x: number; s: number; onDone: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(onDone);
  }, [v, onDone]);
  const size = s * 0.16;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: s * 0.25,
        opacity: v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -s * 0.55] }) },
          { scale: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.3, 1.15, 0.9] }) },
          { rotate: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-12deg', '10deg', '-6deg'] }) },
        ],
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M12 21 C5 16 2 12 2 8.5 C2 5.5 4.4 3.5 7 3.5 C9 3.5 10.8 4.7 12 6.5 C13.2 4.7 15 3.5 17 3.5 C19.6 3.5 22 5.5 22 8.5 C22 12 19 16 12 21Z" fill="#FF5A3C" stroke="#FFFFFF" strokeWidth={2} />
      </Svg>
    </Animated.View>
  );
}

/**
 * Okio, alive. He always breathes (a slow squash and stretch); every few seconds he does something small
 * (tilts his head, a tiny hop, a sarcastic look); his face changes with a little pop; when he talks he bobs.
 * Tap him and he startles and curls into a ball. Stroke him with your finger and he melts: happy face,
 * a wiggle and hearts (`onPet`).
 */
export function Okio({
  pose = 'wave',
  size: s = 110,
  mood = 'idle',
  face,
  talking,
  wearing,
  style,
  onPress,
  onPet,
}: {
  pose?: Pose;
  size?: number;
  mood?: 'idle' | 'party' | 'shy';
  /** Force an expression; otherwise it follows the mood. */
  face?: Face;
  /** Bob as if talking (defaults to true for the `mic` pose). */
  talking?: boolean;
  wearing?: string | null;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  /** Called when you stroke him; without it, stroking still makes him happy. */
  onPet?: () => void;
}) {
  const breath = useRef(new Animated.Value(0)).current;
  const squish = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const tilt = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const roll = useRef(new Animated.Value(0)).current;
  const [curled, setCurled] = useState(mood === 'shy' || pose === 'ball');
  const [startled, setStartled] = useState(false);
  const [petting, setPetting] = useState(false);
  const [fidgetFace, setFidgetFace] = useState<Face | null>(null);
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([]);
  const heartId = useRef(0);
  const isTalking = talking ?? pose === 'mic';

  useEffect(() => setCurled(mood === 'shy' || pose === 'ball'), [mood, pose]);

  // breathing: always, slow and soft
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breath]);

  const doHop = (height = 1) =>
    Animated.sequence([
      Animated.timing(squish, { toValue: 0.6, duration: 90, useNativeDriver: true }), // anticipation
      Animated.parallel([
        Animated.timing(squish, { toValue: -0.5, duration: 160, useNativeDriver: true }), // stretch on the way up
        Animated.timing(hop, { toValue: height, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.timing(hop, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.timing(squish, { toValue: 1, duration: 70, useNativeDriver: true }), // land
      Animated.spring(squish, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 16 }),
    ]);
  const doTilt = (deg: number) =>
    Animated.sequence([
      Animated.timing(tilt, { toValue: deg, duration: 260, easing: Easing.out(Easing.back(2)), useNativeDriver: true }),
      Animated.delay(700),
      Animated.spring(tilt, { toValue: 0, useNativeDriver: true, speed: 8, bounciness: 10 }),
    ]);

  // fidgets: every few seconds something small, so he never looks like a sticker
  useEffect(() => {
    if (curled) return;
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        if (!alive) return;
        const r = Math.random();
        if (mood === 'party') doHop(1).start();
        else if (r < 0.35) doTilt(Math.random() < 0.5 ? -6 : 6).start();
        else if (r < 0.6) doHop(0.35).start();
        else if (r < 0.8 && !face) {
          setFidgetFace('sarcastic');
          setTimeout(() => alive && setFidgetFace(null), 1500);
        }
        next();
      }, mood === 'party' ? 1600 : 3500 + Math.random() * 3500);
    };
    next();
    return () => {
      alive = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curled, mood, face]);

  // talking: a soft nodding bob
  useEffect(() => {
    if (!isTalking) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(tilt, { toValue: -2.5, duration: 220, useNativeDriver: true }),
        Animated.timing(tilt, { toValue: 2, duration: 260, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
      tilt.setValue(0);
    };
  }, [isTalking, tilt]);

  const expression: Face = startled ? 'scared' : petting ? 'happy' : face ?? fidgetFace ?? (mood === 'party' ? 'happy' : 'bored');

  // a little pop each time his face changes
  const lastFace = useRef(expression);
  useEffect(() => {
    if (lastFace.current === expression) return;
    lastFace.current = expression;
    pop.setValue(0.9);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 14 }).start();
  }, [expression, pop]);

  const startle = () => {
    if (onPress) return onPress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setStartled(true);
    Animated.sequence([
      Animated.timing(squish, { toValue: 1, duration: 80, useNativeDriver: true }),
      Animated.spring(squish, { toValue: 0, useNativeDriver: true, speed: 12, bounciness: 18 }),
    ]).start();
    setTimeout(() => {
      setCurled(true);
      roll.setValue(0);
      Animated.timing(roll, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(() => {
        setTimeout(() => {
          setCurled(mood === 'shy' || pose === 'ball');
          setStartled(false);
          doHop(0.5).start();
        }, 600);
      });
    }, 300);
  };

  const pet = () => {
    if (petting) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setCurled(false);
    setPetting(true);
    onPet?.();
    const burst = Array.from({ length: 4 }, (_, i) => ({ id: heartId.current++, x: s * (0.3 + 0.13 * i + Math.random() * 0.05) }));
    setHearts((h) => [...h, ...burst]);
    Animated.sequence([doTilt(-5), Animated.parallel([doHop(0.6), doTilt(5)])]).start();
    setTimeout(() => setPetting(false), 1600);
  };

  // tap = startle; stroke (drag across him) = pet
  const moved = useRef(0);
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        moved.current = 0;
      },
      onPanResponderMove: (_, g) => {
        moved.current = Math.abs(g.dx) + Math.abs(g.dy);
        if (moved.current > 45) petRef.current();
      },
      onPanResponderRelease: () => {
        if (moved.current < 10) startleRef.current();
      },
      onPanResponderTerminationRequest: () => true,
    }),
  ).current;
  const petRef = useRef(pet);
  const startleRef = useRef(startle);
  petRef.current = pet;
  startleRef.current = startle;

  const lift = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -s * 0.16] });
  const scaleX = Animated.add(
    squish.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.92, 1, 1.12] }),
    breath.interpolate({ inputRange: [0, 1], outputRange: [0, -0.012] }),
  );
  const scaleY = Animated.add(
    squish.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.1, 1, 0.86] }),
    breath.interpolate({ inputRange: [0, 1], outputRange: [0, 0.025] }),
  );
  const rotate = tilt.interpolate({ inputRange: [-20, 20], outputRange: ['-20deg', '20deg'] });
  const spin = roll.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-10deg'] });

  return (
    <View accessible accessibilityRole="button" accessibilityLabel="Okio" accessibilityHint="Tócalo o acarícialo" {...responder.panHandlers} style={[{ width: s, height: s }, style]}>
      <Animated.View style={{ width: s, height: s, transform: [{ translateY: lift }, { rotate }, { scaleX }, { scaleY }, { scale: pop }], transformOrigin: 'bottom' }}>
        {curled ? (
          <Animated.View style={{ width: s, height: s, transform: [{ rotate: spin }] }}>
            <OkioArt size={s} curled />
          </Animated.View>
        ) : (
          <>
            <OkioArt size={s} face={expression} />
            {wearing ? <Outfit id={wearing} pose="wave" size={s} /> : null}
          </>
        )}
      </Animated.View>
      {hearts.map((h) => (
        <Heart key={h.id} x={h.x} s={s} onDone={() => setHearts((all) => all.filter((x) => x.id !== h.id))} />
      ))}
    </View>
  );
}

/** What Okio says: a speech bubble with a pointed tail that comes from his mouth. */
export function OkioSays({ text, tail = 'bottom', style }: { text: string; tail?: 'bottom' | 'left' | 'right' | 'bottom-left' | 'bottom-right'; style?: StyleProp<ViewStyle> }) {
  const side = tail === 'left' || tail === 'right';
  const typed = useTyped(text);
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
    <Appear from="scale" key={text} style={[styles.bubble, style]}>
      {/* the full text keeps the bubble's size; the typed part draws on top */}
      <Text style={[styles.bubbleText, { opacity: 0 }]} accessibilityElementsHidden importantForAccessibility="no">
        {text}
      </Text>
      <Text accessibilityLabel={text} style={[styles.bubbleText, styles.typed]}>
        {typed}
      </Text>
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
    </Appear>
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
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.35 },
  typed: { position: 'absolute', left: space.md, right: space.md, top: space.sm + 2 },
});
