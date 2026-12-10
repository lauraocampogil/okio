import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Path, Rect } from 'react-native-svg';
import { Okio, OkioSays } from './Okio';
import { CoinIcon } from './icons';
import { candy, colors, fonts, size, space } from '@/theme';

const COINS = 10;

/** The chest body (no lid), drawn so the lid can be animated on top. */
export function ChestBody({ w = 150 }: { w?: number }) {
  return (
    <Svg width={w} height={w * 0.6} viewBox="0 0 150 90">
      <Rect x={8} y={6} width={134} height={80} rx={14} fill="#C9802F" />
      <Rect x={8} y={6} width={134} height={16} fill="#A9631E" />
      <Rect x={20} y={22} width={14} height={64} fill="#B36F26" />
      <Rect x={116} y={22} width={14} height={64} fill="#B36F26" />
      <Rect x={63} y={14} width={24} height={28} rx={6} fill="#FFD23F" />
      <Rect x={71} y={24} width={8} height={10} rx={3} fill="#A9631E" />
    </Svg>
  );
}

export function ChestLid({ w = 150 }: { w?: number }) {
  return (
    <Svg width={w} height={w * 0.36} viewBox="0 0 150 54">
      <Path d="M8 52 Q8 6 46 6 L104 6 Q142 6 142 52 Z" fill="#E29A45" />
      <Rect x={20} y={10} width={14} height={42} fill="#CF8634" />
      <Rect x={116} y={10} width={14} height={42} fill="#CF8634" />
    </Svg>
  );
}

/**
 * Full-screen chest opening: the chest drops in, rattles three times (each harder),
 * the lid pops off, light bursts out, coins fly up and the number counts up. Tap to close.
 */
