import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Button, StatPill, Surface, Title } from '@/components/ui';
import { ChestReveal } from '@/components/ChestReveal';
import { Okio, OkioSays } from '@/components/Okio';
import { CoinIcon } from '@/components/icons';
import { worlds } from '@/data/worlds';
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

  const spin = () => {
    if (dareToday || spinning) return;
    setSpinning(true);
    let n = 0;
    const tick = () => {
      setShown(dares[Math.floor(Math.random() * dares.length)].id);
      n++;
      if (n < 14) setTimeout(tick, 60 + n * 18);
      else {
        const final = dares[Math.floor(Math.random() * dares.length)].id;
        setShown(final);
        setDare(final);
        setSpinning(false);
      }
    };
    tick();
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: insets.top + space.md, paddingBottom: 140 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Title>Misiones</Title>
          <StatPill label="Monedas" value={p.coins} icon={<CoinIcon />} />
        </View>
        <View style={styles.okioRow}>
          <Okio pose="wave" size={84} wearing={p.wearing} />
          <OkioSays text="Las misiones se hacen fuera del móvil. Ahí es donde se nota." tail="left" style={{ flex: 1 }} />
        </View>

        {/* daily chest */}
        <Surface colour="yellow" rounded={radius.xl} faceStyle={styles.row}>
          <Pressable accessibilityRole="button" accessibilityLabel={chestOpen ? 'Cofre del día abierto' : 'Abrir el cofre del día'} onPress={tapChest}>
            <Animated.View style={{ transform: [{ rotate: shake.interpolate({ inputRange: [-10, 10], outputRange: ['-10deg', '10deg'] }) }] }}>
              <Chest open={chestOpen} />
            </Animated.View>
          </Pressable>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.cardTitle, { color: candy.yellow.on }]}>Cofre del día</Text>
            <Text style={[styles.cardText, { color: candy.yellow.on }]}>
              {chestWin ? `¡+${chestWin} monedas! Vuelve mañana.` : chestOpen ? 'Ya lo has abierto hoy. Vuelve mañana.' : 'Tócalo para abrirlo.'}
            </Text>
          </View>
        </Surface>

        {/* dare wheel */}
        <Surface colour="pink" rounded={radius.xl} faceStyle={styles.block}>
          <Text style={styles.cardTitleW}>¿Te atreves?</Text>
          <Text style={styles.cardTextW}>
            {dareText ?? 'Un reto pequeño de la vida real al día. Gira y acepta lo que salga.'}
          </Text>
          {dareToday?.done ? (
            <Text style={styles.cardTextW}>Hecho. +{REWARD.dare} monedas.</Text>
          ) : dareToday ? (
            <Button label={`Lo he hecho (+${REWARD.dare})`} colour="cream" onPress={finishDare} />
          ) : (
            <Button label={spinning ? 'Girando…' : 'Girar la ruleta'} colour="cream" onPress={spin} />
          )}
        </Surface>

        {/* real missions from lessons */}
        <Text style={styles.section}>Tus misiones reales</Text>
        {open.length === 0 ? (
          <Surface colour="cream" rounded={radius.lg} faceStyle={styles.block}>
            <Text style={styles.cardText}>
              {p.lessonsDone.length === 0 ? 'Termina tu primera lección y aquí aparecerá tu primera misión real.' : 'No tienes misiones pendientes. Bien hecho.'}
            </Text>
            {p.lessonsDone.length === 0 && <Button label="Ir al camino" colour="purple" onPress={() => router.navigate('/')} />}
          </Surface>
        ) : (
          open.map((l) => (
            <Surface key={l.id} colour="cream" rounded={radius.lg} faceStyle={styles.block}>
              <Text style={styles.kicker}>{l.title}</Text>
              <Text style={styles.mission}>{l.mission}</Text>
              <Button label={`Lo he hecho (+${REWARD.mission} y batería llena)`} colour="purple" onPress={() => finishMission(l.id)} />
            </Surface>
          ))
        )}
        {doneCount > 0 && <Text style={styles.small}>{doneCount} misiones reales completadas.</Text>}

        {/* 30-day season */}
        <Text style={styles.section}>Temporada de 30 días</Text>
        <Surface colour="cream" rounded={radius.lg} faceStyle={styles.block}>
          <Text style={styles.cardText}>
            {seasonDays} de 30 días activos. Un día cuenta cuando haces una lección o una misión.
          </Text>
          <View style={styles.season}>
            <View style={[styles.seasonFill, { width: `${(seasonDays / 30) * 100}%` }]} />
          </View>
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
                  <Text style={styles.rewardCoins}>{claimed ? '✓' : reached ? `Cobrar +${r.coins}` : `+${r.coins}`}</Text>
                </Pressable>
              );
            })}
          </View>
        </Surface>

        {/* duels */}
        <Text style={styles.section}>Duelos con amigos</Text>
        <Surface colour="blue" rounded={radius.lg} faceStyle={styles.block}>
          <Text style={styles.cardTitleW}>Reta a un amigo</Text>
          <Text style={styles.cardTextW}>
            Los dos hacéis la misma misión esta semana. Quien la cumpla primero gana monedas. Se activan cuando tus amigos se unan a Okio.
          </Text>
          <Button
            label="Invitar a un amigo"
            colour="cream"
            onPress={() => Share.share({ message: 'Te reto en Okio: el Duolingo para hablar con humanos. ¿Te atreves?' }).catch(() => {})}
          />
        </Surface>
      </ScrollView>
      {reveal ? <ChestReveal coins={reveal} onClose={() => setReveal(null)} /> : null}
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
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  okioRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg, padding: space.lg },
  block: { padding: space.lg, gap: space.md },
  cardTitle: { fontFamily: fonts.displayBold, fontSize: size.lg },
  cardText: { fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.4 },
  cardTitleW: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.white },
  cardTextW: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.white, lineHeight: size.md * 1.4 },
  section: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, marginTop: space.md },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  mission: { fontFamily: fonts.display, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.4 },
  small: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted, textAlign: 'center' },
  season: { height: 14, borderRadius: 7, backgroundColor: colors.creamDeep, overflow: 'hidden' },
  seasonFill: { height: '100%', backgroundColor: candy.okio.top, borderRadius: 7 },
  rewards: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  reward: { paddingVertical: space.xs, paddingHorizontal: space.sm, borderRadius: radius.md, backgroundColor: colors.creamDeep, alignItems: 'center' },
  rewardOn: { backgroundColor: candy.lime.top },
  rewardClaimed: { opacity: 0.5 },
  rewardDay: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.ink },
  rewardCoins: { fontFamily: fonts.displayBold, fontSize: size.sm, color: colors.ink },
});
