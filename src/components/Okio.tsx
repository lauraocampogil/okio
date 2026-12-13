import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, PanResponder, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts, radius, size, space } from '@/theme';
import { Outfit } from './Outfit';
import { Appear, useTyped } from './motion';
import { OKIO_RIV } from './okioRive';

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

/**
 * Okio's face parts, cut from his original drawings (640×640 canvas): each pose without its mouth,
 * the same pose with eyes closed, the mouth alone, and four talking mouths. So he can blink and
 * talk without his whole body moving.
 */
const PARTS: Record<Face, { base: number; blink?: number; mouth: number; m: { x: number; y: number; w: number; h: number } }> = {
  bored: { base: require('../../assets/okio/parts/bored-base.png'), blink: require('../../assets/okio/parts/bored-blink.png'), mouth: require('../../assets/okio/parts/bored-mouth.png'), m: { x: 364, y: 295, w: 64, h: 32 } },
  happy: { base: require('../../assets/okio/parts/happy-base.png'), mouth: require('../../assets/okio/parts/happy-mouth.png'), m: { x: 317, y: 238, w: 102, h: 69 } },
  sad: { base: require('../../assets/okio/parts/sad-base.png'), blink: require('../../assets/okio/parts/sad-blink.png'), mouth: require('../../assets/okio/parts/sad-mouth.png'), m: { x: 396, y: 334, w: 44, h: 17 } },
  sarcastic: { base: require('../../assets/okio/parts/sarcastic-base.png'), blink: require('../../assets/okio/parts/sarcastic-blink.png'), mouth: require('../../assets/okio/parts/sarcastic-mouth.png'), m: { x: 355, y: 273, w: 67, h: 31 } },
  wow: { base: require('../../assets/okio/parts/wow-base.png'), blink: require('../../assets/okio/parts/wow-blink.png'), mouth: require('../../assets/okio/parts/wow-mouth.png'), m: { x: 381, y: 262, w: 71, h: 78 } },
  scared: { base: require('../../assets/okio/parts/scared-base.png'), blink: require('../../assets/okio/parts/scared-blink.png'), mouth: require('../../assets/okio/parts/scared-mouth.png'), m: { x: 223, y: 414, w: 49, h: 24 } },
};
const TALK = [
  { src: require('../../assets/okio/parts/talk0.png'), w: 150, h: 53 },
  { src: require('../../assets/okio/parts/talk1.png'), w: 172, h: 73 },
  { src: require('../../assets/okio/parts/talk2.png'), w: 170, h: 91 },
  { src: require('../../assets/okio/parts/talk3.png'), w: 177, h: 114 },
];
const TALK_SEQ = [1, 3, 0, 2, 3, 1, 0, 2];

/** Okio alive without moving his body: he blinks on his own, and his mouth moves while he talks. */
export function OkioFace({ size: s, face = 'bored', talking }: { size: number; face?: Face; talking?: boolean }) {
  const [blinking, setBlinking] = useState(false);
  const [talkStep, setTalkStep] = useState(0);
  const part = PARTS[face];
  const k = s / 640;
  useEffect(() => {
    if (!part.blink) return;
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        if (!alive) return;
        setBlinking(true);
        setTimeout(() => alive && setBlinking(false), 130);
        loop();
      }, 2600 + Math.random() * 3000);
    };
    loop();
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [part.blink]);
  useEffect(() => {
    if (!talking) return;
    const id = setInterval(() => setTalkStep((n) => n + 1), 110);
    return () => clearInterval(id);
  }, [talking]);
  const cx = (part.m.x + part.m.w / 2) * k;
  const cy = (part.m.y + part.m.h / 2) * k;
  const shape = TALK[TALK_SEQ[talkStep % TALK_SEQ.length]];
  const tw = Math.min(0.5 * shape.w, Math.max(0.32 * shape.w, part.m.w * 1.05)) * k;
  const th = tw * (shape.h / shape.w);
  const fill = { position: 'absolute' as const, left: 0, top: 0, width: s, height: s };
  return (
    <View style={{ width: s, height: s }}>
      <Image source={part.base} style={fill} resizeMode="contain" />
      {part.blink ? <Image source={part.blink} style={[fill, { opacity: blinking ? 1 : 0 }]} resizeMode="contain" /> : null}
      {talking ? (
        <Image source={shape.src} style={{ position: 'absolute', left: cx - tw / 2, top: cy - th / 2, width: tw, height: th }} resizeMode="contain" />
      ) : (
        <Image source={part.mouth} style={{ position: 'absolute', left: part.m.x * k, top: part.m.y * k, width: part.m.w * k, height: part.m.h * k }} resizeMode="stretch" />
      )}
    </View>
  );
}

/** The whole drawing in an s×s box. */
export function OkioArt({ size: s, face = 'bored', curled, talking }: { size: number; face?: Face; curled?: boolean; blink?: number; look?: number; talk?: number; talking?: boolean }) {
  // Rive Okio on the phone once the .riv file is in the app; the PNG poses everywhere else
  if (OKIO_RIV && Platform.OS !== 'web') {
    const { OkioRive } = require('./OkioRive') as typeof import('./OkioRive');
    return <OkioRive source={OKIO_RIV} size={s} face={curled ? 'scared' : face} talking={talking} />;
  }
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
    Animated.spring(y, { toValue: hidden ? 1 : 0, useNativeDriver: true, speed: 10, bounciness: 0 ? 0 : 12 }).start();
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
 * (a slow head tilt, a sarcastic look); no hops or bounces anywhere; when he talks he nods.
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


  // fidgets: every few seconds something small, so he never looks like a sticker
  useEffect(() => {
    if (curled) return;
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        if (!alive) return;
        const r = Math.random();
        // no body sways: now and then a sarcastic look, the rest is blinking and breathing
        if (r < 0.4 && !face) {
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

  // talking: his mouth moves (OkioFace); the body stays put

  const expression: Face = startled ? 'scared' : petting ? 'happy' : face ?? fidgetFace ?? (mood === 'party' ? 'happy' : 'bored');

  // a little pop each time his face changes
  const lastFace = useRef(expression);
  useEffect(() => {
    if (lastFace.current === expression) return;
    lastFace.current = expression;
    pop.setValue(1);
  }, [expression, pop]);

  const startle = () => {
    if (onPress) return onPress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setStartled(true);
    setTimeout(() => {
      setCurled(true);
      roll.setValue(0);
      Animated.timing(roll, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start(() => {
        setTimeout(() => {
          setCurled(mood === 'shy' || pose === 'ball');
          setStartled(false);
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
            {OKIO_RIV && Platform.OS !== 'web' ? <OkioArt size={s} face={expression} talking={isTalking} /> : <OkioFace size={s} face={expression} talking={isTalking} />}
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
