import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { candy, colors, depth, fonts, radius, size, space, type CandyName } from '@/theme';

type Tone = 'display' | 'body';

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Body({ children, style, tone = 'body' }: { children: ReactNode; style?: StyleProp<TextStyle>; tone?: Tone }) {
  return <Text style={[tone === 'display' ? styles.bodyDisplay : styles.body, style]}>{children}</Text>;
}

/**
 * A chunky 3D block: a darker edge sits under the top face. Used for buttons, banners and cards.
 * When pressable, the face drops onto its edge while pressed.
 */
export function Block3D({
  colour = 'cream',
  children,
  onPress,
  style,
  faceStyle,
  edge = depth.md,
  rounded = radius.pill,
  shine = true,
}: {
  colour?: CandyName;
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  edge?: number;
  rounded?: number;
  shine?: boolean;
}) {
  const [pressed, setPressed] = useState(false);
  const c = candy[colour];
  const drop = pressed ? edge : 0;
  const content = (
    <View style={[{ paddingBottom: edge }, onPress ? null : style]}>
      <View style={[StyleSheet.absoluteFill, { top: edge, backgroundColor: c.edge, borderRadius: rounded }]} />
      <View style={[styles.face, { backgroundColor: c.top, borderRadius: rounded, transform: [{ translateY: drop }] }, faceStyle]}>
        {shine && <View style={[styles.shine, { borderRadius: rounded }]} />}
        {children}
      </View>
    </View>
  );
  if (!onPress) return content;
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
      {content}
    </Pressable>
  );
}

export function Button3D({ label, colour = 'purple', onPress, style }: { label: string; colour?: CandyName; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Block3D colour={colour} onPress={onPress} style={style} faceStyle={styles.button}>
      <Text style={[styles.buttonLabel, { color: candy[colour].on }]}>{label}</Text>
    </Block3D>
  );
}

/** A small white 3D pill with an icon and a number (battery, coins, streak). */
export function StatPill({ icon, value, label }: { icon: ReactNode; value: string | number; label: string }) {
  return (
    <Block3D colour="cream" edge={depth.sm} shine={false} faceStyle={styles.stat}>
      <View accessible accessibilityLabel={`${label}: ${value}`} style={styles.statRow}>
        {icon}
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </Block3D>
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
  title: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.4 },
  bodyDisplay: { fontFamily: fonts.display, fontSize: size.md, color: colors.ink },
  face: { overflow: 'hidden' },
  shine: {
    position: 'absolute',
    top: space.xs,
    left: space.xl,
    width: '45%',
    height: space.sm,
    backgroundColor: colors.white,
    opacity: 0.3,
  },
  button: { paddingVertical: space.lg, paddingHorizontal: space.xl, alignItems: 'center' },
  buttonLabel: { fontFamily: fonts.displayBold, fontSize: size.lg },
  stat: { paddingVertical: space.sm, paddingHorizontal: space.md },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  statValue: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  bubble: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    maxWidth: 190,
  },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
});
