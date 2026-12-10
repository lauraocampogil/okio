import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Body, Button, Surface, Title } from './ui';
import { Okio, OkioSays } from './Okio';
import { BatteryIcon, CloseIcon } from './icons';
import { MicButton } from './MicButton';
import { isQuestion as asks, type Step } from '@/data/lessons';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/** Short, natural reactions from Okio after an answer (not a joke every time). */
const RIGHT = ['Eso es.', 'Bien.', 'Exacto.', 'Correcto.', 'Mira tú.', 'Así se hace.'];
const WRONG = ['Casi.', 'No del todo.', 'Mmm, no.', 'Pues no.', 'Esta engaña.'];
const pick = (list: string[], seed: number) => list[seed % list.length];

/**
 * Plays a lesson Duolingo-style: one question per screen, tap an answer, and a strip slides up from the
 * bottom with the one-line takeaway. A wrong answer costs a bar of social battery when `usesBattery` is on.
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
  const isQuestion = asks(step);
  const correct = step.kind === 'tf' ? (step.answer ? 0 : 1) : step.kind === 'choice' || step.kind === 'fill' || step.kind === 'scene' ? step.correct : -1;
  const right = picked !== null && picked === correct;

  const next = () => {
    setPicked(null);
    if (i + 1 >= steps.length) onFinish(mistakes);
    else setI(i + 1);
  };

  const answer = (n: number) => {
    if (!isQuestion || picked !== null) return;
    setPicked(n);
    if (n === correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setMistakes((m) => m + 1);
      if (usesBattery) loseBattery();
    }
  };

  const option = (label: string, n: number, wide = true) => {
    const isRight = picked !== null && n === correct;
    const isWrong = picked === n && n !== correct;
    return (
      <Pressable
        key={n}
        accessibilityRole="button"
        onPress={() => answer(n)}
        style={[wide ? styles.option : styles.chip, isRight && styles.optionRight, isWrong && styles.optionWrong, picked !== null && !isRight && !isWrong && styles.optionDim]}
      >
        <Text style={wide ? styles.optionText : styles.chipText}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.wrap}>
      {/* top: close, progress, battery */}
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Salir de la lección" onPress={onExit} hitSlop={12}>
          <CloseIcon size={26} color={colors.tabOff} />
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
            {nextBarIn ? `Vuelve una barra en ${nextBarIn} min. ` : ''}Una misión real la recarga entera.
          </Body>
          <Button label="Recargar ahora (50 monedas)" colour="pink" onPress={() => refillBattery()} style={styles.full} />
          <Button label="Vale, lo dejo por hoy" colour="cream" onPress={onExit} style={styles.full} />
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
              <Title>{step.title}</Title>
              <Body style={styles.ideaText}>{step.text}</Body>
            </View>
          )}

          {step.kind === 'learn' && (
            <View style={{ gap: space.lg }}>
              <Text style={styles.kicker}>La técnica de hoy</Text>
              <Title style={styles.prompt}>{step.name}</Title>
              <View style={styles.card}>
                {step.steps.map((t, n) => (
                  <View key={n} style={styles.stepRow}>
                    <Text style={styles.stepNum}>{n + 1}</Text>
                    <Text style={styles.stepText}>{t}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.kicker}>Así suena</Text>
              <View style={{ gap: space.sm }}>
                {step.example.map((m, n) =>
                  m.them !== undefined ? (
                    <View key={n} style={[styles.msg, styles.msgThem]}>
                      <Text style={styles.msgText}>{m.them}</Text>
                    </View>
                  ) : (
                    <View key={n} style={[styles.msg, styles.msgYou]}>
                      <Text style={[styles.msgText, { color: colors.white }]}>{m.you}</Text>
                    </View>
                  ),
                )}
              </View>
              {step.source ? <Text style={styles.source}>Basado en: {step.source}</Text> : null}
            </View>
          )}

          {step.kind === 'scene' && (
            <View style={{ gap: space.md }}>
              <Text style={styles.kicker}>{step.where}</Text>
              <View style={[styles.msg, styles.msgThem, { marginBottom: space.md }]}>
                <Text style={styles.msgText}>{step.them}</Text>
              </View>
              <Text style={styles.reply}>Tú respondes…</Text>
              {step.options.map((o, n) => option(o, n))}
            </View>
          )}

          {step.kind === 'recap' && (
            <View style={{ gap: space.lg }}>
              <Text style={styles.kicker}>Te llevas</Text>
              <Title style={styles.prompt}>{step.technique}</Title>
              <View style={styles.card}>
                {step.points.map((t, n) => (
                  <View key={n} style={styles.stepRow}>
                    <View style={styles.tick}>
                      <Text style={styles.tickText}>✓</Text>
                    </View>
                    <Text style={styles.stepText}>{t}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.feedbackRow}>
                <Okio pose="wave" size={80} wearing={p.wearing} />
                <OkioSays text="Ahora toca usarlo fuera. Ahí es donde se aprende de verdad." tail="left" style={{ flex: 1 }} />
              </View>
            </View>
          )}

          {step.kind === 'tf' && (
            <View style={{ gap: space.xl }}>
              <Text style={styles.kicker}>¿Verdad o mito?</Text>
              <Title style={styles.prompt}>{step.statement}</Title>
              <View style={styles.tfRow}>
                {option('Verdad', 0, false)}
                {option('Mito', 1, false)}
              </View>
            </View>
          )}

          {step.kind === 'choice' && (
            <View style={{ gap: space.md }}>
              <Text style={styles.kicker}>¿Qué harías?</Text>
              <Title style={styles.prompt}>{step.prompt}</Title>
              {step.options.map((o, n) => option(o, n))}
            </View>
          )}

          {step.kind === 'fill' && (
            <View style={{ gap: space.xl }}>
              <Text style={styles.kicker}>Completa la frase</Text>
              <Text style={styles.sentence}>
                {step.before} <Text style={[styles.blank, picked !== null && { color: right ? candy.lime.edge : candy.pink.edge }]}>{picked !== null ? step.options[picked] : '______'}</Text> {step.after}
              </Text>
              <View style={styles.chips}>{step.options.map((o, n) => option(o, n, false))}</View>
            </View>
          )}

          {step.kind === 'say' && (
            <View style={{ gap: space.lg }}>
              <Text style={styles.kicker}>Dilo en voz alta</Text>
              <Body tone="display">{step.prompt}</Body>
              <Surface colour="yellow" rounded={radius.lg} faceStyle={styles.line}>
                <Text style={styles.lineText}>«{step.line}»</Text>
              </Surface>
              <View style={styles.feedbackRow}>
                <Okio pose="mic" size={70} />
                <OkioSays text={step.tip} tail="left" style={{ flex: 1 }} />
              </View>
              <MicButton key={i} onHeard={next} />
            </View>
          )}
        </ScrollView>
      )}

      {/* bottom: the answer strip after a question, or the button to continue */}
      {!empty &&
        (isQuestion ? (
          picked !== null ? (
            <View style={[styles.sheet, { backgroundColor: right ? '#E9F9D2' : '#FFE3EE' }]}>
              <View style={styles.feedbackRow}>
                <Okio pose={right ? 'wave' : 'ball'} size={58} mood={right ? 'idle' : 'shy'} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.verdict, { color: right ? candy.lime.edge : candy.pink.edge }]}>
                    {right
                      ? step.kind === 'choice' && step.right ? step.right : pick(RIGHT, i)
                      : step.kind === 'choice' && step.wrong ? step.wrong : pick(WRONG, i)}
                  </Text>
                  <Text style={styles.why}>{step.why}</Text>
                  {step.kind === 'tf' && step.source ? <Text style={styles.source}>{step.source}</Text> : null}
                </View>
              </View>
              <Button label="Seguir" colour={right ? 'purple' : 'pink'} onPress={next} />
            </View>
          ) : null
        ) : (
          <View style={styles.bottom}>
            {step.kind === 'say' ? (
              <>
                <Pressable accessibilityRole="button" onPress={next} style={styles.skip}>
                  <Text style={styles.skipText}>Ahora no puedo hablar</Text>
                </Pressable>
              </>
            ) : (
              <Button label={step.kind === 'okio' ? 'Vamos' : step.kind === 'learn' ? 'A practicar' : step.kind === 'recap' ? 'Terminar' : 'Entendido'} colour="purple" onPress={next} />
            )}
          </View>
        ))}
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
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.purple.edge },
  ideaText: { fontSize: size.lg, lineHeight: size.lg * 1.45 },
  prompt: { fontSize: size.xl - 2, lineHeight: (size.xl - 2) * 1.25 },
  tfRow: { flexDirection: 'row', gap: space.md },
  option: { padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.white, borderWidth: 2, borderColor: colors.creamDeep },
  chip: { flexGrow: 1, paddingVertical: space.lg, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: colors.white, borderWidth: 2, borderColor: colors.creamDeep, alignItems: 'center' },
  optionRight: { borderColor: candy.lime.edge, backgroundColor: '#F1FCD9' },
  optionWrong: { borderColor: candy.pink.edge, backgroundColor: '#FFE6F0' },
  optionDim: { opacity: 0.5 },
  optionText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  chipText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, textAlign: 'center' },
  sentence: { fontFamily: fonts.displayBold, fontSize: size.xl - 2, color: colors.ink, lineHeight: (size.xl - 2) * 1.4 },
  blank: { color: candy.purple.top },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  stepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: candy.purple.top, color: colors.white, textAlign: 'center', lineHeight: 28, fontFamily: fonts.displayBold, fontSize: size.sm, overflow: 'hidden' },
  stepText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.4, paddingTop: 3 },
  tick: { width: 28, height: 28, borderRadius: 14, backgroundColor: candy.lime.top, alignItems: 'center', justifyContent: 'center' },
  tickText: { fontFamily: fonts.displayBold, fontSize: size.sm, color: candy.lime.on },
  msg: { maxWidth: '86%', paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.lg },
  msgThem: { alignSelf: 'flex-start', backgroundColor: colors.white, borderBottomLeftRadius: 6 },
  msgYou: { alignSelf: 'flex-end', backgroundColor: candy.purple.top, borderBottomRightRadius: 6 },
  msgText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.35 },
  reply: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted },
  feedbackRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  line: { padding: space.xl },
  lineText: { fontFamily: fonts.displayBold, fontSize: size.xl - 2, color: candy.yellow.on, lineHeight: (size.xl - 2) * 1.3 },
  sheet: { padding: space.lg, gap: space.md, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  verdict: { fontFamily: fonts.displayBold, fontSize: size.lg },
  why: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.35 },
  source: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  bottom: { padding: space.lg, gap: space.sm },
  full: { alignSelf: 'stretch' },
  skip: { alignItems: 'center', padding: space.sm },
  skipText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted },
});
