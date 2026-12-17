import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Body, Button, Surface, Title } from '@/components/ui';
import { Okio, OkioIcon, OkioSays } from '@/components/Okio';
import { FutureScene, HelloScene, HowItWorksScene, LikingGapScene, LonelyScene, PlanScene, QuestionsScene, Reaction, TrialScene } from '@/components/OnboardingScenes';
import { Paywall } from '@/components/Paywall';
import { track } from '@/services/analytics';
import { BackIcon } from '@/components/icons';
import Svg, { Circle, Path } from 'react-native-svg';
import { worlds } from '@/data/worlds';
import { comfortOptions, hardOptions, minuteOptions, reading, styles as cards, whyOptions, type StyleId } from '@/data/onboarding';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

type Answers = { name: string; focus: string; why: string; comfort: number; hard: string[]; minutes: number; reading: StyleId[]; };

const STEPS = ['hola', 'bola', 'nombre', 'foco', 'para', 'comodidad', 'sci1', 'cuesta', 'sci2', 'minutos', 'sci3', 'demo', 'r0', 'r1', 'r2', 'r3', 'carta', 'pacto', 'futuro', 'plan', 'prueba', 'plus'] as const;

/**
 * First launch: get to know the person (what to improve, why, how it feels, what's hard, time),
 * a short personality reading that reveals their social style card, name Okio, sign a pact,
 * try a real mini lesson, then the paywall right before the path opens.
 */
