import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Note, Surface, Title } from '@/components/ui';
import { Okio, OkioSays } from '@/components/Okio';
import { CheckIcon, CoinIcon, FlameIcon, HideoutIcon, MissionIcon } from '@/components/icons';
import { styles as cards } from '@/data/onboarding';
import { worlds } from '@/data/worlds';
import { today, useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/** Profile: who you are in Okio, your style card, real stats, this week's streak and your friends. */
export default function Profile() {
  const insets = useSafeAreaInsets();
  const { p } = useProgress();
  const card = p.profile ? cards[p.profile.style as keyof typeof cards] : null;
  const focus = worlds.find((w) => w.id === p.profile?.focus);

  // this week, Monday to Sunday
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const week = DAYS.map((d, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    const key = today(day);
    return { d, active: p.activeDays.includes(key), isToday: key === today() };
  });

  const stats = [
    { label: 'Días sin esconderte', value: p.streak, icon: <FlameIcon size={22} color={candy.pink.top} /> },
    { label: 'Mejor racha', value: p.bestStreak, icon: <FlameIcon size={22} color={candy.orange.top} /> },
    { label: 'Lecciones', value: p.lessonsDone.length, icon: <CheckIcon size={22} color={candy.lime.edge} /> },
    { label: 'Misiones reales', value: p.missionsDone.length, icon: <MissionIcon size={22} color={candy.yellow.edge} /> },
    { label: 'Monedas ganadas', value: p.coinsEarned, icon: <CoinIcon size={22} /> },
    { label: 'Escondites', value: p.freezes, icon: <HideoutIcon size={24} /> },
  ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: insets.top + space.md, paddingBottom: 140 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Okio pose="head" size={84} wearing={p.wearing} />
          <View style={{ flex: 1 }}>
            <Title>{p.profile?.name ?? 'Tú'}</Title>
            <Text style={styles.sub}>
              {focus ? `Mejorando: ${focus.skill.toLowerCase()}` : 'Sin objetivo todavía'}
              {p.profile ? ` · ${p.profile.minutes} min al día` : ''}
            </Text>
          </View>
        </View>

        {/* style card */}
        {card ? (
          <Surface colour="ink" rounded={radius.xl} faceStyle={styles.card}>
            <Text style={[styles.cardKicker, { color: 'rgba(255,255,255,0.6)' }]}>Tu estilo social</Text>
            <Text style={[styles.cardName, { color: candy.orange.top }]}>{card.name}</Text>
            <Text style={[styles.cardLine, { color: colors.white }]}>{card.line}</Text>
            <Text style={[styles.cardLine, { color: colors.white }]}>Tu reto: {card.challenge.toLowerCase()}</Text>
            <Note text="lo dijo el test, no yo" tilt={-4} style={styles.cardNote} textColour={colors.white} />
          </Surface>
        ) : null}

        {/* this week */}
        <Surface colour="cream" rounded={radius.lg} faceStyle={styles.block}>
          <View style={styles.rowBetween}>
            <Text style={styles.h}>Esta semana</Text>
            <View style={styles.streak}>
              <FlameIcon color={candy.okio.top} />
              <Text style={styles.h}>{p.streak}</Text>
            </View>
          </View>
          <View style={styles.week}>
            {week.map((w, i) => (
              <View key={i} style={styles.dayCol}>
                <View style={[styles.dot, w.active && styles.dotOn, w.isToday && styles.dotToday]}>
                  {w.active ? <FlameIcon size={14} color={colors.white} /> : null}
                </View>
                <Text style={styles.dayLabel}>{w.d}</Text>
              </View>
            ))}
          </View>
        </Surface>

        {/* stats */}
        <View style={styles.grid}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat}>
              <View style={styles.statTop}>
                {s.icon}
                <Text style={styles.statValue}>{s.value}</Text>
              </View>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* friends */}
        <Text style={styles.section}>Amigos</Text>
        <Surface colour="cream" rounded={radius.lg} faceStyle={styles.block}>
          <View style={styles.okioRow}>
            <Okio pose="ball" size={64} mood="shy" />
            <OkioSays text="Aún no tienes amigos aquí. Se hace mejor en compañía." tail="left" style={{ flex: 1 }} />
          </View>
          <Text style={styles.text}>Invita a tus amigos para hacer misiones juntos, retaros en duelos y ver vuestras rachas.</Text>
          <Button
            label="Invitar amigos"
            colour="orange"
            onPress={() => Share.share({ message: 'Estoy aprendiendo a hablar con humanos con Okio. Únete y hacemos misiones juntos.' }).catch(() => {})}
          />
        </Surface>

        {/* settings */}
        <Pressable accessibilityRole="button" onPress={() => router.push('/ajustes')} style={styles.setting}>
          <Text style={styles.settingText}>Ajustes</Text>
          <Text style={styles.settingText}>›</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  cardNote: { alignSelf: 'flex-end', marginTop: space.xs },
  screen: { flex: 1, backgroundColor: colors.cream },
  body: { paddingHorizontal: space.lg, gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  sub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  card: { padding: space.xl, gap: space.sm },
  cardKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, opacity: 0.8 },
  cardName: { fontFamily: fonts.displayBold, fontSize: size.xl },
  cardLine: { fontFamily: fonts.bodyBold, fontSize: size.sm, lineHeight: size.sm * 1.4 },
  block: { padding: space.lg, gap: space.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  h: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  text: { fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.4 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 4 },
  dot: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.creamDeep, alignItems: 'center', justifyContent: 'center' },
  dotOn: { backgroundColor: candy.okio.top },
  dotToday: { borderWidth: 3, borderColor: candy.orange.top },
  dayLabel: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  stat: { width: '30%', flexGrow: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.md, gap: 4 },
  statTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statValue: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  statLabel: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  section: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, marginTop: space.md },
  okioRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  setting: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, flexDirection: 'row', justifyContent: 'space-between' },
  settingText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
});
