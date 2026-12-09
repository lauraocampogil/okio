import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { aura, candy, colors, fonts, glow, radius, shadow, size, space, type CandyName } from '@/theme';

type Tone = 'display' | 'body';
type Aura = keyof typeof aura;

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Body({ children, style, tone = 'body' }: { children: ReactNode; style?: StyleProp<TextStyle>; tone?: Tone }) {
  return <Text style={[tone === 'display' ? styles.bodyDisplay : styles.body, style]}>{children}</Text>;
}

/**
 * A soft surface. `glass` (default) is frosted: a faint white veil with a hairline edge.
 * Give `aura` to fill it with blended light instead. When pressable it eases in a little while pressed.
 */
export function Surface({
  children,
  onPress,
  style,
  faceStyle,
  rounded = radius.pill,
  aura: light,
  colour,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  rounded?: number;
  aura?: Aura;
  /** Legacy: a world colour, used for its soft glow. */
  colour?: CandyName;
}) {
  const [pressed, setPressed] = useState(false);
  const glowColour = colour ? candy[colour].glow : light ? 'rgba(183, 160, 255, 0.45)' : 'rgba(122, 104, 184, 0.18)';
  const base: StyleProp<ViewStyle> = [
    { borderRadius: rounded, overflow: 'hidden', boxShadow: shadow.md(glowColour) },
    light ? null : styles.glass,
    pressed && styles.pressed,
  ];
  const face = light ? (
    <LinearGradient colors={aura[light]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[base, faceStyle, onPress ? null : style]}>
      {children}
    </LinearGradient>
  ) : (
    <View style={[base, faceStyle, onPress ? null : style]}>{children}</View>
  );
  if (!onPress) return face;
  return (
    <Pressable
      accessibilityRole="button"
      style={style}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {});
        onPress();
      }}
    >
      {face}
    </Pressable>
  );
}

/** Main action: a pill of blended light. `quiet` is the frosted secondary version. */
export function Button({ label, onPress, style, quiet, light = 'dawn' }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle>; quiet?: boolean; light?: Aura }) {
  return (
    <Surface onPress={onPress} style={style} faceStyle={styles.button} aura={quiet ? undefined : light}>
      <Text style={[styles.buttonLabel, { color: quiet ? colors.text : colors.ink }]}>{label}</Text>
    </Surface>
  );
}

/** A small frosted pill with an icon and a number (battery, coins, streak). */
export function StatPill({ icon, value, label }: { icon: ReactNode; value: string | number; label: string }) {
  return (
    <Surface faceStyle={styles.stat}>
      <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.statRow}>
        {icon}
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </Surface>
  );
}

/** Okio's speech bubble: frosted, with a faint warm glow. */
export function Bubble({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.bubble, style]}>
      <Text style={styles.bubbleText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.displayBold, fontSize: size.xl + 2, color: colors.text, letterSpacing: -0.6 },
  body: { fontFamily: fonts.body, fontSize: size.md, color: colors.textSoft, lineHeight: size.md * 1.45 },
  bodyDisplay: { fontFamily: fonts.display, fontSize: size.md, color: colors.text },
  glass: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassLine },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  button: { paddingVertical: space.lg, paddingHorizontal: space.xl, alignItems: 'center' },
  buttonLabel: { fontFamily: fonts.bodyBold, fontSize: size.lg, letterSpacing: -0.2 },
  stat: { paddingVertical: space.sm, paddingHorizontal: space.md },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  statValue: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.text },
  bubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    boxShadow: `0px 6px 30px ${glow.peach}55`,
    borderRadius: radius.lg,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    maxWidth: 190,
  },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
});