export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding, finishPractice } = useProgress();
  const [trialScore, setTrialScore] = useState<number | null>(null);
  const [i, setI] = useState(0);
  const [a, setA] = useState<Answers>({ name: '', focus: '', why: '', comfort: -1, hard: [], minutes: 0, reading: [] });
  const step = STEPS[i];
  useEffect(() => track('onboarding_step', { step, n: i }), [step, i]);
  const next = () => setI((n) => Math.min(STEPS.length - 1, n + 1));
  const back = () => setI((n) => Math.max(0, n - 1));

  const style: StyleId = (() => {
    const count: Record<string, number> = {};
    a.reading.forEach((s) => (count[s] = (count[s] ?? 0) + 1));
    return (Object.entries(count).sort((x, y) => y[1] - x[1])[0]?.[0] as StyleId) ?? 'radar';
  })();

  const finish = () => {
    completeOnboarding({ name: a.name.trim() || 'Tú', okioName: 'Okio', focus: a.focus, why: a.why, comfort: a.comfort, hard: a.hard, minutes: a.minutes, style });
    // you land on Hoy with progress already made: the first conversation counts, day 1 of the streak
    if (trialScore !== null) finishPractice('cola-cafe', trialScore);
    router.replace('/');
  };

  const focusWorld = worlds.find((w) => w.id === a.focus);
  const card = cards[style];

  if (step === 'plus') return <Paywall onDone={finish} name={a.name.trim() || undefined} goal={focusWorld?.skill} />;

  // full-screen, animation-only moments
  const full = (bg: string, node: React.ReactNode) => <View style={{ flex: 1, backgroundColor: bg, paddingTop: insets.top, paddingBottom: insets.bottom }}>{node}</View>;
  if (step === 'hola') return full(candy.orange.top, <HelloScene onNext={next} />);
  if (step === 'demo') return full('#FFFFFF', <HowItWorksScene onNext={next} />);
  if (step === 'sci1') return full('#FFFFFF', <LonelyScene onNext={next} />);
  if (step === 'sci2') return full('#FFFFFF', <LikingGapScene onNext={next} />);
  if (step === 'sci3') return full('#FFFFFF', <QuestionsScene onNext={next} />);
  if (step === 'plan')
    return full(
      '#FFFFFF',
      <PlanScene
        onNext={next}
        items={[
          `Tu estilo: ${card.name}`,
          focusWorld ? `Tu objetivo: ${focusWorld.skill.toLowerCase()}` : 'Tu objetivo',
          `${a.minutes || 5} minutos al día`,
          'Tu primera conversación: Marta, en la cola del café',
        ]}
      />,
    );
  if (step === 'futuro') return full(candy.orange.top, <FutureScene name={a.name.trim()} lines={futureLines(a.focus, a.why)} onNext={next} />);
  if (step === 'prueba')
    return full(
      '#FFFFFF',
      <TrialScene
        onNext={(score) => {
          setTrialScore(score);
          next();
        }}
      />,
    );

  let okio = '';
  let reaction = '';
  let body: React.ReactNode = null;
  let canGo = true;
  let cta = 'Seguir';

  switch (step) {
    case 'bola':
      okio = 'Hola. Soy Okio, un pangolín. Cuando alguien me dice «hola», me hago una bola. Literal. Aquí vamos a ensayar conversaciones para que eso no nos pase. ¿Juntos?';
      cta = 'Vale, juntos';
      break;
    case 'nombre':
      okio = '¿Cómo te llamas? Prometo no hacerme bola. Creo.';
      body = <TextInput value={a.name} onChangeText={(name) => setA({ ...a, name })} placeholder="Tu nombre" placeholderTextColor={colors.muted} style={s.input} autoFocus maxLength={24} />;
      canGo = a.name.trim().length > 0;
      break;
    case 'foco':
      okio = `${a.name.trim()}. Bonito nombre, me da menos miedo de lo normal. ¿Qué conversación quieres ensayar primero?`;
      body = worlds.map((w) => <Choice key={w.id} label={w.skill} on={a.focus === w.id} onPress={() => setA({ ...a, focus: w.id })} />);
      canGo = !!a.focus;
      reaction = a.focus ? 'Buena elección. Es de lo primero que vamos a ensayar juntos.' : '';
      break;
    case 'para':
      okio = '¿Y para qué? Sin presión. Bueno, un poco.';
      reaction = a.why ? WHY_REACTION[a.why] ?? 'Buen motivo. Lo tendré en cuenta en tus conversaciones.' : '';
      body = whyOptions.map((o) => <Choice key={o} label={o} on={a.why === o} onPress={() => setA({ ...a, why: o })} />);
      canGo = !!a.why;
      break;
    case 'comodidad':
      okio = 'Hablar con desconocidos te resulta… (yo marcaría «me desmayo», pero no está)';
      body = comfortOptions.map((o, n) => <Choice key={o} label={o} on={a.comfort === n + 1} onPress={() => setA({ ...a, comfort: n + 1 })} />);
      reaction = a.comfort ? COMFORT_REACTION[a.comfort - 1] : '';
      canGo = a.comfort > 0;
      break;
    case 'cuesta':
      okio = '¿Qué te cuesta? Elige varias, aquí nadie juzga. Yo ensayo tres veces antes de pedir un café.';
      body = hardOptions.map((o) => (
        <Choice key={o} label={o} on={a.hard.includes(o)} onPress={() => setA({ ...a, hard: a.hard.includes(o) ? a.hard.filter((h) => h !== o) : [...a.hard, o] })} />
      ));
      canGo = a.hard.length > 0;
      reaction = a.hard.length ? (a.hard.length === 1 ? 'Solo una. Esa la vamos a dejar fina.' : `${a.hard.length} cosas. Casi nadie las aprendió en el colegio, así que es lo más normal del mundo.`) : '';
      break;
    case 'minutos':
      okio = '¿Cuánto tiempo al día me das? Menos que tu scroll antes de dormir, porfa.';
      body = minuteOptions.map((o) => <Choice key={o.m} label={o.label} sub={o.okio} on={a.minutes === o.m} onPress={() => setA({ ...a, minutes: o.m })} />);
      canGo = a.minutes > 0;
      reaction = a.minutes ? `${a.minutes} minutos al día son ${a.minutes * 30} minutos de práctica al mes. Sin darte cuenta.` : '';
      break;
    case 'r0':
    case 'r1':
    case 'r2':
    case 'r3': {
      const q = Number(step[1]);
      const item = reading[q];
      okio = q === 0 ? 'Cuatro preguntas rápidas sobre cómo eres con la gente. No hay respuestas malas. Solo raras.' : ['Vas bien.', 'Interesante. Muy interesante.', 'La última, lo juro.'][q - 1];
      body = (
        <>
          <Title style={s.q}>{item.q}</Title>
          {item.a.map((o) => (
            <Choice
              key={o.text}
              label={o.text}
              on={a.reading[q] === o.style}
              onPress={() => {
                const r = [...a.reading];
                r[q] = o.style;
                setA({ ...a, reading: r });
              }}
            />
          ))}
        </>
      );
      canGo = !!a.reading[q];
      break;
    }
    case 'carta':
      okio = 'Tu carta. Tienes más rollo del que crees, que lo sepas.';
      body = (
        <Surface colour={card.colour} rounded={radius.xl} faceStyle={s.card}>
          <Text style={[s.cardKicker, { color: candy[card.colour].on }]}>Tu estilo social</Text>
          <Text style={[s.cardName, { color: candy[card.colour].on }]}>{card.name}</Text>
          <Text style={[s.cardLine, { color: candy[card.colour].on }]}>{card.line}</Text>
          <View style={s.cardRow}>
            <Text style={[s.cardLabel, { color: candy[card.colour].on }]}>Tu fuerza</Text>
            <Text style={[s.cardText, { color: candy[card.colour].on }]}>{card.strength}</Text>
          </View>
          <View style={s.cardRow}>
            <Text style={[s.cardLabel, { color: candy[card.colour].on }]}>Tu reto</Text>
            <Text style={[s.cardText, { color: candy[card.colour].on }]}>{card.challenge}</Text>
          </View>
        </Surface>
      );
      cta = 'Me encaja';
      break;
    case 'pacto':
      okio = 'Pacto entre tú y yo: tú no te escondes y yo no me hago bola. Trato hecho si lo firmas.';
      body = (
        <Pact
          text={`Yo, ${a.name.trim()}, me comprometo a no esconderme ${a.minutes} minutos al día${focusWorld ? ` para mejorar en «${focusWorld.skill.toLowerCase()}»` : ''}.`}
          name={a.name.trim()}
          onSigned={next}
        />
      );
      cta = '';
      break;
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg }]}>
      <View style={s.top}>
        {i > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Atrás" onPress={back} hitSlop={12}>
            <BackIcon size={30} color={colors.tabOff} />
          </Pressable>
        ) : (
          <View style={{ width: 30 }} />
        )}
        <View style={s.track}>
          <View style={[s.fill, { width: `${(i / (STEPS.length - 1)) * 100}%` }]} />
        </View>
      </View>
      <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {step === 'bola' ? (
          <View style={s.hello}>
            <OkioSays text={okio} tail="bottom" style={s.saysBig} />
            <Okio pose="wave" size={210} />
          </View>
        ) : (
          <View style={s.okioRow}>
            <Okio pose={step === 'pacto' ? 'mic' : step === 'comodidad' && a.comfort >= 4 ? 'ball' : 'wave'} size={92} mood={step === 'carta' ? 'party' : 'idle'} />
            <OkioSays text={okio} tail="left" style={s.says} />
          </View>
        )}
        <View style={{ gap: space.sm }}>{body}</View>
        {reaction ? <Reaction key={reaction} text={reaction} /> : null}
      </ScrollView>
      {cta ? (
        <View style={{ paddingHorizontal: space.lg }}>
          <Button label={cta} colour={canGo ? 'orange' : 'locked'} onPress={() => canGo && next()} />
        </View>
      ) : null}
    </View>
  );
}

