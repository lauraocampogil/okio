import { useEffect, useRef } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SavannaScene, MAP_H, MAP_W, spots } from '@/components/SavannaScene';
import { LessonNode, NODE_SIZE } from '@/components/LessonNode';
import { Bubble, StatPill, Surface } from '@/components/ui';
import { ScaleBadge } from '@/components/ScaleBadge';
import { BatteryIcon, CoinIcon, FlameIcon } from '@/components/icons';
import { lessonState, progress, worlds } from '@/data/worlds';
import { candy, colors, fonts, radius, size, space } from '@/theme';

const okioWave = require('../../../assets/okio/wave.png');

/** Route: the savanna world with the lessons on a winding road, Candy Crush style. */
export default function RouteScreen() {
  const width = Math.min(useWindowDimensions().width, 440); // matches the phone-width column on web
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  const world = worlds.find((w) => w.id === progress.worldId) ?? worlds[0];
  const k = width / MAP_W;
  const mapHeight = MAP_H * k;
  const currentIndex = Math.min(progress.completed, world.lessons.length - 1);
  const current = spots[currentIndex];

  // Start scrolled to the current lesson.
  useEffect(() => {
    const y = Math.max(0, current.y * k - 420);
    const t = setTimeout(() => scroll.current?.scrollTo({ y, animated: false }), 0);
    return () => clearTimeout(t);
  }, [current.y, k]);

  const okioLeft = current.x < MAP_W / 2;
  const okioX = okioLeft ? current.x * k + 50 : current.x * k - 50 - 96;
  // Keep Okio's bubble inside the screen.
  const bubbleSide = okioX + 170 <= width - space.sm ? styles.bubbleRight : styles.bubbleLeft;

  return (
    <View style={styles.screen}>
      <ScrollView ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ height: mapHeight }}>
        <SavannaScene width={width} />
        {world.lessons.map((lesson, i) => {
          const p = spots[i];
          const state = lessonState(i, progress.completed);
          return (
            <View key={lesson.id} style={[styles.node, { left: p.x * k - NODE_SIZE.w / 2, top: p.y * k - NODE_SIZE.h / 2 }]}>
              <LessonNode
                state={state}
                number={i + 1}
                boss={lesson.boss}
                onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })}
              />
            </View>
          );
        })}
        {/* Okio waits next to the current lesson, with a sarcastic line */}
        <View
          pointerEvents="none"
          style={[
            styles.okio,
            { top: current.y * k - 70, left: okioX },
          ]}
        >
          <Bubble text={world.lessons[currentIndex].okio} style={bubbleSide} />
          <Image source={okioWave} style={styles.okioImg} resizeMode="contain" accessibilityLabel="Okio saluda" />
        </View>
      </ScrollView>

      {/* Header: stats and the world banner */}
      <View pointerEvents="box-none" style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.stats}>
          <StatPill label="Batería social" value={progress.energy} icon={<BatteryIcon color={candy.pink.top} />} />
          <StatPill label="Monedas" value={progress.coins} icon={<CoinIcon />} />
          <StatPill label="Días sin esconderte" value={progress.streak} icon={<FlameIcon color={candy.okio.top} />} />
        </View>
        <Surface colour={world.colour} rounded={radius.pill} faceStyle={styles.banner}>
          <View style={styles.bannerRow}>
            <ScaleBadge number={1} colour={world.colour} />
            <View style={styles.bannerText}>
              <Text style={styles.bannerKicker} numberOfLines={1}>{world.skill}</Text>
              <Text style={styles.bannerTitle} numberOfLines={1} adjustsFontSizeToFit>{world.name}</Text>
            </View>
          </View>
        </Surface>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  node: { position: 'absolute' },
  okio: { position: 'absolute', width: 96, height: 108, alignItems: 'center' },
  okioImg: { width: 100, height: 108 },
  bubbleRight: { position: 'absolute', top: 122, left: 0, width: 170 },
  bubbleLeft: { position: 'absolute', top: 122, right: 0, width: 170 },
  header: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: space.lg, gap: space.md },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  banner: { paddingVertical: space.sm, paddingLeft: space.sm, paddingRight: space.xl },
  bannerRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  bannerText: { flex: 1 },
  bannerKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.white, opacity: 0.9 },
  bannerTitle: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.white },
});
