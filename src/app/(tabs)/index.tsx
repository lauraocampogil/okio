import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LessonNode, NODE_SIZE } from '@/components/LessonNode';
import { Okio, OkioSays } from '@/components/Okio';
import { Note, StatPill, Surface } from '@/components/ui';
import { ScaleBadge } from '@/components/ScaleBadge';
import { BatteryIcon, CoinIcon, FlameIcon } from '@/components/icons';
import { lessonState, worlds } from '@/data/worlds';
import { useProgress } from '@/state/store';
import { takePendingJump } from '@/state/jump';
import { WorldMap } from '@/world/WorldMap';
import { MAP_H, MAP_W, TOP, allSpots, spots, worldAt, worldTop } from '@/world/layout';
import { candy, colors, fonts, offset, radius, size, space } from '@/theme';

/** Route: every world stacked on one winding path over a 3D landscape. The title follows the world on screen. */
export default function RouteScreen() {
  const { width: winW, height } = useWindowDimensions();
  const width = Math.min(winW, 440); // matches the phone-width column on web
  const insets = useSafeAreaInsets();
  const { p, nextBarIn } = useProgress();
  const scroll = useRef<ScrollViewInstance>(null);
  const [worldOnScreen, setWorldOnScreen] = useState(0);
  const k = width / MAP_W;

  const all = useMemo(() => worlds.flatMap((w) => w.lessons), []);
  const currentIndex = Math.max(0, all.findIndex((l) => !p.lessonsDone.includes(l.id)));
  const allDone = p.lessonsDone.length >= all.length;
  const here = allSpots[allDone ? all.length - 1 : currentIndex];
  const currentLesson = all[allDone ? all.length - 1 : currentIndex];

  const lastY = useRef(0);
  const onScrollY = useCallback(
    (y: number) => {
      lastY.current = y;
      setWorldOnScreen(worldAt(y / k + 260));
    },
    [k],
  );

  const scrollToMapY = useCallback(
    (mapY: number, animated: boolean) => {
      const y = Math.max(0, Math.min(MAP_H * k - height, mapY * k - height * 0.45));
      scroll.current?.scrollTo({ y, animated });
      if (!animated) onScrollY(y);
    },
    [height, k, onScrollY],
  );

  // open on the current lesson
  useEffect(() => {
    const t = setTimeout(() => scrollToMapY(here.y, false), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // coming back to the map: jump to a world picked from the title
  useFocusEffect(
    useCallback(() => {
      const t = setTimeout(() => {
        const pending = takePendingJump();
        if (pending != null) scrollToMapY(worldTop(pending) + 120, false);
      }, 60);
      return () => clearTimeout(t);
    }, [scrollToMapY]),
  );

  const world = worlds[worldOnScreen];
  // Okio stands on the side of the current stone with more room; his bubble floats above him, kept on screen
  const roomRight = here.x < MAP_W / 2;
  const okioX = roomRight ? here.x * k + 50 : here.x * k - 50 - 104;
  const bubbleW = 190;
  const bubbleLeft = Math.max(space.sm - okioX, Math.min(width - space.sm - bubbleW - okioX, 52 - bubbleW / 2));

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scroll}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => onScrollY(e.nativeEvent.contentOffset.y)}
        contentContainerStyle={{ height: MAP_H * k }}
      >
        <WorldMap width={width} />

        {worlds.map((w, wi) =>
          w.lessons.map((lesson, i) => {
            const pt = spots[wi][i];
            return (
              <View key={lesson.id} style={[styles.node, { left: pt.x * k - NODE_SIZE.w / 2, top: pt.y * k - NODE_SIZE.groundY }]}>
                <LessonNode
                  state={lessonState(lesson.id, p.lessonsDone)}
                  number={i + 1}
                  boss={lesson.boss}
                  onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
                />
              </View>
            );
          }),
        )}

        {/* each world's name painted on the ground where it begins */}
        {worlds.map((w, wi) =>
          wi === 0 ? null : (
            <View key={w.id} style={[styles.sign, { top: (worldTop(wi) - 10) * k }]}>
              <View style={styles.signCard}>
                <View style={styles.signShadow} />
                <View style={styles.signFace}>
                  <ScaleBadge number={wi + 1} colour="orange" />
                  <View style={{ flexShrink: 1 }}>
                    <Text style={styles.signKicker}>Mundo {wi + 1}</Text>
                    <Text style={styles.signTitle}>{w.name}</Text>
                  </View>
                </View>
              </View>
            </View>
          ),
        )}

        {/* one of Okio's handwritten notes, on the other side of the current lesson */}
        {!allDone && (
          <View pointerEvents="none" style={[styles.note, { top: here.y * k + 44, left: Math.max(space.sm, Math.min(width - 130 - space.sm, here.x * k - 65)) }]}>
            <Note text={'empieza aquí.\nno mañana. aquí.'} tilt={-4} arrow="up" />
          </View>
        )}

        {/* Okio waits next to the current lesson and talks to you */}
        <View pointerEvents="box-none" style={[styles.okio, { top: here.y * k - 96, left: okioX }]}>
          <Okio pose="wave" size={104} wearing={p.wearing} />
          <OkioSays
            text={allDone ? 'Lo has hecho todo. Ahora sal ahí fuera. Yo me quedo.' : currentLesson.okio}
            tail={bubbleLeft + bubbleW / 2 < 40 ? 'bottom-right' : bubbleLeft + bubbleW / 2 > 64 ? 'bottom-left' : 'bottom'}
            style={[styles.says, { left: bubbleLeft, width: bubbleW }]}
          />
        </View>
      </ScrollView>

      {/* Header: counters and the world title (tap it to change world) */}
      <View pointerEvents="box-none" style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.stats}>
          <StatPill label="Batería social" value={nextBarIn ? `${p.battery}` : p.battery} icon={<BatteryIcon color={candy.pink.top} />} />
          <StatPill label="Monedas" value={p.coins} icon={<CoinIcon />} />
          <StatPill label="Días sin esconderte" value={p.streak} icon={<FlameIcon color={p.lastActiveDay ? candy.okio.top : colors.muted} />} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Mundo ${worldOnScreen + 1}: ${world.name}. Cambiar de mundo`} onPress={() => router.push({ pathname: '/worlds', params: { from: String(worldOnScreen) } })}>
          <Surface colour="ink" rounded={radius.pill} faceStyle={styles.banner}>
            <View style={styles.bannerRow}>
              <ScaleBadge number={worldOnScreen + 1} colour="orange" />
              <View style={styles.bannerText}>
                <Text style={[styles.bannerKicker, { color: candy.ink.on }]} numberOfLines={1}>
                  {world.skill}
                </Text>
                <Text style={[styles.bannerTitle, { color: candy.ink.on }]} numberOfLines={1} adjustsFontSizeToFit>
                  {world.name}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: candy.ink.on }]}>⌄</Text>
            </View>
          </Surface>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  node: { position: 'absolute' },
  note: { position: 'absolute', width: 130 },
  okio: { position: 'absolute', width: 104, height: 112 },
  says: { position: 'absolute', bottom: 112 },
  sign: { position: 'absolute', left: space.xl, right: space.xl, alignItems: 'center' },
  signCard: { paddingRight: offset.x, paddingBottom: offset.y },
  signShadow: { position: 'absolute', left: offset.x, top: offset.y, right: 0, bottom: 0, borderRadius: radius.lg, backgroundColor: offset.colour },
  signFace: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.card, borderRadius: radius.lg, paddingVertical: space.sm, paddingLeft: space.sm, paddingRight: space.lg },
  signKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  signTitle: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  header: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: space.lg, gap: space.md },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  banner: { paddingVertical: space.sm, paddingLeft: space.sm, paddingRight: space.lg },
  bannerRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  bannerText: { flex: 1 },
  bannerKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, opacity: 0.85 },
  bannerTitle: { fontFamily: fonts.displayBold, fontSize: size.lg },
  chevron: { fontFamily: fonts.displayBold, fontSize: size.xl, marginTop: -8 },
});
