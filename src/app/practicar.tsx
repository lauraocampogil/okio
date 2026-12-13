import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { PersonAvatar } from '@/components/PersonAvatar';
import { Button, Title } from '@/components/ui';
import { CloseIcon } from '@/components/icons';
import { Appear } from '@/components/motion';
import { LEVEL_NAMES, SKILL_NAMES, TOPICS, practiceOfTheDay, scenarios, type Scenario, type Topic } from '@/data/practice';
import { track } from '@/services/analytics';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/**
 * Practise with Okio: always open, nothing locked. Today's suggestion at the top,
 * then every situation grouped by kind, and a "surprise me" for when you don't want to choose.
 */
export default function Practicar() {
  const insets = useSafeAreaInsets();
  const { p } = useProgress();
  const [topic, setTopic] = useState<Topic | 'todas'>('todas');
  const today = useMemo(() => practiceOfTheDay(), []);
  const list = scenarios.filter((sc) => topic === 'todas' || sc.topic === topic);

  const go = (sc: Scenario, from: string) => {
    Haptics.selectionAsync().catch(() => {});
    track('practice_pick', { id: sc.id, from });
    router.push(`/practica/${sc.id}`);
  };
  const surprise = () => {
    const pool = scenarios.filter((sc) => sc.id !== today.id);
    go(pool[Math.floor(Math.random() * pool.length)] ?? today, 'random');
  };

  return (
    <View style={[s.screen, { paddingTop: insets.top + space.md }]}>
      <View style={s.head}>
        <Title>Practicar con Okio</Title>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={s.close}>
          <CloseIcon size={24} color={colors.ink} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: insets.bottom + space.xxl }}>
        <Text style={s.lead}>Siempre abierto. Elige con quién hablar y repite las veces que quieras: cada vez sale distinto.</Text>

        {/* today's practice */}
        <Appear>
          <View style={s.today}>
            <Text style={s.todayKicker}>La de hoy</Text>
            <View style={s.todayTop}>
              <PersonAvatar name={today.name} size={64} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.todayTitle}>{today.title}</Text>
                <Text style={s.todaySub}>Con {today.name} · {today.where}</Text>
              </View>
            </View>
            <View style={s.skills}>
              {today.skills.map((k) => (
                <View key={k} style={s.skill}>
                  <Text style={s.skillText}>{SKILL_NAMES[k]}</Text>
                </View>
              ))}
            </View>
            <Button label={`Hablar con ${today.name}`} onPress={() => go(today, 'today')} />
          </View>
        </Appear>

        {/* by situation */}
        <View style={{ gap: space.md }}>
          <Text style={s.section}>Todas las situaciones</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
            {[{ id: 'todas' as const, label: 'Todas' }, ...TOPICS].map((t) => {
              const on = topic === t.id;
              return (
                <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTopic(t.id)} style={[s.chip, on && s.chipOn]}>
                  <Text style={[s.chipText, on && s.chipTextOn]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {list.map((sc) => {
            const best = p.practiced?.[sc.id];
            return (
              <Pressable key={sc.id} accessibilityRole="button" accessibilityLabel={`${sc.title}, con ${sc.name}`} onPress={() => go(sc, 'list')} style={s.row}>
                <PersonAvatar name={sc.name} size={48} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.rowTitle}>{sc.title}</Text>
                  <Text style={s.rowSub}>
                    Con {sc.name} · {LEVEL_NAMES[sc.level ?? 1]}
                  </Text>
                </View>
                {best !== undefined ? (
                  <View style={s.score}>
                    <Text style={s.scoreText}>{best}</Text>
                  </View>
                ) : (
                  <Text style={s.new}>Nueva</Text>
                )}
              </Pressable>
            );
          })}
          {list.length === 0 ? <Text style={s.rowSub}>Pronto hay más situaciones de este tipo.</Text> : null}
        </View>

        <Pressable accessibilityRole="button" onPress={surprise} style={s.surprise}>
          <Text style={s.surpriseText}>Sorpréndeme</Text>
          <Text style={s.surpriseSub}>Okio elige una situación al azar</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  lead: { fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.4 },
  today: { backgroundColor: colors.card, borderRadius: radius.xl, padding: space.lg, gap: space.md },
  todayKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.orange.edge, textTransform: 'uppercase', letterSpacing: 0.8 },
  todayTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  todayTitle: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  todaySub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  skill: { backgroundColor: '#FFFFFF', borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 4 },
  skillText: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.inkSoft },
  section: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  chips: { gap: space.sm, paddingRight: space.lg },
  chip: { borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.sm, backgroundColor: colors.card, minHeight: 40, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink },
  chipText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  chipTextOn: { color: '#FFFFFF' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.md, minHeight: 72 },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  rowSub: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  score: { minWidth: 40, height: 32, borderRadius: 16, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm },
  scoreText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: '#FFFFFF' },
  new: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.orange.edge },
  surprise: { borderRadius: radius.xl, borderWidth: 2, borderColor: colors.creamDeep, borderStyle: 'dashed', padding: space.lg, alignItems: 'center', gap: 2 },
  surpriseText: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  surpriseSub: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
});