/** You, in 30 days: concrete moments that match what they told Okio. */
function futureLines(focus: string, why: string): string[] {
  const byWhy: Record<string, string> = {
    'Trabajo y entrevistas': 'Te piden que hables de ti y sabes exactamente qué contar.',
    'Hacer amigos': 'Alguien te propone quedar otra vez. Y dices que sí.',
    'Clase o universidad': 'Hablas en clase sin que te tiemble la voz.',
    Citas: 'La cita se alarga porque ninguno quiere que acabe.',
    'Confianza en general': 'Ya no ensayas las frases en la ducha. Te salen.',
  };
  return [
    'Saludas a alguien nuevo sin pensarlo dos veces.',
    'Cuando hay un silencio, sabes cómo seguir.',
    byWhy[why] ?? 'Vuelves a casa pensando «qué bien ha ido».',
  ];
}

const COMFORT_REACTION = [
  '¿Fácil? Entonces vas a ir rapidísimo. Y yo voy a aprender de ti.',
  'Con alguien que ayuda, todo fluye. Vamos a que no dependas de eso.',
  'Normal. Los días malos también se entrenan.',
  'Te entiendo más de lo que crees. Por eso existo.',
  'Gracias por decirlo. Iremos poco a poco, a tu ritmo.',
];
const WHY_REACTION: Record<string, string> = {
  'Trabajo y entrevistas': 'Vamos a ensayar entrevistas hasta que «háblame de ti» no te dé miedo.',
  'Hacer amigos': 'Lo más bonito que se puede entrenar. Vamos allá.',
  'Clase o universidad': 'Clase, grupo, cafetería: ahí es donde empieza todo.',
  Citas: 'Primeras citas sin silencios raros. Apuntado.',
  'Confianza en general': 'La confianza viene de practicar. Y practicar es lo que hacemos aquí.',
};

function Choice({ label, sub, on, onPress }: { label: string; sub?: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={[s.choice, on && s.choiceOn]}
    >
      <Text style={[s.choiceText, on && { color: candy.orange.edge }]}>{label}</Text>
      {sub ? <Text style={s.choiceSub}>{sub}</Text> : null}
    </Pressable>
  );
}

