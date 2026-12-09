import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Body, Button, Surface, Title } from '@/components/ui';
import { findLesson, lessonState, progress } from '@/data/worlds';
import { backdrop, colors, fonts, radius, size, space } from '@/theme';

const okioMic = require('../../../assets/okio/mic.png');
const okioBall = require('../../../assets/okio/ball.png');

/** Lesson sheet: what you'll learn and the real mission it unlocks. The lesson itself comes next. */
export default function LessonSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const found = findLesson(id);
  if (!found) {
    return (
      <View style={styles.screen}>
        <Title>Esta lección se ha escondido.</Title>
      </View>
    );
  }
  const { lesson, index, world } = found;
  const state = lessonState(index, progress.completed);
  const locked = state === 'locked';

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + space.xl }]}>
      {/* the sheet opens over the map, so it brings its own pastel backdrop */}
      <LinearGradient colors={backdrop} style={StyleSheet.absoluteFill} />
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={styles.close}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>

      <View style={styles.stage}>
        {/* a soft halo of light behind Okio */}
        <View style={styles.halo} />
        <Image source={locked ? okioBall : okioMic} style={styles.img} resizeMode="contain" />
      </View>
      <Text style={styles.kicker}>
        {lesson.boss ? 'Jefe final' : `Lección ${index + 1}`} · {world.name}
      </Text>
      <Title style={styles.center}>{lesson.title}</Title>
      <Body style={styles.center}>{lesson.okio}</Body>

      <Surface rounded={radius.lg} faceStyle={styles.mission} style={styles.full}>
        <Text style={styles.missionKicker}>Misión en la vida real (sí, fuera del móvil)</Text>
        <Text style={styles.missionText}>{lesson.mission}</Text>
      </Surface>

      <View style={styles.spacer} />
      {locked ? (
        <Button label="Todavía no. Paciencia." quiet onPress={() => router.back()} style={styles.full} />
      ) : (
        <Button label={state === 'done' ? 'Otra vez, por si acaso' : 'Vale, vamos. Qué remedio.'} onPress={() => router.back()} style={styles.full} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'transparent', alignItems: 'center', paddingHorizontal: space.xl, paddingTop: space.xl, gap: space.md },
  close: { alignSelf: 'flex-start', padding: space.sm },
  closeText: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.muted },
  stage: { width: 200, height: 180, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255, 255, 255, 0.55)', boxShadow: '0px 0px 70px 30px rgba(255, 255, 255, 0.45)' },
  img: { width: 150, height: 170 },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted, textAlign: 'center' },
  center: { textAlign: 'center' },
  mission: { padding: space.lg, gap: space.xs },
  missionKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  missionText: { fontFamily: fonts.display, fontSize: size.md, color: colors.text },
  full: { alignSelf: 'stretch' },
  spacer: { flex: 1 },
});
