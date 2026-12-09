import { useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Body, Button, Surface, Title } from '@/components/ui';
import { Okio, OkioSays } from '@/components/Okio';
import { LessonPlayer } from '@/components/LessonPlayer';
import { worlds } from '@/data/worlds';
import { comfortOptions, hardOptions, minuteOptions, reading, styles as cards, taste, whyOptions, type StyleId } from '@/data/onboarding';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

type Answers = { name: string; focus: string; why: string; comfort: number; hard: string[]; minutes: number; reading: StyleId[]; okioName: string };

const STEPS = ['hola', 'nombre', 'foco', 'para', 'comodidad', 'cuesta', 'minutos', 'r0', 'r1', 'r2', 'r3', 'carta', 'okio', 'pacto', 'prueba', 'plus'] as const;

/**
 * First launch: get to know the person (what to improve, why, how it feels, what's hard, time),
 * a short personality reading that reveals their social style card, name Okio, sign a pact,
 * try a real mini lesson, then the paywall right before the path opens.
 */
export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useProgress();
  const [i, setI] = useState(0);
  const [a, setA] = useState<Answers>({ name: '', focus: '', why: '', comfort: -1, hard: [], minutes: 0, reading: [], okioName: 'Okio' });
  const step = STEPS[i];
  const next = () => setI((n) => Math.min(STEPS.length - 1, n + 1));
  const back = () => setI((n) => Math.max(0, n - 1));

  const style: StyleId = (() => {
    const count: Record<string, number> = {};
    a.reading.forEach((s) => (count[s] = (count[s] ?? 0) + 1));
    return (Object.entries(count).sort((x, y) => y[1] - x[1])[0]?.[0] as StyleId) ?? 'radar';
  })();

  const finish = () => {
    completeOnboarding({ name: a.name.trim() || 'Tú', okioName: a.okioName.trim() || 'Okio', focus: a.focus, why: a.why, comfort: a.comfort, hard: a.hard, minutes: a.minutes, style });
    router.replace('/');
  };

  if (step === 'prueba') {
    return (
      <View style={[s.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <LessonPlayer steps={taste} usesBattery={false} onFinish={next} onExit={next} />
      </View>
    );
  }

  const focusWorld = worlds.find((w) => w.id === a.focus);
  const card = cards[style];

  let okio = '';
  let body: React.ReactNode = null;
  let canGo = true;
  let cta = 'Seguir';

  switch (step) {
    case 'hola':
      okio = 'Hola. Soy Okio. Me enrollo en bola cuando alguien me habla. Vamos a arreglarlo. A los dos.';
      cta = 'Hola, Okio';
      break;
    case 'nombre':
      okio = '¿Cómo te llamo? Prometo no usarlo en vano.';
      body = <TextInput value={a.name} onChangeText={(name) => setA({ ...a, name })} placeholder="Tu nombre" placeholderTextColor={colors.muted} style={s.input} autoFocus maxLength={24} />;
      canGo = a.name.trim().length > 0;
      break;
    case 'foco':
      okio = `Encantado, ${a.name.trim()}. ¿Qué quieres mejorar primero?`;
      body = worlds.map((w) => <Choice key={w.id} label={w.skill} sub={w.name} on={a.focus === w.id} onPress={() => setA({ ...a, focus: w.id })} />);
      canGo = !!a.focus;
      break;
    case 'para':
      okio = '¿Y para qué lo quieres? Sin juzgar. Bueno, un poco.';
      body = whyOptions.map((o) => <Choice key={o} label={o} on={a.why === o} onPress={() => setA({ ...a, why: o })} />);
      canGo = !!a.why;
      break;
    case 'comodidad':
      okio = 'Hablar con desconocidos te resulta…';
      body = comfortOptions.map((o, n) => <Choice key={o} label={o} on={a.comfort === n + 1} onPress={() => setA({ ...a, comfort: n + 1 })} />);
      canGo = a.comfort > 0;
      break;
    case 'cuesta':
      okio = '¿Qué situaciones te cuestan? Puedes elegir varias. Yo las elegiría todas.';
      body = hardOptions.map((o) => (
        <Choice key={o} label={o} on={a.hard.includes(o)} onPress={() => setA({ ...a, hard: a.hard.includes(o) ? a.hard.filter((h) => h !== o) : [...a.hard, o] })} />
      ));
      canGo = a.hard.length > 0;
      break;
    case 'minutos':
      okio = '¿Cuánto tiempo al día me das?';
      body = minuteOptions.map((o) => <Choice key={o.m} label={o.label} sub={o.okio} on={a.minutes === o.m} onPress={() => setA({ ...a, minutes: o.m })} />);
      canGo = a.minutes > 0;
      break;
    case 'r0':
    case 'r1':
    case 'r2':
    case 'r3': {
      const q = Number(step[1]);
      const item = reading[q];
      okio = q === 0 ? 'Ahora una lectura rápida de tu estilo social. Tranquilidad: no es un examen. Es peor, es sobre ti.' : `Pregunta ${q + 1} de 4.`;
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
      okio = 'Ya te tengo calado. Mira tu carta.';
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
      cta = 'Me encaja (más o menos)';
      break;
    case 'okio':
      okio = 'Y yo, ¿cómo me llamo para ti? Okio está bien. Pero acepto sugerencias.';
      body = <TextInput value={a.okioName} onChangeText={(okioName) => setA({ ...a, okioName })} placeholder="Okio" placeholderTextColor={colors.muted} style={s.input} maxLength={18} />;
      break;
    case 'pacto':
      okio = `Último paso antes de empezar: un pacto. Mantén pulsado para firmarlo.`;
      body = (
        <Pact
          text={`Yo, ${a.name.trim()}, me comprometo a no esconderme ${a.minutes} minutos al día${focusWorld ? ` para mejorar en «${focusWorld.skill.toLowerCase()}»` : ''}.`}
          onSigned={next}
        />
      );
      cta = '';
      break;
    case 'plus':
      okio = `${a.okioName.trim() || 'Okio'} está listo para conocerte de verdad. ¿Lo hacemos sin límites?`;
      body = (
        <Surface colour="purple" rounded={radius.xl} faceStyle={s.plus}>
          <Text style={s.plusTitle}>Okio Plus</Text>
          {['Batería social ilimitada', 'Práctica de voz con respuesta de Okio', 'Misiones y duelos con amigos', 'Todos los mundos desde el primer día', 'Ropa exclusiva para Okio'].map((f) => (
            <Text key={f} style={s.plusItem}>
              ✓ {f}
            </Text>
          ))}
          <Text style={s.plusPrice}>7 días gratis, luego 39,99 € al año (3,33 € al mes)</Text>
        </Surface>
      );
      cta = '';
      break;
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg }]}>
      <View style={s.top}>
        {i > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Atrás" onPress={back} hitSlop={12}>
            <Text style={s.back}>‹</Text>
          </Pressable>
        ) : (
          <View style={{ width: 20 }} />
        )}
        <View style={s.track}>
          <View style={[s.fill, { width: `${(i / (STEPS.length - 1)) * 100}%` }]} />
        </View>
      </View>
      <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {step === 'hola' ? (
          <View style={s.hello}>
            <OkioSays text={okio} tail="bottom" style={s.saysBig} />
            <Okio pose="wave" size={190} />
          </View>
        ) : (
          <View style={s.okioRow}>
            <Okio pose={step === 'pacto' ? 'mic' : step === 'comodidad' && a.comfort >= 4 ? 'ball' : 'wave'} size={92} mood={step === 'carta' ? 'party' : 'idle'} />
            <OkioSays text={okio} tail="left" style={s.says} />
          </View>
        )}
        <View style={{ gap: space.sm }}>{body}</View>
      </ScrollView>
      {step === 'plus' ? (
        <View style={{ gap: space.sm, paddingHorizontal: space.lg }}>
          <Button label="Empezar 7 días gratis" colour="purple" onPress={finish} />
          <Pressable accessibilityRole="button" onPress={finish} style={s.free}>
            <Text style={s.freeText}>Seguir con la versión gratis</Text>
          </Pressable>
          <Text style={s.legal}>Prototipo: los pagos se activarán cuando la app esté en la App Store.</Text>
        </View>
      ) : cta ? (
        <View style={{ paddingHorizontal: space.lg }}>
          <Button label={cta} colour={canGo ? 'purple' : 'locked'} onPress={() => canGo && next()} />
        </View>
      ) : null}
    </View>
  );
}

