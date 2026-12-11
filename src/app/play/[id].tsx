import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LessonPlayer } from '@/components/LessonPlayer';
import { track } from '@/services/analytics';
import { Body, Button, Surface, Title } from '@/components/ui';
import { Okio, OkioSays } from '@/components/Okio';
import { Appear, Confetti, useCountUp } from '@/components/motion';
import { scenarioAfter } from '@/data/practice';
import { CoinIcon, FlameIcon } from '@/components/icons';
import { lessonSteps, type Step } from '@/data/lessons';
import { findLesson, lessonsBefore, playable } from '@/data/worlds';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/** Questions for "skip ahead": a mix of scenario questions from the lessons being skipped. */
function jumpTest(id: string): Step[] {
  const pool = lessonsBefore(id)
    .filter((l) => playable(l.id))
    .flatMap((l) => (lessonSteps[l.id] ?? []).filter((s) => s.kind === 'choice' || s.kind === 'tf' || s.kind === 'fill'));
  const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);
  return [{ kind: 'okio', text: 'Un examen rápido. Puedes fallar una, no más.' }, ...picked];
}

/** Plays a lesson (or the skip-ahead test) and shows what you earned. */
export default function Play() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useEffect(() => track('lesson_start', { lesson: String(id) }), [id]);
  const insets = useSafeAreaInsets();
  const { p, finishLesson, skipTo } = useProgress();
  const isJump = id.startsWith('jump:');
  const lessonId = isJump ? id.slice(5) : id;
  const found = findLesson(lessonId);
  const steps = useMemo(() => (isJump ? jumpTest(lessonId) : lessonSteps[lessonId] ?? []), [isJump, lessonId]);
  const [result, setResult] = useState<null | { coins: number; streakUp: boolean; mistakes: number; passed: boolean }>(null);
  const coinsShown = useCountUp(result?.coins ?? 0);

  if (!found || steps.length === 0) {
    return (
      <View style={[styles.screen, styles.centre, { paddingTop: insets.top }]}>
        <Title>Esta lección todavía está en el horno.</Title>
        <Button label="Volver" colour="orange" onPress={() => router.back()} />
      </View>
    );
  }

  const finish = (mistakes: number) => {
    if (isJump) {
      const passed = mistakes <= 1;
      if (passed) skipTo(lessonsBefore(lessonId).map((l) => l.id));
      setResult({ coins: 0, streakUp: false, mistakes, passed });
      return;
    }
    const r = finishLesson(lessonId, mistakes);
    setResult({ ...r, mistakes, passed: true });
  };

  if (result) {
    const { lesson } = found;
    return (
      <View style={[styles.screen, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.xl }]}>
        <View style={styles.centre}>
          {isJump ? (
            <>
              <OkioSays
                text={result.passed ? 'Lo sabías. Te salto esas lecciones.' : `Has fallado ${result.mistakes}. Mejor vamos paso a paso.`}
                tail="bottom"
                style={styles.says}
              />
              <Okio pose={result.passed ? 'wave' : 'ball'} size={170} mood={result.passed ? 'party' : 'shy'} wearing={p.wearing} />
              <Title style={styles.tc}>{result.passed ? 'Lecciones anteriores completadas' : 'Casi'}</Title>
            </>
          ) : (
            <>
              <OkioSays
                text={result.mistakes === 0 ? '¡Cero fallos! Estoy muy orgulloso de ti, de verdad.' : 'Lección terminada. Los fallos también cuentan, porque así es como se aprende.'}
                tail="bottom"
                style={styles.says}
              />
              <Okio pose="wave" size={170} mood="party" wearing={p.wearing} />
              <Appear delay={250}>
                <Title style={styles.tc}>¡Lección terminada!</Title>
              </Appear>
              <Appear delay={450} style={styles.rewards}>
                <Surface colour="cream" rounded={radius.lg} faceStyle={styles.reward}>
                  <CoinIcon size={26} />
                  <Text style={styles.rewardValue}>+{coinsShown}</Text>
                  <Text style={styles.rewardLabel}>monedas</Text>
                </Surface>
                <Surface colour="cream" rounded={radius.lg} faceStyle={styles.reward}>
                  <FlameIcon size={26} color={candy.okio.top} />
                  <Text style={styles.rewardValue}>{p.streak}</Text>
                  <Text style={styles.rewardLabel}>{result.streakUp ? 'días, ¡sube!' : 'días sin esconderte'}</Text>
                </Surface>
              </Appear>
              <Appear delay={650} style={styles.full}>
              <Surface colour="yellow" rounded={radius.lg} faceStyle={styles.mission}>
                <Text style={styles.missionKicker}>Tu misión real, ya desbloqueada</Text>
                <Body tone="display" style={{ color: candy.yellow.on }}>
                  {lesson.mission}
                </Body>
              </Surface>
              </Appear>
            </>
          )}
        </View>
        {!isJump && <Confetti trigger={result ? 'done' : null} count={40} />}
        {!isJump && scenarioAfter(String(id)) ? (
          <Button label="Practicarlo en una conversación" onPress={() => router.replace(`/practica/${scenarioAfter(String(id))!.id}`)} style={[styles.full, { marginBottom: space.sm }]} />
        ) : null}
        {!isJump && <Button label="Ver mis misiones" colour="cream" onPress={() => router.replace('/misiones')} style={styles.full} />}
        <Button label="Seguir con el camino" colour="orange" onPress={() => router.back()} style={[styles.full, { marginTop: space.sm }]} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <LessonPlayer steps={steps} usesBattery={!isJump} onFinish={finish} onExit={() => {
          track('lesson_quit', { lesson: String(id) });
          router.back();
        }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream, paddingHorizontal: 0 },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg, paddingHorizontal: space.xl },
  tc: { textAlign: 'center' },
  says: { maxWidth: 300 },
  rewards: { flexDirection: 'row', gap: space.md },
  reward: { paddingVertical: space.md, paddingHorizontal: space.xl, alignItems: 'center', gap: 2 },
  rewardValue: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  rewardLabel: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  mission: { padding: space.lg, gap: space.xs },
  missionKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.yellow.on, opacity: 0.8 },
  full: { alignSelf: 'stretch', marginHorizontal: space.xl },
});
