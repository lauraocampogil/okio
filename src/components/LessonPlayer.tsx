import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Body, Button, Note, ScaleProgress, Surface, Title } from './ui';
import { Okio, OkioPeek, OkioSays } from './Okio';
import { BatteryIcon, CloseIcon } from './icons';
import { MicButton } from './MicButton';
import { Appear, Confetti, Pop, Shake, SlideUp } from './motion';
import { isQuestion as asks, type Step } from '@/data/lessons';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/** Short, natural reactions from Okio after an answer (not a joke every time). */
const RIGHT = ['¡Eso es! Lo has entendido perfectamente.', '¡Muy bien! Hasta yo me he desenrollado un poco.', 'Correcto. Se nota que vas pillando el truco.', '¡Exacto! Así se hace, sin dramas.', 'Muy bien. Esto ya lo puedes usar mañana mismo.'];
const WRONG = ['Casi, pero no del todo. Mira por qué:', 'No pasa nada, a mí también me pasaba. Fíjate en esto:', 'Esta es de las que más se fallan. Te explico:', 'Uy, no. Pero equivocarse aquí es mejor que en la vida real:'];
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
  const [built, setBuilt] = useState<number[]>([]);
  const step = steps[i];
  const empty = usesBattery && p.battery === 0 && picked === null;
  const isQuestion = asks(step);
  const correct = step.kind === 'tf' ? (step.answer ? 0 : 1) : step.kind === 'choice' || step.kind === 'fill' || step.kind === 'scene' ? step.correct : step.kind === 'build' ? 0 : -1;
  const right = picked !== null && picked === correct;

  const next = () => {
    setPicked(null);
    setBuilt([]);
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

  // build: tap the pieces in order; when all are placed, it's right if the order matches
  const place = (n: number) => {
    if (step.kind !== 'build' || picked !== null || built.includes(n)) return;
    const nextBuilt = [...built, n];
    setBuilt(nextBuilt);
    if (nextBuilt.length === step.pieces.length) answer(nextBuilt.every((v, k) => v === step.order[k]) ? 0 : 1);
  };

  const verdict = () => {
    if (step.kind === 'scene' && step.reactions && picked !== null) return step.reactions[picked];
    if (step.kind === 'choice' && (right ? step.right : step.wrong)) return right ? step.right : step.wrong;
    return pick(right ? RIGHT : WRONG, i);
  };

  const option = (label: string, n: number, wide = true) => {
    const isRight = picked !== null && n === correct;
    const isWrong = picked === n && n !== correct;
    return (
      <Appear key={`${i}-${n}`} delay={120 + n * 70} style={wide ? null : { flex: 1 }}>
        <Shake trigger={isWrong ? `${i}-${n}` : null}>
          <Pop trigger={isRight ? `${i}-${n}` : null}>
            <Pressable
              accessibilityRole="button"
              onPress={() => answer(n)}
              style={[wide ? styles.option : styles.chip, isRight && styles.optionRight, isWrong && styles.optionWrong, picked !== null && !isRight && !isWrong && styles.optionDim]}
            >
              <Text style={wide ? styles.optionText : styles.chipText}>{label}</Text>
            </Pressable>
          </Pop>
        </Shake>
      </Appear>
    );
  };

  return (
    <View style={styles.wrap}>
      {/* top: close, progress, battery */}
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Salir de la lección" onPress={onExit} hitSlop={12}>
          <CloseIcon size={26} color={colors.tabOff} />
        </Pressable>
        <ScaleProgress value={i + (picked !== null ? 1 : 0)} total={steps.length} style={{ flex: 1 }} />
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
          <Title style={styles.tc}>Batería social: 0 %. Mood.</Title>
          <Body style={styles.tc}>
            {nextBarIn ? `Vuelve una barra en ${nextBarIn} min. ` : ''}Una misión real la recarga entera.
          </Body>
          <Button label="Recargar · 50 monedas" colour="pink" onPress={() => refillBattery()} style={styles.full} />
          <Button label="Hoy no, me voy a hacer bola" colour="cream" onPress={onExit} style={styles.full} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <Appear key={i}>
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
              {step.intro ? <Body style={styles.intro}>{step.intro}</Body> : null}
              <Text style={styles.kicker}>Cómo se hace</Text>
              <View style={styles.card}>
                {step.steps.map((t, n) => (
                  <View key={n} style={styles.stepRow}>
                    <Text style={styles.stepNum}>{n + 1}</Text>
                    <Text style={styles.stepText}>{t}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.kicker}>Así suena</Text>
              <Chat lines={step.example} />
              {step.source ? <Text style={styles.source}>Basado en: {step.source}</Text> : null}
            </View>
          )}

          {step.kind === 'compare' && (
            <View style={{ gap: space.lg }}>
              <Text style={styles.kicker}>Así no / así sí</Text>
              <View style={[styles.card, styles.cardBad]}>
                <Text style={[styles.tag, { color: candy.pink.edge }]}>Así no</Text>
                <Chat lines={step.bad} />
              </View>
              <View style={[styles.card, styles.cardGood]}>
                <Text style={[styles.tag, { color: candy.lime.on }]}>Así sí</Text>
                <Chat lines={step.good} />
              </View>
              <View style={styles.feedbackRow}>
                <Okio pose="wave" size={70} wearing={p.wearing} />
                <OkioSays text={step.point} tail="left" style={{ flex: 1 }} />
              </View>
            </View>
          )}

          {step.kind === 'build' && (
            <View style={{ gap: space.lg }}>
              <Text style={styles.kicker}>Constrúyelo tú</Text>
              <Title style={styles.prompt}>{step.prompt}</Title>
              <View style={[styles.slots, picked !== null && (right ? styles.optionRight : styles.optionWrong)]}>
                {built.length === 0 ? <Text style={styles.slotHint}>Toca las piezas en orden</Text> : null}
                {built.map((n, k) => (
                  <Pressable key={n} accessibilityRole="button" disabled={picked !== null} onPress={() => setBuilt(built.slice(0, k))} style={styles.piecePlaced}>
                    <Text style={styles.chipText}>{step.pieces[n]}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.pieces}>
                {step.pieces.map((t, n) => (
                  <Pressable key={n} accessibilityRole="button" disabled={built.includes(n) || picked !== null} onPress={() => place(n)} style={[styles.chip, built.includes(n) && styles.pieceUsed]}>
                    <Text style={[styles.chipText, built.includes(n) && { opacity: 0 }]}>{t}</Text>
                  </Pressable>
                ))}
              </View>
              {picked !== null && !right ? <Text style={styles.reply}>Orden correcto: {step.order.map((n) => step.pieces[n]).join(' → ')}</Text> : null}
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
              <Ask kicker="¿Verdad o mito?" text={step.statement} picked={picked} right={right} note={pick(NOTES, i)} />
              <View style={styles.tfRow}>
                {option('Verdad', 0, false)}
                {option('Mito', 1, false)}
              </View>
            </View>
          )}

          {step.kind === 'choice' && (
            <View style={{ gap: space.md }}>
              <Ask kicker="¿Qué harías?" text={step.prompt} picked={picked} right={right} note={pick(NOTES, i)} />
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
          </Appear>
        </ScrollView>
      )}

      <Confetti trigger={picked !== null && right ? `c${i}` : null} />

      {/* bottom: the answer strip after a question, or the button to continue */}
      {!empty &&
        (isQuestion ? (
          picked !== null ? (
            <SlideUp style={[styles.sheet, { backgroundColor: right ? '#E9F9D2' : '#FFE3EE' }]}>
              <View style={styles.feedbackRow}>
                <Okio pose="wave" size={72} face={right ? 'happy' : 'sad'} mood={right ? 'party' : 'idle'} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.verdict, { color: right ? candy.lime.edge : candy.pink.edge }]}>
                    {right
                      ? verdict()
                      : verdict()}
                  </Text>
                  <Text style={styles.why}>{step.why}</Text>
                  {step.kind === 'tf' && step.source ? <Text style={styles.source}>{step.source}</Text> : null}
                </View>
              </View>
              <Button label="Seguir" colour={right ? 'orange' : 'pink'} onPress={next} />
            </SlideUp>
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
              <Button label={step.kind === 'okio' ? 'Vamos' : step.kind === 'learn' ? 'Visto. A ver ejemplos' : step.kind === 'compare' ? 'A practicar' : step.kind === 'recap' ? 'Terminar' : 'Entendido'} colour="orange" onPress={next} />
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
  fill: { height: '100%', borderRadius: 7, backgroundColor: candy.orange.top },
  battery: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  batteryText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  body: { padding: space.xl, paddingBottom: space.xl * 2, flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.xl },
  tc: { textAlign: 'center' },
  bigSays: { maxWidth: 300 },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.edge },
  ideaText: { fontSize: size.lg, lineHeight: size.lg * 1.45 },
  prompt: { fontSize: size.xl, lineHeight: size.xl * 1.2 },
  tfRow: { flexDirection: 'row', gap: space.md },
  askTop: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end', gap: space.sm, paddingRight: space.lg },
  ask: { backgroundColor: colors.card, borderRadius: radius.lg, borderTopRightRadius: 6, padding: space.lg, gap: space.xs },
  option: { padding: space.lg, borderRadius: radius.lg, borderBottomRightRadius: 6, backgroundColor: colors.cream, borderWidth: 2, borderColor: colors.creamDeep },
  chip: { flexGrow: 1, paddingVertical: space.lg, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 2, borderColor: colors.creamDeep, alignItems: 'center' },
  optionRight: { borderColor: candy.lime.edge, backgroundColor: '#F1FCD9' },
  optionWrong: { borderColor: candy.pink.edge, backgroundColor: '#FFE6F0' },
  optionDim: { opacity: 0.5 },
  optionText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  chipText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, textAlign: 'center' },
  sentence: { fontFamily: fonts.displayBold, fontSize: size.xl - 2, color: colors.ink, lineHeight: (size.xl - 2) * 1.4 },
  blank: { color: candy.orange.top },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  intro: { fontSize: size.md, lineHeight: size.md * 1.5, color: colors.inkSoft },
  cardBad: { backgroundColor: '#FFF0F5' },
  cardGood: { backgroundColor: '#F2FADF' },
  tag: { fontFamily: fonts.bodyBold, fontSize: size.sm },
  slots: { minHeight: 64, flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.lg, padding: space.md, borderWidth: 2.5, borderColor: 'transparent' },
  slotHint: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  pieces: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  piecePlaced: { backgroundColor: colors.creamDeep, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm },
  pieceUsed: { backgroundColor: colors.creamDeep },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  stepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: candy.orange.top, color: colors.ink, textAlign: 'center', lineHeight: 28, fontFamily: fonts.displayBold, fontSize: size.sm, overflow: 'hidden' },
  stepText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.4, paddingTop: 3 },
  tick: { width: 28, height: 28, borderRadius: 14, backgroundColor: candy.lime.top, alignItems: 'center', justifyContent: 'center' },
  tickText: { fontFamily: fonts.displayBold, fontSize: size.sm, color: candy.lime.on },
  msg: { maxWidth: '86%', paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.lg },
  msgThem: { alignSelf: 'flex-start', backgroundColor: colors.card, borderBottomLeftRadius: 6 },
  msgYou: { alignSelf: 'flex-end', backgroundColor: candy.orange.top, borderBottomRightRadius: 6 },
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

/** Okio's little asides, handwritten next to a question. */
const NOTES = ['tranquila, piénsalo con calma', 'yo fallé esta tres veces, eh', 'fíjate en lo que dice la otra persona', 'respira, que es solo una app', 'confía en lo que has aprendido'];

/**
 * A question as Okio's chat message: a cream bubble with Okio peeking over its top edge.
 * He ducks behind it when you get it wrong and pops up happy when you get it right.
 */
function Ask({ kicker, text, picked, right, note }: { kicker: string; text: string; picked: number | null; right: boolean; note: string }) {
  const face = picked === null ? 'bored' : right ? 'happy' : 'scared';
  return (
    <View>
      <View style={styles.askTop}>
        <Note text={note} tilt={-4} arrow="right" style={{ marginBottom: 6, flexShrink: 1 }} />
        <OkioPeek size={112} face={face} hidden={picked !== null && !right} />
      </View>
      <View style={styles.ask}>
        <Text style={styles.kicker}>{kicker}</Text>
        <Title style={styles.prompt}>{text}</Title>
      </View>
    </View>
  );
}

/** A tiny chat: their lines on the left (cream), yours on the right (orange). */
function Chat({ lines }: { lines: ({ them: string; you?: undefined } | { you: string; them?: undefined })[] }) {
  return (
    <View style={{ gap: space.sm }}>
      {lines.map((m, n) =>
        m.them !== undefined ? (
          <View key={n} style={[styles.msg, styles.msgThem]}>
            <Text style={styles.msgText}>{m.them}</Text>
          </View>
        ) : (
          <View key={n} style={[styles.msg, styles.msgYou]}>
            <Text style={styles.msgText}>{m.you}</Text>
          </View>
        ),
      )}
    </View>
  );
}
