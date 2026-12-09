import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { candy, colors, fonts, radius, shadow, size, space, type CandyName } from '@/theme';

type Tone = 'display' | 'body';


export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Body({ children, style, tone = 'body' }: { children: ReactNode; style?: StyleProp<TextStyle>; tone?: Tone }) {
  return <Text style={[tone === 'display' ? styles.bodyDisplay : styles.body, style]}>{children}</Text>;
}

/**
 * A soft surface: flat colour, generous rounding and a diffuse coloured shadow, no outline.
 * Used for buttons, banners and cards. When pressable it eases down a little while pressed.
 */
export function Surface({
  colour = 'cream',
  children,
  onPress,
  style,
  faceStyle,
  rounded = radius.pill,
  lift = 'md',
}: {
  colour?: CandyName;
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  rounded?: number;
  lift?: keyof typeof shadow;
}) {
  const [pressed, setPressed] = useState(false);
  const c = candy[colour];
  const face = (
    <View
      style={[
        { backgroundColor: c.top, borderRadius: rounded, boxShadow: shadow[lift](c.glow) },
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

export function Button({ label, colour = 'purple', onPress, style }: { label: string; colour?: CandyName; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Surface colour={colour} onPress={onPress} style={style} faceStyle={styles.button} lift="lg">
      <Text style={[styles.buttonLabel, { color: candy[colour].on }]}>{label}</Text>
    </Surface>
  );
}

/**
 * Frosted glass: blurs whatever is behind it, with a light veil and a bright hairline edge.
 * Used for the small things that float over the map: the counters and the tab bar.
 */
export function Glass({ children, style, rounded = radius.pill }: { children: ReactNode; style?: StyleProp<ViewStyle>; rounded?: number }) {
  return (
    <BlurView intensity={40} tint="light" style={[styles.glass, { borderRadius: rounded }, style]}>
      {children}
    </BlurView>
  );
}

/** A small glass pill with an icon and a number (battery, coins, streak). */
export function StatPill({ icon, value, label }: { icon: ReactNode; value: string | number; label: string }) {
  return (
    <Glass style={styles.stat}>
      <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.statRow}>
        {icon}
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </Glass>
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
  glass: {
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.7)',
    boxShadow: '0px 8px 24px rgba(30, 21, 48, 0.12)',
  },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.92 },
  button: { paddingVertical: space.lg, paddingHorizontal: space.xl, alignItems: 'center' },
  buttonLabel: { fontFamily: fonts.bodyBold, fontSize: size.lg, letterSpacing: -0.2 },
  stat: { paddingVertical: space.sm, paddingHorizontal: space.md },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  statValue: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  bubble: {
    backgroundColor: colors.white,
    boxShadow: '0px 8px 24px rgba(30, 21, 48, 0.12)',
    borderRadius: radius.lg,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    maxWidth: 190,
  },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
});
