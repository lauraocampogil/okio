import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Button } from '@/components/ui';
import { OkioSays } from '@/components/Okio';
import { worlds, type World } from '@/data/worlds';
import { useProgress } from '@/state/store';
import { jumpToWorld } from '@/state/jump';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/** World picker, Clash Royale style: swipe sideways and each world slides in with its own scene. */
export default function WorldsSheet() {
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const width = Math.min(winW, 440);
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { p } = useProgress();
  const start = Number(from ?? 0) || 0;
  const [page, setPage] = useState(start);
  const x = useRef(new Animated.Value(start * width)).current;
  const cardW = width - space.xl * 2;
  const pager = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void } | null>(null);
  // open on the world you were looking at
  useEffect(() => {
    const t = setTimeout(() => pager.current?.scrollTo({ x: start * width, animated: false }), 0);
    return () => clearTimeout(t);
  }, [start, width]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg, backgroundColor: worlds[page].look.sky }]}>
      <View style={styles.top}>
        <Text style={styles.title}>Mundos</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>

      <Animated.ScrollView
        ref={pager as never}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: start * width, y: 0 }}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
          useNativeDriver: true,
          listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => {
            const n = Math.round(e.nativeEvent.contentOffset.x / width);
            if (n !== page && n >= 0 && n < worlds.length) setPage(n);
          },
        })}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingBottom: space.xl }}
      >
        {worlds.map((w, i) => {
          const done = w.lessons.filter((l) => p.lessonsDone.includes(l.id)).length;
          // cards shrink and fade as they slide away, like arenas in a carousel
          const range = [(i - 1) * width, i * width, (i + 1) * width];
          const scale = x.interpolate({ inputRange: range, outputRange: [0.86, 1, 0.86], extrapolate: 'clamp' });
          const lift = x.interpolate({ inputRange: range, outputRange: [30, 0, 30], extrapolate: 'clamp' });
          return (
            <View key={w.id} style={{ width, alignItems: 'center' }}>
              <Animated.View style={[styles.card, { width: cardW, transform: [{ scale }, { translateY: lift }] }]}>
                <WorldArt world={w} width={cardW} height={cardW * 0.95} />
                <View style={styles.info}>
                  <Text style={styles.kicker}>Mundo {i + 1}</Text>
                  <Text style={styles.name}>{w.name}</Text>
                  <Text style={styles.skill}>{w.skill}</Text>
                  <View style={styles.bar}>
                    <View style={[styles.fill, { width: `${(done / w.lessons.length) * 100}%`, backgroundColor: candy[w.colour].top }]} />
                  </View>
                  <Text style={styles.count}>
                    {done}/{w.lessons.length} lecciones{i > 0 ? ' · contenido en camino' : ''}
                  </Text>
                </View>
              </Animated.View>
            </View>
          );
        })}
      </Animated.ScrollView>

      <View style={styles.dots}>
        {worlds.map((w, i) => (
          <View key={w.id} style={[styles.dot, i === page && styles.dotOn]} />
        ))}
      </View>

      <View style={styles.bottom}>
        <OkioSays text={page === 0 ? 'Aquí empezó todo. Y aquí sigo sudando.' : 'Puedes mirar. Entrar, ya es otra cosa.'} tail="bottom" style={styles.says} />
        <Button
          label={page === 0 ? 'Ir a este mundo' : `Ir al mundo ${page + 1}`}
          colour={worlds[page].colour}
          onPress={() => {
            jumpToWorld(page);
            router.back();
          }}
        />
      </View>
    </View>
  );
}

/** Each world's own little scene: sky, hills in its colours, what grows there and its boss landmark. */
function WorldArt({ world, width, height }: { world: World; width: number; height: number }) {
  const L = world.look;
  const id = `w-${world.id}`;
  return (
    <Svg width={width} height={height} viewBox="0 0 300 285">
      <Defs>
        <LinearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={L.sky} />
          <Stop offset="1" stopColor="#FFFFFF" />
        </LinearGradient>
      </Defs>
      <Rect width={300} height={285} fill={`url(#${id}-sky)`} />
      <Circle cx={240} cy={60} r={26} fill="#FFE68A" opacity={0.9} />
      {/* back hills */}
      <Path d="M0 170 Q60 120 120 150 T240 140 T300 150 L300 285 L0 285 Z" fill={L.terrace[1]} />
      {/* island with thickness */}
      <Ellipse cx={150} cy={232} rx={140} ry={44} fill={L.groundSide} />
      <Ellipse cx={150} cy={218} rx={140} ry={44} fill={L.ground} />
      <Path d="M70 236 Q120 200 150 214 T230 196" stroke={L.path} strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* props */}
      {[
        [48, 214, 1],
        [252, 222, 0.9],
        [94, 194, 0.8],
      ].map(([px, py, s], n) => (
        <G key={n} transform={`translate(${px} ${py}) scale(${s})`}>
          <Prop kind={L.prop} colours={L.propColours} />
        </G>
      ))}
      {/* boss landmark */}
      <G transform="translate(176 200)">
        <Boss kind={L.boss} look={L} />
      </G>
    </Svg>
  );
}

