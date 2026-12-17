import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { Button, StatPill, Title } from '@/components/ui';
import { ChestBody, ChestLid, ChestReveal } from '@/components/ChestReveal';
import { DareWheel } from '@/components/DareWheel';
import { Okio } from '@/components/Okio';
import { CoinIcon } from '@/components/icons';
import { worlds } from '@/data/worlds';
import { practiceOfTheDay } from '@/data/practice';
import { PersonAvatar } from '@/components/PersonAvatar';
import { DayRing } from '@/components/DayRing';
import { dares, seasonRewards } from '@/data/dares';
import { REWARD, today, useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/** Side quests: the daily chest, the dare wheel, real missions from lessons, the 30-day season and duels. */
export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const daily = practiceOfTheDay();
  const todayKey = today();
  const { p, openChest, setDare, finishDare, finishMission, claimSeason } = useProgress();
  const [chestWin, setChestWin] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [shown, setShown] = useState<string | null>(null);
  const shake = useRef(new Animated.Value(0)).current;

  const lessons = worlds.flatMap((w) => w.lessons);
  const open = lessons.filter((l) => p.lessonsDone.includes(l.id) && !p.missionsDone.includes(l.id));
  const doneCount = p.missionsDone.length;
  const chestOpen = p.chestDay === today();
  const dareToday = p.dare?.day === today() ? p.dare : null;
  const dareText = dares.find((d) => d.id === (dareToday?.id ?? shown))?.text;

  // active days in the current 30-day season (the season starts the day the account was created)
  const start = new Date(p.createdAt + 'T00:00:00');
  const seasonDays = p.activeDays.filter((d) => {
    const diff = (new Date(d + 'T00:00:00').getTime() - start.getTime()) / 86_400_000;
    return diff >= 0 && diff < 30;
  }).length;

  const [reveal, setReveal] = useState<number | null>(null);
  // the closed chest wiggles now and then, asking to be opened
  useEffect(() => {
    if (chestOpen) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(2600),
        ...[6, -6, 4, -4, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 70, useNativeDriver: true })),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [chestOpen, shake]);

  const tapChest = () => {
    if (chestOpen) return;
    const won = openChest();
    if (won) {
      setChestWin(won);
      setReveal(won);
    }
  };

  const [wheel, setWheel] = useState(false);
  const spin = () => {
    if (dareToday) return;
    setWheel(true);
  };

  // one main thing at a time (Hick's law): the most useful action today is the hero, the rest is quieter
  const hero = open[0];
  const moreMissions = open.slice(1);
  const [showMore, setShowMore] = useState(false);
  const [showSeason, setShowSeason] = useState(false);
  const claimable = seasonRewards.filter((r) => seasonDays >= r.day && !p.seasonClaimed.includes(r.day)).length;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: insets.top + space.md, paddingBottom: 150 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Title>Hoy</Title>
          <StatPill label="Monedas" value={p.coins} icon={<CoinIcon />} />
        </View>

        <DayRing talk={!!(p.day?.day === todayKey && p.day.talk)} lesson={!!(p.day?.day === todayKey && p.day.lesson)} mission={!!(p.day?.day === todayKey && p.day.mission)} streak={p.streak} />

        {/* 0. the daily conversation: the main thing in Okio */}
        <Pressable accessibilityRole="button" accessibilityLabel={`Tu conversación de hoy: ${daily.title}, con ${daily.name}`} onPress={() => router.push(`/practica/${daily.id}`)} style={styles.daily}>
          <Text style={styles.dailyKicker}>Tu conversación de hoy</Text>
          <View style={styles.dailyRow}>
            <PersonAvatar name={daily.name} size={64} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.dailyTitle}>{daily.title}</Text>
              <Text style={styles.dailySub}>Con {daily.name} · {daily.where}</Text>
            </View>
          </View>
          <View style={styles.dailyBtn}>
            <Text style={styles.dailyBtnText}>{p.practiced?.[daily.id] !== undefined ? `Repetir · tu mejor nota: ${p.practiced[daily.id]}` : `Hablar con ${daily.name}`}</Text>
          </View>
        </Pressable>

        {/* 1. the one thing to do today */}
        <View style={styles.hero}>
          <Text style={styles.heroKicker}>{hero ? 'Tu misión de hoy' : dareToday && !dareToday.done ? 'Tu reto de hoy' : 'Para empezar'}</Text>
          <Text style={styles.heroText}>
            {hero ? hero.mission : dareToday && !dareToday.done ? dareText : p.lessonsDone.length === 0 ? 'Haz tu primera lección. Tu primera misión real sale de ahí.' : 'Sin misiones pendientes. Haz la siguiente lección para conseguir otra.'}
          </Text>
          <View style={styles.heroFoot}>
            <Okio pose="wave" size={90} wearing={p.wearing} />
            <Text style={styles.heroOkio}>{hero ? 'Fuera del móvil. Ahí es donde se nota.' : 'Yo te espero aquí. Hecho bola.'}</Text>
          </View>
          {hero ? (
            <Button label={`Lo he hecho · +${REWARD.mission}`} colour="ink" onPress={() => finishMission(hero.id)} />
          ) : dareToday && !dareToday.done ? (
            <Button label={`Lo he hecho · +${REWARD.dare}`} colour="ink" onPress={finishDare} />
          ) : (
            <Button label="Ir al camino" colour="ink" onPress={() => router.navigate('/ruta')} />
          )}
          {hero ? <Text style={styles.heroNote}>También te llena la batería social.</Text> : null}
        </View>
        {moreMissions.length > 0 ? (
          <Pressable accessibilityRole="button" onPress={() => setShowMore(!showMore)} style={styles.link}>
            <Text style={styles.linkText}>{showMore ? 'Ocultar' : `${moreMissions.length} ${moreMissions.length === 1 ? 'misión pendiente más' : 'misiones pendientes más'}`}</Text>
          </Pressable>
        ) : null}
        {showMore
          ? moreMissions.map((l) => (
              <View key={l.id} style={styles.smallCard}>
                <Text style={styles.mission}>{l.mission}</Text>
                <Pressable accessibilityRole="button" onPress={() => finishMission(l.id)} style={styles.smallBtn}>
                  <Text style={styles.smallBtnText}>Hecho</Text>
                </Pressable>
              </View>
            ))
          : null}

        {/* practising conversations lives behind the + next to the tab bar (app/hablar.tsx) */}

        {/* 2. two small daily extras */}
        <Section title="Extras de hoy" sub="Uno al día. Sin trampas." />
        <View style={styles.tiles}>
          <Pressable accessibilityRole="button" accessibilityLabel={chestOpen ? 'Cofre del día abierto' : 'Abrir el cofre del día'} onPress={tapChest} style={styles.tile}>
            <Animated.View style={{ transform: [{ rotate: shake.interpolate({ inputRange: [-10, 10], outputRange: ['-10deg', '10deg'] }) }] }}>
              <View style={{ width: 96, height: 80 }}>
                <View style={StyleSheet.absoluteFill}>
                  <ChestBody w={96} open={chestOpen ? 1 : 0} />
                </View>
                {chestOpen ? null : (
                  <View style={StyleSheet.absoluteFill}>
                    <ChestLid w={96} />
                  </View>
                )}
              </View>
            </Animated.View>
            <Text style={styles.tileTitle}>Cofre del día</Text>
            <Text style={styles.tileText}>{chestWin ? `+${chestWin} monedas` : chestOpen ? 'Mañana más. Paciencia.' : 'Toca para abrir'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Reto del día" onPress={spin} style={styles.tile}>
            <MiniWheel />
            <Text style={styles.tileTitle}>Reto del día</Text>
            <Text style={styles.tileText} numberOfLines={2}>
              {spinning ? 'Girando…' : dareToday?.done ? `Hecho · +${REWARD.dare}` : dareToday ? (hero ? dareText : 'Arriba lo tienes') : 'Toca para girar'}
            </Text>
            {dareToday && !dareToday.done && hero ? (
              <Pressable accessibilityRole="button" onPress={finishDare} style={styles.smallBtn}>
                <Text style={styles.smallBtnText}>Hecho</Text>
              </Pressable>
            ) : null}
          </Pressable>
        </View>

        {/* 3. quieter, long-term things */}
        <Section title="A largo plazo" sub="Para los que vuelven. O sea, tú." />
        <Pressable accessibilityRole="button" onPress={() => setShowSeason(!showSeason)} style={styles.rowCard}>
          <View style={{ flex: 1, gap: space.xs }}>
            <View style={styles.rowHead}>
              <Text style={styles.rowTitle}>Temporada de 30 días</Text>
              <Text style={styles.rowValue}>{seasonDays}/30</Text>
            </View>
            <View style={styles.season}>
              <View style={[styles.seasonFill, { width: `${(seasonDays / 30) * 100}%` }]} />
            </View>
            {claimable > 0 ? <Text style={styles.claim}>Tienes {claimable === 1 ? 'un premio' : `${claimable} premios`} para cobrar</Text> : null}
          </View>
        </Pressable>
        {showSeason ? (
          <View style={styles.rewards}>
            {seasonRewards.map((r) => {
              const reached = seasonDays >= r.day;
              const claimed = p.seasonClaimed.includes(r.day);
              return (
                <Pressable
                  key={r.day}
                  accessibilityRole="button"
                  accessibilityLabel={`${r.label}: ${r.coins} monedas${claimed ? ', cobrado' : reached ? ', toca para cobrar' : ''}`}
                  onPress={() => reached && !claimed && claimSeason(r.day, r.coins)}
                  style={[styles.reward, reached && !claimed && styles.rewardOn, claimed && styles.rewardClaimed]}
                >
                  <Text style={styles.rewardDay}>{r.label}</Text>
                  <View style={styles.rewardCoinsRow}>
                    <CoinIcon size={14} />
                    <Text style={styles.rewardCoins}>{claimed ? 'Cobrado' : reached ? `Cobrar ${r.coins}` : r.coins}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => Share.share({ message: 'Te reto en Okio: el Duolingo para hablar con humanos. ¿Te atreves?' }).catch(() => {})}
          style={styles.rowCard}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.rowTitle}>Duelos con amigos</Text>
            <Text style={styles.rowSub}>Misma misión, quien la cumpla antes gana.</Text>
          </View>
          <Text style={styles.rowAction}>Invitar</Text>
        </Pressable>
        {doneCount > 0 && <Text style={styles.small}>{doneCount} misiones reales completadas.</Text>}
      </ScrollView>
      {reveal ? <ChestReveal coins={reveal} onClose={() => setReveal(null)} /> : null}
      {wheel ? <DareWheel onPick={(id) => setDare(id)} onClose={() => setWheel(false)} /> : null}
    </View>
  );
}

/** A section title: one level above the cards, so the page reads in blocks. */
function Section({ title, sub }: { title: string; sub: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSub}>{sub}</Text>
    </View>
  );
}

/** The dare wheel, small, for its tile. */
function MiniWheel() {
  const cols = [candy.orange.top, '#FFF4E3', candy.pink.top, '#FFF4E3', candy.lime.top, '#FFF4E3', candy.yellow.top, '#FFF4E3'];
  const r = 34;
  const seg = (i: number) => {
    const a0 = (i * Math.PI * 2) / cols.length;
    const a1 = ((i + 1) * Math.PI * 2) / cols.length;
    return `M40 40 L${40 + r * Math.sin(a0)} ${40 - r * Math.cos(a0)} A${r} ${r} 0 0 1 ${40 + r * Math.sin(a1)} ${40 - r * Math.cos(a1)} Z`;
  };
  return (
    <Svg width={80} height={80} viewBox="0 0 80 84">
      <Circle cx={40} cy={40} r={39} fill={candy.ink.top} />
      {cols.map((c, i) => (
        <Path key={i} d={seg(i)} fill={c} stroke="#6E4637" strokeWidth={1.5} />
      ))}
      <Circle cx={40} cy={40} r={9} fill={colors.white} stroke="#6E4637" strokeWidth={2} />
      <Path d="M40 14 L33 2 A8 8 0 1 1 47 2 Z" fill={candy.orange.top} stroke="#6E4637" strokeWidth={2} strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  daily: { backgroundColor: candy.orange.top, borderRadius: radius.xl, padding: space.lg, gap: space.md },
  dailyKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: 0.8, opacity: 0.9 },
  dailyRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  dailyTitle: { fontFamily: fonts.displayBold, fontSize: size.lg, color: '#FFFFFF' },
  dailySub: { fontFamily: fonts.body, fontSize: size.sm, color: '#FFFFFF', opacity: 0.9 },
  dailyBtn: { backgroundColor: colors.ink, borderRadius: radius.pill, height: 52, alignItems: 'center', justifyContent: 'center' },
  dailyBtnText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: '#FFFFFF' },
  screen: { flex: 1, backgroundColor: colors.cream },
  body: { paddingHorizontal: space.lg, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.xs },
  hero: { backgroundColor: colors.card, borderRadius: radius.xl, padding: space.xl, gap: space.md },
  section: { marginTop: space.lg, gap: 2 },
  sectionTitle: { fontFamily: fonts.displayBold, fontSize: size.lg + 2, color: colors.ink },
  sectionSub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  practiceTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: candy.orange.top, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.white },
  newTag: { color: candy.orange.edge, fontFamily: fonts.bodyBold },
  heroKicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.edge },
  heroText: { fontFamily: fonts.displayBold, fontSize: size.xl - 2, color: colors.ink, lineHeight: (size.xl - 2) * 1.3 },
  heroFoot: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  heroOkio: { flex: 1, fontFamily: fonts.body, fontSize: size.sm, color: colors.inkSoft },
  heroNote: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted, textAlign: 'center', marginTop: -space.xs },
  link: { alignSelf: 'center', padding: space.xs },
  linkText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.top },
  smallCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, flexDirection: 'row', alignItems: 'center', gap: space.md },
  smallBtn: { backgroundColor: colors.creamDeep, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6, alignSelf: 'flex-start' },
  smallBtnText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  tiles: { flexDirection: 'row', gap: space.md },
  practice: {},
  practiceHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  practiceCard: { width: 190, minHeight: 140, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.sm, justifyContent: 'space-between' },
  practiceName: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.orange.edge },
  practiceTitle: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, lineHeight: size.lg * 1.2 },
  tile: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.xs, alignItems: 'center' },
  tileTitle: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink, marginTop: space.sm },
  tileText: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  dareIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: candy.pink.top, alignItems: 'center', justifyContent: 'center' },
  dareMark: { fontFamily: fonts.displayBold, fontSize: 30, color: colors.white },
  rowCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, flexDirection: 'row', alignItems: 'center', gap: space.md },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between' },
  rowTitle: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  rowValue: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted },
  rowSub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  rowAction: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.top },
  claim: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.top },
  mission: { flex: 1, fontFamily: fonts.body, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.4 },
  small: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted, textAlign: 'center' },
  season: { height: 10, borderRadius: 5, backgroundColor: colors.creamDeep, overflow: 'hidden' },
  seasonFill: { height: '100%', backgroundColor: candy.pink.top, borderRadius: 5 },
  rewards: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  reward: { paddingVertical: space.sm, paddingHorizontal: space.md, borderRadius: radius.md, backgroundColor: colors.card, gap: 2 },
  rewardOn: { backgroundColor: candy.lime.top },
  rewardClaimed: { opacity: 0.5 },
  rewardDay: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  rewardCoinsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rewardCoins: { fontFamily: fonts.displayBold, fontSize: size.sm, color: colors.ink },
});
