import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { candy } from '@/theme';

/**
 * The launch animation (splash B1). It starts exactly where the native splash ends, the wordmark
 * on orange; the three scales of the i fan open one by one (left, middle, right), then the logo
 * glides up while Okio rises from the bottom edge, blinks, and everything fades into the app.
 * Smooth easing only: no bounces.
 */
export function LaunchSplash({ onDone }: { onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const logoY = useRef(new Animated.Value(0)).current;
  const okioY = useRef(new Animated.Value(1)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const fan = useRef(SCALES.map(() => new Animated.Value(0))).current;
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    SplashScreen.hideAsync().catch(() => {});
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!alive) return;
      const ease = Easing.bezier(0.22, 0.61, 0.36, 1);
      if (reduce) {
        fan.forEach((v) => v.setValue(1));
        Animated.timing(fade, { toValue: 0, duration: 300, delay: 500, useNativeDriver: true }).start(() => onDone());
        return;
      }
      // the three scales fan open from the middle one, one after the other
      Animated.stagger(
        150,
        fan.map((v) => Animated.timing(v, { toValue: 1, duration: 520, easing: ease, useNativeDriver: true })),
      ).start();
      const FAN = 850;
      Animated.parallel([
        Animated.timing(logoY, { toValue: 1, duration: 900, delay: FAN, easing: ease, useNativeDriver: true }),
        Animated.timing(okioY, { toValue: 0, duration: 1100, delay: FAN + 150, easing: ease, useNativeDriver: true }),
      ]).start();
      // two blinks, like the design
      [FAN + 1500, FAN + 1950].forEach((t) => {
        timers.push(setTimeout(() => setBlink(true), t));
        timers.push(setTimeout(() => setBlink(false), t + 130));
      });
      Animated.timing(fade, { toValue: 0, duration: 450, delay: FAN + 2500, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => onDone());
    });
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [fade, fan, logoY, okioY, onDone]);

  const okioSize = Math.min(420, width * 1.05);
  const logoW = 180;
  const logoH = (logoW * 358) / 541;
  // the logo starts centred (where the native splash drew it) and settles at about a quarter of the screen
  const logoShift = logoY.interpolate({ inputRange: [0, 1], outputRange: [0, -(height / 2 - height * 0.3)] });
  const okioShift = okioY.interpolate({ inputRange: [0, 1], outputRange: [0, okioSize] });

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.screen, { opacity: fade }]} accessibilityLabel="Okio">
      <Animated.View style={{ width: logoW, height: logoH, transform: [{ translateY: logoShift }] }}>
        <Image source={require('../../assets/brand/wordmark-white.png')} style={{ width: logoW, height: logoH }} resizeMode="contain" />
        {SCALES.map((sc, i) => {
          const k = logoW / LOGO_W;
          // each scale starts folded onto the middle one (moved and turned towards it, small), then opens to its place
          const dx = (MID_X - (sc.x + sc.w / 2)) * k;
          return (
            <Animated.Image
              key={sc.key}
              source={sc.src}
              style={{
                position: 'absolute',
                left: sc.x * k,
                top: sc.y * k,
                width: sc.w * k,
                height: sc.h * k,
                opacity: fan[i].interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
                transform: [
                  { translateX: fan[i].interpolate({ inputRange: [0, 1], outputRange: [dx, 0] }) },
                  { translateY: fan[i].interpolate({ inputRange: [0, 1], outputRange: [8 * k * 3, 0] }) },
                  { rotate: fan[i].interpolate({ inputRange: [0, 1], outputRange: [`${-sc.turn}deg`, '0deg'] }) },
                  { scale: fan[i].interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) },
                ],
              }}
              resizeMode="contain"
            />
          );
        })}
      </Animated.View>
      <Animated.View style={[s.okio, { width: okioSize, height: okioSize, bottom: -okioSize * 0.37, marginLeft: -okioSize / 2, transform: [{ translateY: okioShift }] }]}>
        <Image source={require('../../assets/brand/okio-peek.png')} style={{ position: 'absolute', left: 0, top: 0, width: okioSize, height: okioSize }} resizeMode="contain" />
        <Image source={require('../../assets/brand/okio-peek-blink.png')} style={{ position: 'absolute', left: 0, top: 0, width: okioSize, height: okioSize, opacity: blink ? 1 : 0 }} resizeMode="contain" />
      </Animated.View>
    </Animated.View>
  );
}

/** The three scales of the i, cut from the 541 × 358 logo (x, y, size in that image); turn = how much each is tilted. */
const LOGO_W = 541;
const MID_X = 343.5;
const SCALES = [
  { key: 'left', src: require('../../assets/brand/scale-left.png'), x: 270, y: 84, w: 44, h: 47, turn: -34 },
  { key: 'mid', src: require('../../assets/brand/scale-mid.png'), x: 321, y: 57, w: 45, h: 53, turn: 0 },
  { key: 'right', src: require('../../assets/brand/scale-right.png'), x: 374, y: 77, w: 44, h: 47, turn: 34 },
];

const s = StyleSheet.create({
  screen: { backgroundColor: candy.orange.top, alignItems: 'center', justifyContent: 'center', zIndex: 100, overflow: 'hidden' },
  okio: { position: 'absolute', left: '50%' },
});

export default LaunchSplash;
