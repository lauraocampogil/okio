import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { candy, colors, fonts, offset, radius, shadow, size, space, type CandyName } from '@/theme';

type Tone = 'display' | 'body';


export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Body({ children, style, tone = 'body' }: { children: ReactNode; style?: StyleProp<TextStyle>; tone?: Tone }) {
  return <Text style={[tone === 'display' ? styles.bodyDisplay : styles.body, style]}>{children}</Text>;
}

/**
 * A flat surface: solid colour and generous rounding. No shadow, no gradient, no outline.
 * `bubble` gives it Okio's chat shape: every corner round except one small one, like a message.
 */
export function Surface({
  colour = 'cream',
  children,
  onPress,
  style,
  faceStyle,
  rounded = radius.pill,
  lift = 'md',
  bubble,
}: {
  colour?: CandyName;
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  rounded?: number;
  lift?: keyof typeof shadow;
  /** which corner is the small "message" corner */
  bubble?: 'left' | 'right';
}) {
  const [pressed, setPressed] = useState(false);
  const c = candy[colour];
  const face = (
    <View
      style={[
        { backgroundColor: c.top, borderRadius: rounded },
        bubble === 'left' && { borderBottomLeftRadius: 6 },
        bubble === 'right' && { borderBottomRightRadius: 6 },
        pressed && styles.pressed,
        faceStyle,
        onPress ? null : style,
      ]}
    >
      {children}
    </View>
  );
  if (!onPress) return face;
  return (
    <Pressable
      accessibilityRole="button"
      style={style}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
    >
      {face}
    </Pressable>
  );
}

/**
 * Okio's button: a flat pill in Okio orange (or another colour) with a solid ink shadow set down-right.
 * Pressing pushes the pill onto its shadow, like a sticker pressed flat.
 */
export function Button({ label, colour = 'orange', onPress, style }: { label: string; colour?: CandyName; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const [pressed, setPressed] = useState(false);
  const c = candy[colour];
  const off = colour === 'locked' ? 0 : 1;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[{ paddingRight: offset.x, paddingBottom: offset.y }, style]}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
    >
      <View style={[styles.btnShadow, { opacity: off }]} />
      <View
        style={[
          styles.button,
          { backgroundColor: c.top },
          pressed && off ? { transform: [{ translateX: offset.x }, { translateY: offset.y }] } : null,
        ]}
      >
        <Text style={[styles.buttonLabel, { color: c.on }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

/**
 * One of Okio's handwritten notes stuck on the screen: a small sarcastic aside,
 * slightly tilted, in his handwriting, with a scribbled arrow when it points at something.
 */
export function Note({ text, tilt = -3, arrow, style, textColour }: { text: string; tilt?: number; textColour?: string; arrow?: 'down-left' | 'down-right' | 'left' | 'right' | 'up'; style?: StyleProp<ViewStyle> }) {
  const arrowPath =
    arrow === 'down-left' ? 'M30 2 C26 14 18 22 6 26 M6 26 l3 -8 M6 26 l8 1'
      : arrow === 'down-right' ? 'M4 2 C8 14 16 22 28 26 M28 26 l-3 -8 M28 26 l-8 1'
        : arrow === 'up' ? 'M17 27 C12 20 12 10 17 2 M17 2 l-6 6 M17 2 l5 7'
        : arrow === 'left' ? 'M32 14 C24 6 14 6 4 14 M4 14 l8 -3 M4 14 l5 6'
          : 'M2 14 C10 6 20 6 30 14 M30 14 l-8 -3 M30 14 l-5 6';
  return (
    <View pointerEvents="none" style={[{ transform: [{ rotate: `${tilt}deg` }], alignItems: 'center' }, style]}>
      {arrow === 'up' ? (
        <Svg width={34} height={28} viewBox="0 0 34 28">
          <Path d={arrowPath} stroke={colors.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      ) : null}
      <Text style={[styles.note, textColour ? { color: textColour } : null]}>{text}</Text>
      {arrow && arrow !== 'up' ? (
        <Svg width={34} height={28} viewBox="0 0 34 28" style={{ alignSelf: arrow.includes('left') ? 'flex-start' : 'flex-end' }}>
          <Path d={arrowPath} stroke={colors.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      ) : null}
    </View>
  );
}

/**
 * Progress made of Okio's scales: each step is a scale that fills with orange,
 * overlapping the next one a little, like the scales on his back.
 */
export function ScaleProgress({ value, total, style }: { value: number; total: number; style?: StyleProp<ViewStyle> }) {
  const n = Math.max(1, total);
  return (
    <View accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: n, now: value }} style={[styles.scaleRow, style]}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 14, marginLeft: i ? -3 : 0, zIndex: n - i }}>
          <Svg width="100%" height="100%" viewBox="0 0 40 14" preserveAspectRatio="none">
            <Path d="M2 7 C2 2 8 1 20 1 C32 1 38 3 38 7 C38 11 32 13 20 13 C8 13 2 12 2 7Z" fill={i < value ? candy.orange.top : colors.creamDeep} stroke={colors.cream} strokeWidth={2} />
          </Svg>
        </View>
      ))}
    </View>
  );
}

/**
 * A white floating pill with a soft shadow, for the small things that sit over the map:
 * the counters and the tab bar.
 */
export function Floating({ children, style, rounded = radius.pill }: { children: ReactNode; style?: StyleProp<ViewStyle>; rounded?: number }) {
  return <View style={[styles.floating, { borderRadius: rounded }, style]}>{children}</View>;
}

/** A small white pill with an icon and a number (battery, coins, streak). */
export function StatPill({ icon, value, label }: { icon: ReactNode; value: string | number; label: string }) {
  return (
    <Floating style={styles.stat}>
      <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.statRow}>
        {icon}
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </Floating>
  );
}

/** Okio's speech bubble. */
export function Bubble({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.bubble, style]}>
      <Text style={styles.bubbleText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.displayBold, fontSize: size.xl + 2, color: colors.ink, letterSpacing: -0.6 },
  body: { fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.4 },
  bodyDisplay: { fontFamily: fonts.display, fontSize: size.md, color: colors.ink },
  floating: {
    backgroundColor: colors.card,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  button: { height: 50, borderRadius: radius.pill, paddingHorizontal: space.xl, alignItems: 'center', justifyContent: 'center' },
  btnShadow: { position: 'absolute', left: offset.x, top: offset.y, right: 0, bottom: 0, borderRadius: radius.pill, backgroundColor: offset.colour },
  buttonLabel: { fontFamily: fonts.displayBold, fontSize: 16, letterSpacing: 0.1 },
  note: { fontFamily: fonts.hand, fontSize: 19, color: colors.ink, lineHeight: 22, textAlign: 'center' },
  scaleRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { paddingVertical: space.sm, paddingHorizontal: space.md },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  statValue: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  bubble: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    maxWidth: 190,
  },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
});
