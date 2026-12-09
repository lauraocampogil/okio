import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Surface, Title } from '@/components/ui';
import { Okio, OkioSays } from '@/components/Okio';
import { findLesson, lessonState, lessonsBefore, playable } from '@/data/worlds';
import { useProgress } from '@/state/store';
import { colors, fonts, radius, size, space } from '@/theme';

/** Lesson sheet: Okio introduces it, shows the real mission, and offers to start (or to skip ahead with a test). */
export default function LessonSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { p } = useProgress();
  const found = findLesson(id);
  if (!found) {
    return (
      <View style={styles.screen}>
        <Title>Esta lección se ha escondido. Como yo.</Title>
      </View>
    );
  }
  const { lesson, index, world } = found;
  const state = lessonState(lesson.id, p.lessonsDone);
  const ready = playable(lesson.id);
  const skipCount = lessonsBefore(lesson.id).filter((l) => !p.lessonsDone.includes(l.id)).length;
  const canJump = state === 'locked' && ready;

  let okioLine = lesson.okio;
  if (!ready) okioLine = 'Esta lección todavía está en el horno. Yo vigilo que no se queme.';
  else if (canJump) okioLine = `¿Ya sabes todo esto? Demuéstramelo y te salto ${skipCount === 1 ? 'una lección' : `${skipCount} lecciones`}.`;
  else if (p.battery === 0 && state !== 'done') okioLine = 'Tienes la batería social a cero. Hasta yo necesito una siesta.';

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + space.xl }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={styles.close}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>

      <OkioSays text={okioLine} tail="bottom" style={styles.says} />
      <Okio pose={state === 'locked' ? 'ball' : 'mic'} size={140} mood={state === 'locked' ? 'shy' : 'idle'} wearing={p.wearing} />

      <Text style={styles.kicker}>
        {lesson.boss ? 'Jefe final' : `Lección ${index + 1}`} · {world.name}
      </Text>
      <Title style={styles.center}>{lesson.title}</Title>

      <Surface colour="cream" rounded={radius.lg} faceStyle={styles.mission} style={styles.full}>
        <Text style={styles.missionKicker}>Misión en la vida real (sí, fuera del móvil)</Text>
        <Text style={styles.missionText}>{lesson.mission}</Text>
      </Surface>

      <View style={styles.spacer} />
      {!ready ? (
        <Button label="Vale, esperaré. Qué remedio." colour="locked" onPress={() => router.back()} style={styles.full} />
      ) : canJump ? (
        <>
          <Button label="Saltar hasta aquí" colour="purple" onPress={() => router.replace({ pathname: '/play/[id]', params: { id: `jump:${lesson.id}` } })} style={styles.full} />
          <Text style={styles.note}>Un examen corto con preguntas de las lecciones anteriores. Si aciertas casi todo, las completas todas.</Text>
        </>
      ) : p.battery === 0 && state !== 'done' ? (
        <Button label="Recargar la batería" colour="pink" onPress={() => router.replace('/okio')} style={styles.full} />
      ) : (
        <Button
          label={state === 'done' ? 'Otra vez, por si acaso' : 'Vale, vamos. Qué remedio.'}
          colour="purple"
          onPress={() => router.replace({ pathname: '/play/[id]', params: { id: lesson.id } })}
          style={styles.full}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream, alignItems: 'center', paddingHorizontal: space.xl, paddingTop: space.xl, gap: space.md },
  close: { alignSelf: 'flex-start', padding: space.sm },
  closeText: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.muted },
  says: { maxWidth: 300 },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted, textAlign: 'center' },
  center: { textAlign: 'center' },
  mission: { padding: space.lg, gap: space.xs },
  missionKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  missionText: { fontFamily: fonts.display, fontSize: size.md, color: colors.ink },
  full: { alignSelf: 'stretch' },
  spacer: { flex: 1 },
  note: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted, textAlign: 'center' },
});
