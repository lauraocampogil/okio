import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * Okio's motion kit: small, springy movements that make the app feel alive (BitePal / Duolingo style).
 * Everything uses the native driver and is cheap enough to put on every screen.
 */

/** Fades and springs its children in on mount: from slightly below (`up`) or slightly small (`scale`). */
export function Appear({ children, delay = 0, from = 'up', style }: { children: ReactNode; delay?: number; from?: 'up' | 'scale'; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, delay, useNativeDriver: true, speed: 14, bounciness: 9 }).start();
  }, [v, delay]);
  const transform =
    from === 'up'
      ? [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }]
      : [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }];
  return <Animated.View style={[{ opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }), transform }, style]}>{children}</Animated.View>;
}

/** Shakes sideways each time `trigger` changes to a new truthy value (a wrong answer). */
export function Shake({ children, trigger, style }: { children: ReactNode; trigger: unknown; style?: StyleProp<ViewStyle> }) {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!trigger) return;
    Animated.sequence([10, -9, 7, -5, 3, 0].map((to) => Animated.timing(x, { toValue: to, duration: 55, useNativeDriver: true }))).start();
  }, [trigger, x]);
  return <Animated.View style={[{ transform: [{ translateX: x }] }, style]}>{children}</Animated.View>;
}

/** Gives a happy little bounce each time `trigger` changes to a new truthy value (a right answer, coins). */
export function Pop({ children, trigger, style }: { children: ReactNode; trigger: unknown; style?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!trigger) return;
    s.setValue(0.94);
    Animated.spring(s, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 18 }).start();
  }, [trigger, s]);
  return <Animated.View style={[{ transform: [{ scale: s }] }, style]}>{children}</Animated.View>;
}

/** Slides up from below with a soft spring (bottom sheets, feedback strips). */
export function SlideUp({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, useNativeDriver: true, speed: 13, bounciness: 7 }).start();
  }, [v]);
  return <Animated.View style={[{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [260, 0] }) }] }, style]}>{children}</Animated.View>;
}

/** Reveals text a few characters at a time, like Okio typing. Shows the whole text at once to screen readers. */
export function useTyped(text: string, cps = 55) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const step = Math.max(1, Math.ceil(text.length / ((text.length / cps) * 30)));
    const id = setInterval(() => {
      setN((c) => {
        if (c >= text.length) {
          clearInterval(id);
          return c;
        }
        return Math.min(text.length, c + step);
      });
    }, 33);
    return () => clearInterval(id);
  }, [text, cps]);
  return text.slice(0, n);
}

const BITS = ['#FF7A3D', '#FFD23F', '#B6E35A', '#FF5FA2', '#23212A', '#8FC7FF'];

/** A burst of confetti from the top centre of its parent. Re-runs each time `trigger` changes. */
export function Confetti({ trigger, count = 26 }: { trigger: unknown; count?: number }) {
  const [burst, setBurst] = useState(0);
  useEffect(() => {
    if (trigger) setBurst((b) => b + 1);
  }, [trigger]);
  if (!burst) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: count }, (_, i) => (
        <Bit key={`${burst}-${i}`} i={i} />
      ))}
    </View>
  );
}

function Bit({ i }: { i: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const dx = useRef((Math.random() - 0.5) * 360).current;
  const up = useRef(120 + Math.random() * 160).current;
  const spin = useRef((Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 360)).current;
  const w = 6 + (i % 3) * 3;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 1300 + Math.random() * 500, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [v]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: '50%',
        top: '35%',
        width: w,
        height: i % 2 ? w : w * 1.8,
        borderRadius: i % 4 === 0 ? w : 2,
        backgroundColor: BITS[i % BITS.length],
        opacity: v.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }),
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
          { translateY: v.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, -up, up * 0.9] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${spin}deg`] }) },
        ],
      }}
    />
  );
}

/** Counts a number up from 0 (rewards). */
export function useCountUp(to: number, ms = 900) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / ms);
      setN(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t >= 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [to, ms]);
  return n;
}