const RING = 2 * Math.PI * 52;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Hold to sign: a ring closes around the button while you hold; let go early and it opens again. */
function Pact({ text, name, onSigned }: { text: string; name: string; onSigned: () => void }) {
  const fill = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(0)).current;
  const [signed, setSigned] = useState(false);
  const start = () => {
    if (signed) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.spring(press, { toValue: 1, useNativeDriver: false, speed: 30 }).start();
    Animated.timing(fill, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: false }).start(({ finished }) => {
      if (finished) {
        setSigned(true);
        Animated.spring(press, { toValue: 0, useNativeDriver: false, bounciness: 0 }).start();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setTimeout(onSigned, 1100);
      }
    });
  };
  const stop = () => {
    if (signed) return;
    Animated.spring(press, { toValue: 0, useNativeDriver: false }).start();
    Animated.timing(fill, { toValue: 0, duration: 300, useNativeDriver: false }).start();
  };
  return (
    <View style={{ gap: space.xl, alignItems: 'center' }}>
      <View style={s.paper}>
        <Text style={s.paperText}>{text}</Text>
        <View style={s.signLine}>
          <Text style={[s.signature, { opacity: signed ? 1 : 0 }]}>{name}</Text>
        </View>
        <Text style={s.signLabel}>{signed ? 'Firmado. Ya no hay vuelta atrás.' : 'Tu firma'}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Mantén pulsado para firmar el pacto" onPressIn={start} onPressOut={stop}>
        <Animated.View style={[s.holdWrap, { transform: [{ scale: press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] }) }] }]}>
          <Svg width={120} height={120} style={StyleSheet.absoluteFill}>
            <Circle cx={60} cy={60} r={52} stroke={colors.creamDeep} strokeWidth={8} fill="none" />
            <AnimatedCircle
              cx={60}
              cy={60}
              r={52}
              stroke={candy.pink.top}
              strokeWidth={8}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${RING} ${RING}`}
              strokeDashoffset={fill.interpolate({ inputRange: [0, 1], outputRange: [RING, 0] })}
              transform="rotate(-90 60 60)"
            />
          </Svg>
          <View style={[s.holdCore, signed && { backgroundColor: candy.pink.top }]}>
            {signed ? (
              <Svg width={40} height={40} viewBox="0 0 28 28">
                <AnimatedTick />
              </Svg>
            ) : (
              <OkioIcon size={72} />
            )}
          </View>
        </Animated.View>
      </Pressable>
      <Text style={s.holdText}>{signed ? '' : 'Mantén pulsado para firmar'}</Text>
    </View>
  );
}

function AnimatedTick() {
  return <Path d="M7 14.5l4.5 4.5L21 9.5" stroke={colors.white} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingBottom: space.md },
  track: { flex: 1, height: 12, borderRadius: 6, backgroundColor: colors.creamDeep, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: candy.orange.top, borderRadius: 6 },
  body: { paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.lg, flexGrow: 1 },
  okioRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  says: { flex: 1, minWidth: 180 },
  hello: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  saysBig: { maxWidth: 300 },
  input: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, fontFamily: fonts.bodyBold, fontSize: size.lg, color: colors.ink, borderWidth: 2, borderColor: colors.creamDeep },
  q: { fontSize: size.xl - 2, marginBottom: space.xs },
  choice: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, borderWidth: 2, borderColor: colors.creamDeep, gap: 2 },
  choiceOn: { borderColor: candy.orange.top, backgroundColor: '#F3EEFF' },
  choiceText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  choiceSub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  card: { padding: space.xl, gap: space.md },
  cardKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, opacity: 0.8 },
  cardName: { fontFamily: fonts.displayBold, fontSize: size.xxl },
  cardLine: { fontFamily: fonts.display, fontSize: size.md, lineHeight: size.md * 1.4 },
  cardRow: { gap: 2 },
  cardLabel: { fontFamily: fonts.bodyBold, fontSize: size.xs, opacity: 0.8 },
  cardText: { fontFamily: fonts.bodyBold, fontSize: size.md },
  paper: { alignSelf: 'stretch', backgroundColor: colors.card, borderRadius: radius.lg, padding: space.xl, gap: space.md },
  paperText: { fontFamily: fonts.display, fontSize: size.lg, lineHeight: size.lg * 1.45, color: colors.ink },
  signLine: { borderBottomWidth: 2, borderColor: colors.creamDeep, borderStyle: 'dashed', height: 40, justifyContent: 'flex-end', marginTop: space.sm },
  signature: { fontFamily: fonts.displayBold, fontSize: size.xl, color: candy.orange.top, transform: [{ rotate: '-4deg' }], marginBottom: 2 },
  signLabel: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  holdWrap: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  holdCore: { width: 92, height: 92, borderRadius: 46, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  holdText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted, minHeight: 20 },
  simu: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  simuRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  simuNum: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.creamDeep, textAlign: 'center', lineHeight: 30, fontFamily: fonts.displayBold, fontSize: size.sm, color: colors.ink, overflow: 'hidden' },
  simuText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
});
