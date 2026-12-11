import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Ellipse, G, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Okio, OkioSays, type Face } from '@/components/Okio';
import { Button } from '@/components/ui';
import { CloseIcon, CoinIcon } from '@/components/icons';
import { PLAY_MAX_COINS, useProgress } from '@/state/store';
import { colors, fonts, radius, size, space } from '@/theme';

/**
 * Play with Okio: ants fall from the sky for 20 seconds and you tap them before they land.
 * Okio watches from the bottom and reacts to every catch and every miss. Cheers him up;
 * coins at most once every 30 minutes (one per two ants, up to PLAY_MAX_COINS).
 */

const SECONDS = 20;
const INK = '#2A2140';

function Ant({ s = 46 }: { s?: number }) {
  return (
    <Svg width={s} height={s} viewBox="-12 -12 24 24">
      <G>
        <Path d="M-6 -4l-3 -3M-2 -4l-1 -4M3 -4l1 -4M6 -3l3 -3M-6 3l-3 3M0 4v4M6 3l3 3" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
        <Ellipse cx={-6} cy={0} rx={3.6} ry={3.2} fill={INK} />
        <Ellipse cx={0} cy={0} rx={2.8} ry={2.6} fill={INK} />
        <Ellipse cx={6.5} cy={0} rx={4.4} ry={3.6} fill={INK} />
        <Ellipse cx={7.6} cy={-1.2} rx={1.1} ry={1} fill="#FFFFFF" />
      </G>
    </Svg>
  );
}

type Drop = { id: number; x: number; ms: number; y: Animated.Value };

const CATCH = ['¡Ñam!', 'Esa era mía.', 'Proteína.', 'Crujiente.', 'Otra, otra.', 'Eres buena en esto.'];
const MISS = ['Noooo.', 'Esa se escapa.', 'Mis hormigas…', 'Concéntrate, porfa.'];

export default function AntGame() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { play } = useProgress();
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [left, setLeft] = useState(SECONDS);
  const [caught, setCaught] = useState(0);
  const [missed, setMissed] = useState(0);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [face, setFace] = useState<Face>('bored');
  const [line, setLine] = useState('Caen hormigas. Tú las atrapas. Yo me las como. Trato justo.');
  const [coins, setCoins] = useState(0);
  const nextId = useRef(0);
  const grabbed = useRef(new Set<number>());
  const ground = height - insets.bottom - 190;

  const react = (f: Face, text: string) => {
    setFace(f);
    setLine(text);
  };

  // spawn ants while playing, faster as time goes on
  useEffect(() => {
    if (phase !== 'playing') return;
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const spawn = () => {
      if (!alive) return;
      const y = new Animated.Value(0);
      const ms = 2600 - Math.min(1400, (SECONDS - left) * 70) + Math.random() * 500;
      const drop: Drop = { id: nextId.current++, x: space.lg + Math.random() * (width - space.lg * 2 - 46), ms, y };
      setDrops((d) => [...d, drop]);
      Animated.timing(y, { toValue: 1, duration: ms, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(({ finished }) => {
        if (!finished || !alive || grabbed.current.has(drop.id)) return;
        setDrops((d) => d.filter((x) => x.id !== drop.id));
        setMissed((m) => m + 1);
        react('sad', MISS[Math.floor(Math.random() * MISS.length)]);
      });
      t = setTimeout(spawn, 520 + Math.random() * 420);
    };
    spawn();
    return () => {
      alive = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // the clock
  useEffect(() => {
    if (phase !== 'playing') return;
    if (left <= 0) {
      setPhase('done');
      setDrops([]);
      const n = play(caught);
      setCoins(n);
      react(caught >= 15 ? 'wow' : caught >= 6 ? 'happy' : 'sarcastic', caught >= 15 ? 'Estoy lleno. Y feliz. No se lo digas a nadie.' : caught >= 6 ? 'Buena merienda. Gracias.' : 'Bueno. Algo es algo.');
      return;
    }
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left]);

  const grab = (d: Drop) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    grabbed.current.add(d.id);
    d.y.stopAnimation();
    setDrops((all) => all.filter((x) => x.id !== d.id));
    setCaught((c) => c + 1);
    react(Math.random() < 0.5 ? 'happy' : 'wow', CATCH[Math.floor(Math.random() * CATCH.length)]);
  };

  const start = () => {
    grabbed.current.clear();
    setCaught(0);
    setMissed(0);
    setLeft(SECONDS);
    setCoins(0);
    setPhase('playing');
    react('wow', '¡Ya caen!');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm }]}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Salir" onPress={() => router.back()} hitSlop={12}>
          <CloseIcon size={28} color={colors.muted} />
        </Pressable>
        <Text style={styles.score} accessibilityLabel={`${caught} hormigas`}>{caught}</Text>
        <Text style={styles.time}>{phase === 'playing' ? `${left}s` : ''}</Text>
      </View>

      {/* falling ants */}
      {drops.map((d) => (
        <Animated.View
          key={d.id}
          style={[styles.drop, { left: d.x, transform: [{ translateY: d.y.interpolate({ inputRange: [0, 1], outputRange: [insets.top + 40, ground] }) }, { rotate: `${(d.id % 5) * 18 - 36}deg` }] }]}
        >
          <Pressable accessibilityRole="button" accessibilityLabel="Hormiga" onPress={() => grab(d)} hitSlop={14}>
            <Ant />
          </Pressable>
        </Animated.View>
      ))}

      {/* Okio at the bottom */}
      <View style={[styles.okioRow, { bottom: insets.bottom + space.lg + (phase === 'playing' ? 0 : 80) }]} pointerEvents="box-none">
        <OkioSays text={line} tail="bottom" style={styles.says} />
        <Okio face={face} mood={phase === 'done' && caught >= 6 ? 'party' : 'idle'} size={130} />
      </View>

      {phase !== 'playing' && (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + space.lg }]}>
          {phase === 'done' ? (
            <View style={styles.result}>
              <Text style={styles.resultText}>
                {caught} hormigas · {missed} escapadas
              </Text>
              {coins > 0 ? (
                <View style={styles.coins}>
                  <CoinIcon size={16} />
                  <Text style={styles.resultText}>+{coins}</Text>
                </View>
              ) : (
                <Text style={styles.small}>Monedas otra vez en 30 min (máx. {PLAY_MAX_COINS})</Text>
              )}
            </View>
          ) : null}
          <Button label={phase === 'done' ? 'Otra ronda' : 'Empezar'} onPress={start} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFE9D2' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg },
  score: { fontFamily: fonts.displayBold, fontSize: size.xxl, color: colors.ink },
  time: { width: 40, textAlign: 'right', fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  drop: { position: 'absolute', top: 0 },
  okioRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  says: { maxWidth: 260, marginBottom: space.xs },
  bottom: { position: 'absolute', left: space.lg, right: space.lg, bottom: 0, gap: space.md },
  result: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md, backgroundColor: colors.card, borderRadius: radius.pill, paddingVertical: space.sm },
  resultText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  coins: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  small: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
});
