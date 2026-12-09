import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
        <OkioSays text={page === 0 ? 'Aquí empieza todo.' : 'Puedes mirarlo. Llegarás.'} tail="bottom" style={styles.says} />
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

const islands: Record<string, number> = {
  sabana: require('../../assets/worlds/sabana.png'),
  selva: require('../../assets/worlds/selva.png'),
  bambu: require('../../assets/worlds/bambu.png'),
  volcan: require('../../assets/worlds/volcan.png'),
  montana: require('../../assets/worlds/montana.png'),
  ciudad: require('../../assets/worlds/ciudad.png'),
};

/** Each world as a floating 3D island (rendered with three.js), gently bobbing in its own sky. */
function WorldArt({ world, width, height }: { world: World; width: number; height: number }) {
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob]);
  return (
    <View style={{ width, height, backgroundColor: world.look.sky, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF', opacity: 0.25, top: height * 0.55 }]} />
      <Animated.Image
        source={islands[world.id]}
        resizeMode="contain"
        style={{ width: width * 0.92, height: height * 0.86, transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [6, -6] }) }] }}
      />
    </View>
  );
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
