import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Surface, Title } from '@/components/ui';
import { Okio, OkioSays } from '@/components/Okio';
import { findLesson, lessonState, lessonsBefore, playable } from '@/data/worlds';
import { CloseIcon } from '@/components/icons';
import { useProgress } from '@/state/store';
import { colors, fonts, radius, size, space } from '@/theme';

/** Lesson sheet: Okio introduces it and shows the real mission. Lessons unlock in order; there is no skipping. */
export default function LessonSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { p } = useProgress();
  const found = findLesson(id);
  if (!found) {
    return (
      <View style={styles.screen}>
        <Title>No encuentro esta lección.</Title>
      </View>
    );
  }
  const { lesson, index, world } = found;
  const state = lessonState(lesson.id, p.lessonsDone);
  const ready = playable(lesson.id);
  const left = lessonsBefore(lesson.id).filter((l) => !p.lessonsDone.includes(l.id)).length;
  const locked = state === 'locked';

  let okioLine = lesson.okio;
  if (!ready) okioLine = 'Esta lección todavía no está lista.';
  else if (p.battery === 0 && state !== 'done') okioLine = 'Tienes la batería social a cero. Descansa un poco.';

  // locked: only the lock message, nothing about the lesson itself
  if (locked)
    return (
      <View style={[styles.screen, { paddingBottom: insets.bottom + space.xl }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={styles.close}>
          <CloseIcon size={26} color={colors.tabOff} />
        </Pressable>
        <View style={styles.spacer} />
        <Okio pose="ball" size={150} mood="shy" />
        <Title style={styles.center}>Bloqueada</Title>
        <Text style={styles.lockText}>
          Desbloquea {left === 1 ? 'la lección anterior' : `las ${left} lecciones anteriores`} para abrir esta.
        </Text>
        <View style={styles.spacer} />
        <Button label="Vale" colour="purple" onPress={() => router.back()} style={styles.full} />
      </View>
    );

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + space.xl }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={styles.close}>
        <CloseIcon size={26} color={colors.tabOff} />
      </Pressable>

      <OkioSays text={okioLine} tail="bottom" style={styles.says} />
      <Okio pose="mic" size={140} wearing={p.wearing} />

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
        <Button label="Vale" colour="locked" onPress={() => router.back()} style={styles.full} />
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
  lockText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.muted, textAlign: 'center', maxWidth: 280 },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted, textAlign: 'center' },
  center: { textAlign: 'center' },
  mission: { padding: space.lg, gap: space.xs },
  missionKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  missionText: { fontFamily: fonts.display, fontSize: size.md, color: colors.ink },
  full: { alignSelf: 'stretch' },
  spacer: { flex: 1 },
  note: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted, textAlign: 'center' },
});