function Choice({ label, sub, on, onPress }: { label: string; sub?: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[s.choice, on && s.choiceOn]}>
      <Text style={[s.choiceText, on && { color: candy.purple.edge }]}>{label}</Text>
      {sub ? <Text style={s.choiceSub}>{sub}</Text> : null}
    </Pressable>
  );
}

/** Hold to sign: a bar fills while pressed; let go too early and it empties. */
function Pact({ text, onSigned }: { text: string; onSigned: () => void }) {
  const fill = useRef(new Animated.Value(0)).current;
  const [signed, setSigned] = useState(false);
  const start = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.timing(fill, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: false }).start(({ finished }) => {
      if (finished) {
        setSigned(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setTimeout(onSigned, 600);
      }
    });
  };
  const stop = () => {
    if (!signed) Animated.timing(fill, { toValue: 0, duration: 250, useNativeDriver: false }).start();
  };
  return (
    <View style={{ gap: space.lg }}>
      <Surface colour="cream" rounded={radius.lg} faceStyle={{ padding: space.xl }}>
        <Body tone="display" style={{ fontSize: size.lg, lineHeight: size.lg * 1.4 }}>
          {text}
        </Body>
      </Surface>
      <Pressable accessibilityRole="button" accessibilityLabel="Mantén pulsado para firmar el pacto" onPressIn={start} onPressOut={stop} style={s.hold}>
        <Animated.View style={[s.holdFill, { width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        <Text style={s.holdText}>{signed ? 'Firmado. No hay vuelta atrás.' : 'Mantén pulsado para firmar'}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingBottom: space.md },
  back: { fontFamily: fonts.displayBold, fontSize: 34, color: colors.muted, lineHeight: 34, width: 20 },
  track: { flex: 1, height: 12, borderRadius: 6, backgroundColor: colors.creamDeep, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: candy.purple.top, borderRadius: 6 },
  body: { paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.lg, flexGrow: 1 },
  okioRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  says: { flex: 1, minWidth: 180 },
  hello: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  saysBig: { maxWidth: 300 },
  input: { backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg, fontFamily: fonts.bodyBold, fontSize: size.lg, color: colors.ink, borderWidth: 2, borderColor: colors.creamDeep },
  q: { fontSize: size.xl - 2, marginBottom: space.xs },
  choice: { backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg, borderWidth: 2, borderColor: colors.creamDeep, gap: 2 },
  choiceOn: { borderColor: candy.purple.top, backgroundColor: '#F3EEFF' },
  choiceText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  choiceSub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  card: { padding: space.xl, gap: space.md },
  cardKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, opacity: 0.8 },
  cardName: { fontFamily: fonts.displayBold, fontSize: size.xxl },
  cardLine: { fontFamily: fonts.display, fontSize: size.md, lineHeight: size.md * 1.4 },
  cardRow: { gap: 2 },
  cardLabel: { fontFamily: fonts.bodyBold, fontSize: size.xs, opacity: 0.8 },
  cardText: { fontFamily: fonts.bodyBold, fontSize: size.md },
  hold: { height: 64, borderRadius: radius.pill, backgroundColor: colors.creamDeep, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  holdFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: candy.purple.top },
  holdText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  plus: { padding: space.xl, gap: space.sm },
  plusTitle: { fontFamily: fonts.displayBold, fontSize: size.xxl, color: colors.white },
  plusItem: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.white },
  plusPrice: { fontFamily: fonts.body, fontSize: size.sm, color: colors.white, opacity: 0.9, marginTop: space.sm },
  free: { alignItems: 'center', padding: space.sm },
  freeText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.muted },
  legal: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted, textAlign: 'center' },
});