function Prop({ kind, colours }: { kind: World['look']['prop']; colours: string[] }) {
  const [a, b] = colours;
  switch (kind) {
    case 'acacia':
      return (
        <>
          <Rect x={-2} y={-26} width={4} height={26} fill={b} />
          <Ellipse cx={0} cy={-30} rx={22} ry={7} fill={a} />
        </>
      );
    case 'palm':
      return (
        <>
          <Path d="M0 0 Q4 -18 2 -34" stroke={b} strokeWidth={4} fill="none" />
          <Path d="M2 -34 Q-16 -38 -22 -26 M2 -34 Q20 -40 24 -26 M2 -34 Q0 -48 -10 -50 M2 -34 Q14 -48 18 -46" stroke={a} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      );
    case 'bamboo':
      return (
        <>
          {[-6, 0, 6].map((dx, n) => (
            <Rect key={n} x={dx - 2} y={-40 - n * 6} width={4} height={40 + n * 6} rx={2} fill={n % 2 ? a : b} />
          ))}
        </>
      );
    case 'rock':
      return <Path d="M-14 0 L-10 -12 L2 -16 L12 -8 L14 0 Z" fill={a} />;
    case 'pine':
      return (
        <>
          <Path d="M-14 -6 L0 -36 L14 -6 Z" fill={a} />
          <Path d="M-5 -28 L0 -36 L5 -28 Z" fill="#FFFFFF" />
        </>
      );
    case 'building':
      return (
        <>
          <Rect x={-10} y={-40} width={20} height={40} rx={3} fill={a} />
          <Rect x={-6} y={-34} width={4} height={4} fill="#FFFFFF" />
          <Rect x={2} y={-34} width={4} height={4} fill="#FFFFFF" />
          <Rect x={-6} y={-24} width={4} height={4} fill="#FFFFFF" />
          <Rect x={2} y={-24} width={4} height={4} fill="#FFFFFF" />
        </>
      );
  }
}

function Boss({ kind, look }: { kind: World['look']['boss']; look: World['look'] }) {
  switch (kind) {
    case 'mound':
      return <Path d="M-26 0 C-22 -30 -10 -60 0 -74 C10 -60 22 -30 26 0 Z" fill="#E58A4E" />;
    case 'tree':
      return (
        <>
          <Rect x={-6} y={-50} width={12} height={50} fill="#7A4A2A" />
          <Circle cx={0} cy={-66} r={30} fill="#2E9E5B" />
        </>
      );
    case 'gate':
      return (
        <>
          <Rect x={-26} y={-56} width={6} height={56} fill="#E2574C" />
          <Rect x={20} y={-56} width={6} height={56} fill="#E2574C" />
          <Rect x={-34} y={-62} width={68} height={7} rx={2} fill="#3A2B44" />
          <Rect x={-28} y={-48} width={56} height={5} fill="#E2574C" />
        </>
      );
    case 'crater':
      return (
        <>
          <Path d="M-40 0 L-16 -50 L16 -50 L40 0 Z" fill="#7A4E6E" />
          <Ellipse cx={0} cy={-50} rx={16} ry={5} fill="#FF7A3D" />
          <Path d="M-4 -56 Q0 -70 6 -80" stroke="#FFB38F" strokeWidth={4} fill="none" strokeLinecap="round" />
        </>
      );
    case 'peak':
      return (
        <>
          <Path d="M-40 0 L0 -84 L40 0 Z" fill={look.groundSide} />
          <Path d="M-14 -54 L0 -84 L14 -54 L6 -58 L0 -50 L-6 -58 Z" fill="#FFFFFF" />
        </>
      );
    case 'tower':
      return (
        <>
          <Rect x={-14} y={-90} width={28} height={90} rx={3} fill="#7C5CFF" />
          <Rect x={-9} y={-106} width={18} height={16} fill="#FF8FC4" />
          <Rect x={-1} y={-122} width={2} height={16} fill="#FFFFFF" />
        </>
      );
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: space.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.lg },
  title: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  close: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink, opacity: 0.6 },
  card: { backgroundColor: colors.white, borderRadius: radius.xl, overflow: 'hidden', boxShadow: '0px 18px 40px rgba(30,21,48,0.22)' },
  info: { padding: space.lg, gap: 4 },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  name: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  skill: { fontFamily: fonts.body, fontSize: size.sm, color: colors.inkSoft },
  bar: { height: 10, borderRadius: 5, backgroundColor: colors.creamDeep, overflow: 'hidden', marginTop: space.sm },
  fill: { height: '100%', borderRadius: 5 },
  count: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(30,21,48,0.25)' },
  dotOn: { width: 22, backgroundColor: colors.ink },
  bottom: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: space.lg, gap: space.md },
  says: { alignSelf: 'center', maxWidth: 300 },
});