export function ChestReveal({ coins, onClose }: { coins: number; onClose: () => void }) {
  const drop = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const squash = useRef(new Animated.Value(0)).current;
  const lid = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const fly = useRef(Array.from({ length: COINS }, () => new Animated.Value(0))).current;
  const paths = useRef(Array.from({ length: COINS }, (_, n) => ({ x: (n - (COINS - 1) / 2) * 26 + (Math.random() * 16 - 8), up: 150 + Math.random() * 90 }))).current;
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const rattle = (amp: number) =>
      Animated.sequence([
        ...[amp, -amp, amp * 0.7, -amp * 0.7, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true })),
        Animated.delay(260),
      ]);
    const tap = (style: Haptics.ImpactFeedbackStyle) => Animated.delay(0).start(() => Haptics.impactAsync(style).catch(() => {}));

    Animated.sequence([
      Animated.spring(drop, { toValue: 1, useNativeDriver: true, speed: 9, bounciness: 12 }),
      Animated.delay(250),
    ]).start(() => {
      tap(Haptics.ImpactFeedbackStyle.Light);
      rattle(5).start(() => {
        tap(Haptics.ImpactFeedbackStyle.Medium);
        rattle(9).start(() => {
          tap(Haptics.ImpactFeedbackStyle.Heavy);
          Animated.sequence([
            ...[13, -13, 11, -11, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 45, useNativeDriver: true })),
            Animated.timing(squash, { toValue: 1, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          ]).start(() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            Animated.parallel([
              Animated.spring(squash, { toValue: 0, useNativeDriver: true, bounciness: 16 }),
              Animated.timing(lid, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
              Animated.timing(burst, { toValue: 1, duration: 500, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }),
              Animated.stagger(
                45,
                fly.map((f) => Animated.timing(f, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true })),
              ),
            ]).start(() => setDone(true));
            Animated.loop(Animated.timing(spin, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true })).start();
            let n = 0;
            const step = Math.max(1, Math.round(coins / 18));
            const t = setInterval(() => {
              n = Math.min(coins, n + step);
              setShown(n);
              if (n >= coins) clearInterval(t);
            }, 40);
          });
        });
      });
    });
  }, [burst, coins, drop, fly, lid, shake, spin, squash]);

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
    <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => done && onClose()} style={s.scrim}>
      <View style={s.stage}>
        {/* light burst */}
        <Animated.View
          pointerEvents="none"
          style={[
            s.burst,
            {
              opacity: burst,
              transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }, { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
            },
          ]}
        >
          <Svg width={340} height={340} viewBox="-170 -170 340 340">
            {Array.from({ length: 12 }, (_, n) => (
              <Path key={n} d="M-14 -40 L0 -170 L14 -40 Z" fill="#FFE98A" opacity={n % 2 ? 0.55 : 0.9} transform={`rotate(${n * 30})`} />
            ))}
          </Svg>
        </Animated.View>

        <Animated.View
          style={{
            alignItems: 'center',
            transform: [
              { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-500, 0] }) },
              { rotate: shake.interpolate({ inputRange: [-15, 15], outputRange: ['-15deg', '15deg'] }) },
              { scaleY: squash.interpolate({ inputRange: [0, 1], outputRange: [1, 0.86] }) },
              { scaleX: squash.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
            ],
            transformOrigin: 'bottom',
          }}
        >
          {/* coins fly out from inside the chest */}
          {fly.map((f, n) => (
            <Animated.View
              key={n}
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 50,
                opacity: f.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
                transform: [
                  { translateX: f.interpolate({ inputRange: [0, 1], outputRange: [0, paths[n].x] }) },
                  { translateY: f.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, -paths[n].up, -paths[n].up + 70] }) },
                  { rotate: f.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${n % 2 ? 300 : -300}deg`] }) },
                ],
              }}
            >
              <CoinIcon size={30} />
            </Animated.View>
          ))}
          <Animated.View
            style={{
              zIndex: 2,
              marginBottom: -10,
              opacity: lid.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateY: lid.interpolate({ inputRange: [0, 1], outputRange: [0, -150] }) },
                { translateX: lid.interpolate({ inputRange: [0, 1], outputRange: [0, 60] }) },
                { rotate: lid.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '38deg'] }) },
              ],
            }}
          >
            <ChestLid />
          </Animated.View>
          <View>
            <ChestBody />
            {/* the open mouth of the chest, gold inside */}
            <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 2, left: 12, opacity: lid }}>
              <Svg width={126} height={30} viewBox="0 0 126 30">
                <Rect x={0} y={0} width={126} height={26} rx={10} fill="#6B3A1E" />
                <Path d="M10 22 Q30 4 50 16 Q66 2 82 15 Q100 4 116 22 Z" fill="#FFD23F" />
              </Svg>
            </Animated.View>
          </View>
        </Animated.View>

        <Animated.View style={[s.result, { opacity: burst }]}>
          <View style={s.amount}>
            <CoinIcon size={34} />
            <Text style={s.amountText}>+{shown}</Text>
          </View>
          <View style={s.okio}>
            <Okio pose="wave" size={78} mood={done ? 'party' : 'idle'} />
            <OkioSays text={coins >= 40 ? 'Ok, eso es mucho. Comparte. Es broma, no compartas.' : 'Monedas gratis. Literal mi momento favorito del día.'} tail="left" style={{ flex: 1 }} />
          </View>
          <Text style={[s.hint, { opacity: done ? 1 : 0 }]}>Toca para seguir</Text>
        </Animated.View>
      </View>
    </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(30, 21, 48, 0.82)', justifyContent: 'center' },
  stage: { alignItems: 'center', gap: space.xl, paddingHorizontal: space.lg },
  burst: { position: 'absolute', top: -110 },
  result: { alignItems: 'center', gap: space.lg, alignSelf: 'stretch' },
  amount: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  amountText: { fontFamily: fonts.displayBold, fontSize: size.xxl + 10, color: candy.yellow.top },
  okio: { flexDirection: 'row', alignItems: 'center', gap: space.sm, alignSelf: 'stretch' },
  hint: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.white },
});
