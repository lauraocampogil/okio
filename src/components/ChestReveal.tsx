import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';
import { Okio, OkioSays } from './Okio';
import { CoinIcon } from './icons';
import { candy, colors, fonts, size, space } from '@/theme';

const COINS = 12;
const LINE = '#6E4637'; // the warm brown line of Okio's drawing and the worlds
// toon shading: a light, a base and a shadow tone of the wood and the metal
const WOOD = { light: '#F2AE5C', base: '#DE8D3B', dark: '#B9692A', side: '#A65A1E' };
const METAL = { light: '#D9D6DE', base: '#A9A6B0', dark: '#7C7884' };
/** Both drawings share this box, so the lid can turn on the hinge line (y = 62). */
const VB = { w: 180, h: 150, hinge: 62 };

/** The chest body seen a little from the right: front, right side, metal bands and the lock. */
export function ChestBody({ w = 180, open = 0 }: { w?: number; open?: number }) {
  return (
    <Svg width={w} height={(w * VB.h) / VB.w} viewBox={`0 0 ${VB.w} ${VB.h}`}>
      <Ellipse cx={92} cy={142} rx={84} ry={7} fill="rgba(0,0,0,0.18)" />
      {/* inside (seen when the lid is open): dark wood and a pile of gold */}
      <G opacity={open}>
        <Path d={`M12 ${VB.hinge} L150 ${VB.hinge} L168 50 L30 50 Z`} fill="#5A2E14" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
        <Path d="M26 60 Q44 40 62 52 Q78 36 96 50 Q114 36 130 50 Q146 42 156 56 L150 62 L14 62 Z" fill={candy.yellow.top} stroke={LINE} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M50 50 Q56 46 62 49 M98 44 Q104 40 110 44" stroke="#FFF2B0" strokeWidth={3} strokeLinecap="round" fill="none" />
      </G>
      {/* right side */}
      <Path d={`M150 ${VB.hinge} L168 50 L168 128 L150 140 Z`} fill={WOOD.side} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
      <Path d={`M156 ${VB.hinge - 4} L162 54 L162 132 L156 136 Z`} fill={METAL.dark} />
      {/* front */}
      <Rect x={12} y={VB.hinge} width={138} height={78} rx={5} fill={WOOD.base} stroke={LINE} strokeWidth={3} />
      <Rect x={16} y={VB.hinge + 4} width={130} height={7} rx={3} fill={WOOD.light} />
      <Path d="M14 96 L148 96 M14 120 L148 120" stroke={WOOD.dark} strokeWidth={3} />
      <Rect x={16} y={128} width={130} height={9} rx={3} fill={WOOD.dark} opacity={0.6} />
      {/* metal bands */}
      {[26, 122].map((x) => (
        <G key={x}>
          <Rect x={x} y={VB.hinge} width={15} height={78} fill={METAL.base} stroke={LINE} strokeWidth={2.5} />
          <Rect x={x + 3} y={VB.hinge + 3} width={4} height={72} rx={2} fill={METAL.light} />
          <Rect x={x + 11} y={VB.hinge + 3} width={2} height={72} fill={METAL.dark} />
        </G>
      ))}
      {/* the lock */}
      <Rect x={68} y={VB.hinge + 4} width={26} height={30} rx={6} fill={candy.yellow.top} stroke={LINE} strokeWidth={2.5} />
      <Rect x={71} y={VB.hinge + 7} width={6} height={22} rx={3} fill="#FFF2B0" />
      <Path d={`M81 ${VB.hinge + 14} a4 4 0 1 1 0.1 0 M81 ${VB.hinge + 17} L81 ${VB.hinge + 25}`} stroke={LINE} strokeWidth={3} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** The lid, drawn in the same box as the body so it turns on the hinge. */
export function ChestLid({ w = 180 }: { w?: number }) {
  return (
    <Svg width={w} height={(w * VB.h) / VB.w} viewBox={`0 0 ${VB.w} ${VB.h}`}>
      {/* right side of the lid */}
      <Path d={`M150 ${VB.hinge} L168 50 L168 32 Q166 6 136 6 L120 16 Q150 16 150 42 Z`} fill={WOOD.side} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
      {/* front: half a barrel */}
      <Path d={`M12 ${VB.hinge} L12 42 Q12 16 42 16 L120 16 Q150 16 150 42 L150 ${VB.hinge} Z`} fill={WOOD.base} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M20 36 Q22 22 42 22 L120 22 Q140 22 142 36 Z" fill={WOOD.light} />
      <Path d={`M14 ${VB.hinge - 6} L148 ${VB.hinge - 6}`} stroke={WOOD.dark} strokeWidth={3} />
      {[26, 122].map((x) => (
        <G key={x}>
          <Rect x={x} y={16} width={15} height={VB.hinge - 16} fill={METAL.base} stroke={LINE} strokeWidth={2.5} />
          <Rect x={x + 3} y={20} width={4} height={VB.hinge - 24} rx={2} fill={METAL.light} />
        </G>
      ))}
      <Rect x={71} y={VB.hinge - 12} width={20} height={14} rx={4} fill={candy.yellow.top} stroke={LINE} strokeWidth={2.5} />
    </Svg>
  );
}

/**
 * Full-screen chest opening: the chest slides in, rattles three times (each harder), the lid swings
 * back on its hinge in 3D, light comes out of the gold inside, coins fly up and the number counts up.
 * Tap to close. Smooth easing only, no bounces.
 */
export function ChestReveal({ coins, onClose }: { coins: number; onClose: () => void }) {
  const drop = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const lid = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const fly = useRef(Array.from({ length: COINS }, () => new Animated.Value(0))).current;
  const paths = useRef(Array.from({ length: COINS }, (_, n) => ({ x: (n - (COINS - 1) / 2) * 24 + (Math.random() * 16 - 8), up: 170 + Math.random() * 100 }))).current;
  const [shown, setShown] = useState(0);
  const [inside, setInside] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setInterval>[] = [];
    const rattle = (amp: number, wait = 260) =>
      Animated.sequence([
        ...[amp, -amp, amp * 0.7, -amp * 0.7, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true })),
        Animated.delay(wait),
      ]);
    const tap = (style: Haptics.ImpactFeedbackStyle) => Haptics.impactAsync(style).catch(() => {});
    const id = lid.addListener(({ value }) => setInside(Math.min(1, value * 2.5)));

    Animated.sequence([
      Animated.timing(drop, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(250),
    ]).start(() => {
      tap(Haptics.ImpactFeedbackStyle.Light);
      rattle(4).start(() => {
        tap(Haptics.ImpactFeedbackStyle.Medium);
        rattle(7).start(() => {
          tap(Haptics.ImpactFeedbackStyle.Heavy);
          rattle(10, 60).start(() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            Animated.parallel([
              Animated.timing(lid, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
              Animated.timing(burst, { toValue: 1, duration: 600, delay: 120, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
              Animated.stagger(
                40,
                fly.map((f) => Animated.timing(f, { toValue: 1, duration: 1000, easing: Easing.out(Easing.quad), useNativeDriver: true })),
              ),
            ]).start(() => setDone(true));
            Animated.loop(Animated.timing(spin, { toValue: 1, duration: 12000, easing: Easing.linear, useNativeDriver: true })).start();
            let n = 0;
            const step = Math.max(1, Math.round(coins / 18));
            const t = setInterval(() => {
              n = Math.min(coins, n + step);
              setShown(n);
              if (n >= coins) clearInterval(t);
            }, 40);
            timers.push(t);
          });
        });
      });
    });
    return () => {
      lid.removeListener(id);
      timers.forEach(clearInterval);
    };
  }, [burst, coins, drop, fly, lid, shake, spin]);

  const W = 200;
  const H = (W * VB.h) / VB.w;
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => done && onClose()} style={s.scrim}>
        <View style={s.stage}>
          {/* light rays coming out of the chest */}
          <Animated.View
            pointerEvents="none"
            style={[
              s.burst,
              {
                opacity: burst.interpolate({ inputRange: [0, 1], outputRange: [0, 0.9] }),
                transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }, { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
              },
            ]}
          >
            <Svg width={380} height={380} viewBox="-190 -190 380 380">
              {Array.from({ length: 14 }, (_, n) => (
                <Path key={n} d="M-16 -30 L0 -190 L16 -30 Z" fill="#FFE98A" opacity={n % 2 ? 0.35 : 0.7} transform={`rotate(${(n * 360) / 14})`} />
              ))}
            </Svg>
          </Animated.View>

          <Animated.View
            style={{
              width: W,
              height: H,
              transform: [
                { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [380, 0] }) },
                { rotate: shake.interpolate({ inputRange: [-15, 15], outputRange: ['-15deg', '15deg'] }) },
              ],
              opacity: drop,
            }}
          >
            {/* coins fly out from inside the chest */}
            {fly.map((f, n) => (
              <Animated.View
                key={n}
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: W / 2 - 15,
                  top: (VB.hinge / VB.h) * H - 20,
                  zIndex: 3,
                  opacity: f.interpolate({ inputRange: [0, 0.08, 0.8, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    { translateX: f.interpolate({ inputRange: [0, 1], outputRange: [0, paths[n].x] }) },
                    { translateY: f.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, -paths[n].up, -paths[n].up + 80] }) },
                    { rotateY: f.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${n % 2 ? 540 : -540}deg`] }) },
                  ],
                }}
              >
                <CoinIcon size={30} />
              </Animated.View>
            ))}
            <View style={StyleSheet.absoluteFill}>
              <ChestBody w={W} open={inside} />
            </View>
            {/* the lid swings back on its hinge, in perspective */}
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                {
                  zIndex: 2,
                  transformOrigin: `50% ${(VB.hinge / VB.h) * 100}%`,
                  transform: [{ perspective: 700 }, { rotateX: lid.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-72deg'] }) }],
                },
              ]}
            >
              <ChestLid w={W} />
            </Animated.View>
          </Animated.View>

          <Animated.View style={[s.result, { opacity: burst, transform: [{ translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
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
  scrim: { flex: 1, backgroundColor: 'rgba(24, 20, 30, 0.9)', justifyContent: 'center' },
  stage: { alignItems: 'center', gap: space.xl, paddingHorizontal: space.lg },
  burst: { position: 'absolute', top: -140 },
  result: { alignItems: 'center', gap: space.lg, alignSelf: 'stretch' },
  amount: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  amountText: { fontFamily: fonts.displayBold, fontSize: size.xxl + 10, color: candy.yellow.top },
  okio: { flexDirection: 'row', alignItems: 'center', gap: space.sm, alignSelf: 'stretch' },
  hint: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.white },
});
