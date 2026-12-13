import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Button, StatPill, Title } from '@/components/ui';
import { ChestReveal } from '@/components/ChestReveal';
import { DareWheel } from '@/components/DareWheel';
import { Okio } from '@/components/Okio';
import { CoinIcon } from '@/components/icons';
import { worlds } from '@/data/worlds';
import { scenarios } from '@/data/practice';
import { OkioIcon } from '@/components/Okio';
import { dares, seasonRewards } from '@/data/dares';
import { REWARD, today, useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/** Side quests: the daily chest, the dare wheel, real missions from lessons, the 30-day season and duels. */
export default function MissionsScreen() {
  const insets = useSafeAreaInsets();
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
          <Title>Misiones</Title>
          <StatPill label="Monedas" value={p.coins} icon={<CoinIcon />} />
        </View>

        {/* 1. the one thing to do today */}
        <View style={styles.hero}>
          <Text style={styles.heroKicker}>{hero ? 'Tu misión de hoy' : dareToday && !dareToday.done ? 'Tu reto de hoy' : 'Para empezar'}</Text>
          <Text style={styles.heroText}>
            {hero ? hero.mission : dareToday && !dareToday.done ? dareText : p.lessonsDone.length === 0 ? 'Haz tu primera lección. Tu primera misión real sale de ahí.' : 'Sin misiones pendientes. Haz la siguiente lección para conseguir otra.'}
          </Text>
          <View style={styles.heroFoot}>
            <Okio pose="wave" size={110} wearing={p.wearing} />
            <Text style={styles.heroOkio}>{hero ? 'Fuera del móvil. Ahí es donde se nota.' : 'Yo te espero aquí. Hecho bola.'}</Text>
          </View>
          {hero ? (
            <Button label={`Lo he hecho · +${REWARD.mission}`} colour="orange" onPress={() => finishMission(hero.id)} />
          ) : dareToday && !dareToday.done ? (
            <Button label={`Lo he hecho · +${REWARD.dare}`} colour="orange" onPress={finishDare} />
          ) : (
            <Button label="Ir al camino" colour="orange" onPress={() => router.navigate('/')} />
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

        {/* practise talking: role-plays unlocked by the lessons */}
        <View style={styles.practice}>
          <View style={styles.practiceHead}>
            <OkioIcon size={40} face="happy" />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Practica hablando</Text>
              <Text style={styles.tileText}>Conversaciones de verdad, con Okio a tu lado dándote pistas.</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {scenarios.map((sc) => {
              const open = p.lessonsDone.includes(sc.after);
              const best = p.practiced?.[sc.id];
              return (
                <Pressable
                  key={sc.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${sc.title}${open ? '' : ', bloqueada'}`}
                  onPress={() => (open ? router.push(`/practica/${sc.id}`) : null)}
                  style={[styles.practiceCard, !open && { opacity: 0.45 }]}
                >
                  <Text style={styles.practiceName}>{sc.name}</Text>
                  <Text style={styles.practiceTitle}>{sc.title}</Text>
                  <Text style={styles.tileText}>{open ? (best !== undefined ? `Tu mejor nota: ${best}` : 'Nueva') : 'Termina su lección para desbloquearla'}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* 2. two small daily extras */}
        <View style={styles.tiles}>
          <Pressable accessibilityRole="button" accessibilityLabel={chestOpen ? 'Cofre del día abierto' : 'Abrir el cofre del día'} onPress={tapChest} style={styles.tile}>
            <Animated.View style={{ transform: [{ rotate: shake.interpolate({ inputRange: [-10, 10], outputRange: ['-10deg', '10deg'] }) }] }}>
              <Chest open={chestOpen} />
            </Animated.View>
            <Text style={styles.tileTitle}>Cofre del día</Text>
            <Text style={styles.tileText}>{chestWin ? `+${chestWin} monedas` : chestOpen ? 'Mañana más. Paciencia.' : 'Toca para abrir'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Reto del día" onPress={spin} style={styles.tile}>
            <View style={styles.dareIcon}>
              <Text style={styles.dareMark}>?</Text>
            </View>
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

function Chest({ open }: { open: boolean }) {
  return (
    <Svg width={74} height={64} viewBox="0 0 74 64">
      <Rect x={6} y={26} width={62} height={34} rx={8} fill="#C9802F" />
      <Rect x={6} y={26} width={62} height={8} fill="#A9631E" />
      {open ? (
        <Path d="M6 26 L14 6 L60 6 L68 26 Z" fill="#E29A45" />
      ) : (
        <Path d="M6 28 Q6 10 22 10 L52 10 Q68 10 68 28 Z" fill="#E29A45" />
      )}
      <Rect x={31} y={30} width={12} height={14} rx={3} fill="#FFD23F" />
      {open && <Path d="M20 22 L28 14 M37 20 L37 8 M54 22 L46 14" stroke="#FFD23F" strokeWidth={4} strokeLinecap="round" />}
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  body: { paddingHorizontal: space.lg, gap: space.md },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.xs },
  hero: { backgroundColor: colors.card, borderRadius: radius.xl, padding: space.xl, gap: space.md },
  heroKicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.top },
  heroText: { fontFamily: fonts.displayBold, fontSize: size.xl - 2, color: colors.ink, lineHeight: (size.xl - 2) * 1.3 },
  heroFoot: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  heroOkio: { flex: 1, fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  heroNote: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted, textAlign: 'center', marginTop: -space.xs },
  link: { alignSelf: 'center', padding: space.xs },
  linkText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.top },
  smallCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, flexDirection: 'row', alignItems: 'center', gap: space.md },
  smallBtn: { backgroundColor: colors.creamDeep, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6, alignSelf: 'flex-start' },
  smallBtnText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  tiles: { flexDirection: 'row', gap: space.md },
  practice: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  practiceHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  practiceCard: { width: 168, backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.md, gap: 4 },
  practiceName: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.orange.edge },
  practiceTitle: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  tile: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.xs, alignItems: 'flex-start' },
  tileTitle: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink, marginTop: space.xs },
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
