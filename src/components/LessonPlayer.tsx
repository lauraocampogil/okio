import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Body, Button, Surface, Title } from './ui';
import { Okio, OkioSays } from './Okio';
import { BatteryIcon } from './icons';
import type { Step } from '@/data/lessons';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/**
 * Plays a list of steps one by one: Okio talks, ideas, scenario questions and "say it out loud".
 * A wrong answer costs a bar of social battery when `usesBattery` is on; at zero the lesson pauses.
 */
export function LessonPlayer({
  steps,
  usesBattery = true,
  onFinish,
  onExit,
}: {
  steps: Step[];
  usesBattery?: boolean;
  onFinish: (mistakes: number) => void;
  onExit: () => void;
}) {
  const { p, loseBattery, refillBattery, nextBarIn } = useProgress();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const step = steps[i];
  const empty = usesBattery && p.battery === 0 && picked === null;

  const next = () => {
    setPicked(null);
    if (i + 1 >= steps.length) onFinish(mistakes);
    else setI(i + 1);
  };

  const choose = (n: number) => {
    if (step.kind !== 'choice' || picked !== null) return;
    setPicked(n);
    if (n === step.correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setMistakes((m) => m + 1);
      if (usesBattery) loseBattery();
    }
  };

  return (
    <View style={styles.wrap}>
      {/* top: close, progress, battery */}
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Salir de la lección" onPress={onExit} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
        <View style={styles.track} accessibilityLabel={`Paso ${i + 1} de ${steps.length}`}>
          <View style={[styles.fill, { width: `${((i + (picked !== null ? 1 : 0)) / steps.length) * 100}%` }]} />
        </View>
        {usesBattery && (
          <View style={styles.battery} accessibilityLabel={`Batería social: ${p.battery}`}>
            <BatteryIcon color={candy.pink.top} />
            <Text style={styles.batteryText}>{p.battery}</Text>
          </View>
        )}
      </View>

      {empty ? (
        <View style={styles.center}>
          <Okio pose="ball" size={150} mood="shy" />
          <Title style={styles.tc}>Batería social a cero</Title>
          <Body style={styles.tc}>
            Yo también me apago. {nextBarIn ? `Te vuelve una barra en ${nextBarIn} min.` : ''} Hacer una misión real la recarga entera.
          </Body>
          <Button label={`Recargar ahora (50 monedas)`} colour="pink" onPress={() => refillBattery()} style={styles.full} />
          <Button label="Vale, me voy a la siesta" colour="cream" onPress={onExit} style={styles.full} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {step.kind === 'okio' && (
            <View style={styles.center}>
              <OkioSays text={step.text} tail="bottom" style={styles.bigSays} />
              <Okio pose="wave" size={170} wearing={p.wearing} />
            </View>
          )}

          {step.kind === 'idea' && (
            <View style={{ gap: space.lg }}>
              <Text style={styles.kicker}>La idea</Text>
              <Title>{step.title}</Title>
              <Body style={styles.ideaText}>{step.text}</Body>
              {step.source ? <Text style={styles.source}>Fuente: {step.source}</Text> : null}
            </View>
          )}

          {step.kind === 'choice' && (
            <View style={{ gap: space.md }}>
              <Text style={styles.kicker}>¿Qué harías?</Text>
              <Title style={styles.prompt}>{step.prompt}</Title>
              {step.options.map((o, n) => {
                const isRight = picked !== null && n === step.correct;
                const isWrong = picked === n && n !== step.correct;
                return (
                  <Pressable
                    key={n}
                    accessibilityRole="button"
                    onPress={() => choose(n)}
                    style={[styles.option, isRight && styles.optionRight, isWrong && styles.optionWrong, picked !== null && !isRight && !isWrong && styles.optionDim]}
                  >
                    <Text style={styles.optionText}>{o}</Text>
                  </Pressable>
                );
              })}
              {picked !== null && (
                <View style={styles.feedback}>
                  <Okio pose={picked === step.correct ? 'wave' : 'ball'} size={74} mood={picked === step.correct ? 'idle' : 'shy'} />
                  <OkioSays text={picked === step.correct ? step.right : step.wrong} tail="left" style={{ flex: 1 }} />
                </View>
              )}
            </View>
          )}

          {step.kind === 'say' && (
            <View style={{ gap: space.lg }}>
              <Text style={styles.kicker}>Dilo en voz alta</Text>
              <Body tone="display">{step.prompt}</Body>
              <Surface colour="yellow" rounded={radius.lg} faceStyle={styles.line}>
                <Text style={styles.lineText}>«{step.line}»</Text>
              </Surface>
              <View style={styles.feedback}>
                <Okio pose="mic" size={74} />
                <OkioSays text={step.tip} tail="left" style={{ flex: 1 }} />
              </View>
            </View>
          )}
        </ScrollView>
      )}

      {!empty && (
        <View style={styles.bottom}>
          {step.kind === 'choice' ? (
            picked !== null ? <Button label="Seguir" colour={picked === step.correct ? 'purple' : 'pink'} onPress={next} /> : null
          ) : step.kind === 'say' ? (
            <>
              <Button label="Ya lo he dicho en voz alta" colour="purple" onPress={next} />
              <Pressable accessibilityRole="button" onPress={next} style={styles.skip}>
                <Text style={styles.skipText}>Ahora no puedo hablar</Text>
              </Pressable>
            </>
          ) : (
            <Button label={step.kind === 'okio' ? 'Vale, Okio' : 'Entendido'} colour="purple" onPress={next} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  close: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.muted },
  track: { flex: 1, height: 14, borderRadius: 7, backgroundColor: colors.creamDeep, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 7, backgroundColor: candy.purple.top },
  battery: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  batteryText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  body: { padding: space.xl, paddingBottom: space.xl * 2, flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.xl },
  tc: { textAlign: 'center' },
  bigSays: { maxWidth: 300 },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.purple.edge, letterSpacing: 0.3 },
  ideaText: { fontSize: size.lg, lineHeight: size.lg * 1.45 },
  source: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  prompt: { fontSize: size.xl - 2 },
  option: { padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.white, borderWidth: 2, borderColor: colors.creamDeep },
  optionRight: { borderColor: candy.lime.edge, backgroundColor: '#F1FCD9' },
  optionWrong: { borderColor: candy.pink.edge, backgroundColor: '#FFE6F0' },
  optionDim: { opacity: 0.5 },
  optionText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  feedback: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm },
  line: { padding: space.xl },
  lineText: { fontFamily: fonts.displayBold, fontSize: size.xl - 2, color: candy.yellow.on, lineHeight: (size.xl - 2) * 1.3 },
  bottom: { padding: space.lg, gap: space.sm },
  full: { alignSelf: 'stretch' },
  skip: { alignItems: 'center', padding: space.sm },
  skipText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted },
});
