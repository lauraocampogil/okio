import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { colors, fonts, radius, size, space } from '@/theme';
import { Outfit } from './Outfit';
import { BALL, BODY, EYES, OKIO_COLORS, type Part } from './okioArt';

/**
 * Okio, flat vector style: a simplified tangerine pangolin with a crest of scales, a cream mask and belly.
 * The body is static vector art (okioArt.ts); the face is drawn here so his gestures live in it:
 * he blinks, glances, talks and changes expression. On touch he squashes, gets scared and curls into a ball.
 */
export type Pose = 'wave' | 'mic' | 'ball' | 'head';
export type Face = 'bored' | 'happy' | 'scared' | 'sarcastic' | 'sad' | 'wow';

const INK = OKIO_COLORS.ink;
const SW = 5;

function Parts({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((p, i) => (
        <Path
          key={i}
          d={p.d}
          fill={p.fill}
          opacity={p.op}
          stroke={p.stroke}
          strokeWidth={p.sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </>
  );
}

/** A lid covering the top `a` (0..1) of an eye. */
function lid(cx: number, cy: number, r: number, a: number) {
  const R = r + 0.8;
  if (a >= 0.98) return `M${cx - R} ${cy} A${R} ${R} 0 1 1 ${cx + R} ${cy} A${R} ${R} 0 1 1 ${cx - R} ${cy}Z`;
  const yc = cy - R + 2 * R * a;
  const half = Math.sqrt(Math.max(0, R * R - (yc - cy) * (yc - cy)));
  return `M${cx - half} ${yc} A${R} ${R} 0 ${a > 0.5 ? 1 : 0} 1 ${cx + half} ${yc}Z`;
}

const BROWS: Record<Face, [string, string]> = {
  bored: ['M99 72 Q111 63 124 69', 'M140 73 Q150 70 159 72'],
  happy: ['M100 69 Q111 60 123 65', 'M140 69 Q150 63 159 67'],
  scared: ['M100 71 Q110 69 122 62', 'M140 64 Q149 67 158 71'],
  sad: ['M100 72 Q110 70 122 64', 'M140 66 Q149 69 158 73'],
  sarcastic: ['M99 65 Q111 55 124 62', 'M140 76 Q150 75 159 76'],
  wow: ['M100 65 Q111 56 123 61', 'M140 64 Q150 58 159 62'],
};
const LIDS: Record<Face, [number, number]> = { bored: [0.5, 0.5], happy: [0, 0], scared: [0, 0], sad: [0.38, 0.38], sarcastic: [0.42, 0.6], wow: [0, 0] };

/** The face on the 200×200 body. `blink` 0..1 closes the eyes, `look` −1..1 moves the pupils, `talk` 0..1 opens the mouth. */
function FaceArt({ face, blink, look, talk }: { face: Face; blink: number; look: number; talk: number }) {
  const eyes = EYES.map((e, i) => {
    if (face === 'happy' && blink < 0.5) {
      return <Path key={i} d={`M${e.cx - e.r * 0.75} ${e.cy + 2} Q${e.cx} ${e.cy - e.r * 1.1} ${e.cx + e.r * 0.75} ${e.cy + 2}`} stroke={INK} strokeWidth={4.4} strokeLinecap="round" fill="none" />;
    }
    const big = face === 'scared' || face === 'wow' ? 1.12 : 1;
    const r = e.r * big;
    const pr = face === 'scared' ? e.p * 0.75 : face === 'wow' ? e.p * 1.15 : e.p;
    const px = e.cx + 1.5 + look * 3;
    const py = e.cy + (face === 'sad' ? 3.5 : 2.5);
    const a = blink > 0.5 ? 1 : LIDS[face][i];
    const tilt = face === 'sad' ? (i === 0 ? -14 : 14) : 0;
    return (
      <G key={i}>
        <Circle cx={e.cx} cy={e.cy} r={r} fill="#FFFFFF" />
        <Circle cx={px} cy={py} r={pr} fill={INK} />
        {face === 'wow' || face === 'scared' ? <Circle cx={px + pr * 0.35} cy={py - pr * 0.4} r={pr * 0.32} fill="#FFFFFF" /> : null}
        {a > 0 ? (
          <G rotation={tilt} originX={e.cx} originY={e.cy}>
            <Path d={lid(e.cx, e.cy, r, a)} fill={OKIO_COLORS.lid} />
          </G>
        ) : null}
        {a >= 0.98 ? <Path d={`M${e.cx - r * 0.8} ${e.cy + 1} Q${e.cx} ${e.cy + 5} ${e.cx + r * 0.8} ${e.cy + 1}`} stroke={INK} strokeWidth={3.4} strokeLinecap="round" fill="none" /> : null}
      </G>
    );
  });
  const [bl, br] = BROWS[face];
  const mouth = () => {
    if (talk > 0.15) return <Ellipse cx={137} cy={115} rx={6 + talk * 2} ry={2 + talk * 6} fill={INK} />;
    switch (face) {
      case 'happy':
        return (
          <G>
            <Path d="M124 109 Q137 128 150 109 Z" fill={INK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <Ellipse cx={137} cy={118} rx={6} ry={3.2} fill="#FF6F7D" />
          </G>
        );
      case 'sad':
        return <Path d="M128 119 Q137 111 146 117" stroke={INK} strokeWidth={3.6} strokeLinecap="round" fill="none" />;
      case 'scared':
        return <Path d="M125 116 q3 -3 6 0 q3 3 6 0 q3 -3 6 0 q3 3 6 0" stroke={INK} strokeWidth={3.2} strokeLinecap="round" fill="none" />;
      case 'wow':
        return <Ellipse cx={137} cy={116} rx={5} ry={6.5} fill={INK} />;
      case 'sarcastic':
        return <Path d="M127 114 Q137 117 148 108" stroke={INK} strokeWidth={3.6} strokeLinecap="round" fill="none" />;
      default:
        return <Path d="M125 110 Q126 113 129 113 Q138 119 148 113" stroke={INK} strokeWidth={3.6} strokeLinecap="round" fill="none" />;
    }
  };
  return (
    <G>
      {eyes}
      <Path d={bl} stroke={INK} strokeWidth={SW} strokeLinecap="round" fill="none" />
      <Path d={br} stroke={INK} strokeWidth={SW} strokeLinecap="round" fill="none" />
      {mouth()}
    </G>
  );
}

/** The whole drawing in an s×s box. */
export function OkioArt({ size: s, face = 'bored', curled, blink = 0, look = 0, talk = 0 }: { size: number; face?: Face; curled?: boolean; blink?: number; look?: number; talk?: number }) {
  return (
    <Svg width={s} height={s} viewBox="0 0 200 200" pointerEvents="none">
      {curled ? (
        <>
          <Ellipse cx={100} cy={194} rx={56} ry={5} fill={INK} opacity={0.1} />
          <Parts parts={BALL} />
        </>
      ) : (
        <>
          <Parts parts={BODY} />
          <FaceArt face={face} blink={blink} look={look} talk={talk} />
        </>
      )}
    </Svg>
  );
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
  const h = s * 0.42;
  const ty = y.interpolate({ inputRange: [0, 1], outputRange: [0, h + 8] });
  return (
    <View pointerEvents="none" style={[{ width: s, height: h, overflow: 'hidden' }, style]}>
      <Animated.View style={{ transform: [{ translateY: ty }] }}>
        <View style={{ marginTop: -s * 0.22 }}>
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
  paw: { position: 'absolute', borderRadius: 999, backgroundColor: OKIO_COLORS.body, borderWidth: 2.5, borderColor: OKIO_COLORS.scale },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink, lineHeight: size.sm * 1.35 },
});
