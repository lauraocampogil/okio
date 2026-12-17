import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { OkioFace, OkioIcon } from './Okio';
import { PersonAvatar } from './PersonAvatar';
import { Button } from './ui';
import Svg, { Circle, Path } from 'react-native-svg';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/**
 * The full-screen, animation-only moments of onboarding. Everything glides and fades (no bounces),
 * and each beat is felt with a light vibration.
 */

const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
const soft = () => Haptics.selectionAsync().catch(() => {});
const success = () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
const warn = () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});

/** A value that goes 0 → 1 at `at` ms after mount, over `ms`, calling `onStart` when it begins. */
function useBeat(at: number, ms = 520, onStart?: () => void) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const t = setTimeout(() => {
      onStart?.();
      Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }, at);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}
const rise = (v: Animated.Value, by = 24) => ({
  opacity: v,
  transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [by, 0] }) }],
});

/** After `ms`, true. */
function useAfter(ms: number) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return on;
}

/* ------------------------------------------------------------------ 1. hello */

/** Orange screen: the logo settles, Okio rises from the bottom, the promise writes itself in. */
export function HelloScene({ onNext }: { onNext: () => void }) {
  const logo = useBeat(200, 700, tap);
  const okio = useBeat(700, 900, soft);
  const line1 = useBeat(1500, 600, tap);
  const line2 = useBeat(2000, 600);
  const cta = useAfter(2600);
  return (
    <View style={sc.orange}>
      <View style={sc.helloTop}>
        <Animated.View style={rise(logo, 16)}>
          <Image source={require('../../assets/brand/logo-white.png')} style={{ width: 170, height: 112 }} resizeMode="contain" accessibilityLabel="Okio" />
        </Animated.View>
        <Animated.Text style={[sc.helloLine, rise(line1)]}>Practica la conversación</Animated.Text>
        <Animated.Text style={[sc.helloLine, { opacity: 0.85 }, rise(line2)]}>antes de tenerla.</Animated.Text>
      </View>
      <Animated.View style={[sc.helloOkio, { transform: [{ translateY: okio.interpolate({ inputRange: [0, 1], outputRange: [320, 0] }) }] }]}>
        <OkioFace size={300} face="happy" />
      </Animated.View>
      <View style={sc.bottomCta}>{cta ? <Button label="Empezar" colour="ink" onPress={onNext} /> : null}</View>
    </View>
  );
}

/* ------------------------------------------------------------------ 2. how it works */

type Line = { who: 'them' | 'you'; text: string; mark?: 'mejorable' | 'brillante'; at: number };
const DEMO: Line[] = [
  { who: 'them', text: '¿Qué tal el finde?', at: 500 },
  { who: 'you', text: 'Bien.', at: 1300, mark: 'mejorable' },
  { who: 'them', text: 'Ah… vale.', at: 2600 },
  { who: 'you', text: '¡Genial! Probé escalada por primera vez. ¿Tú lo has probado?', at: 3600, mark: 'brillante' },
  { who: 'them', text: '¡Nooo! Cuéntamelo todo 😄', at: 4900 },
];

/** A conversation plays by itself, and Okio marks each message as you would see it in the app. */
export function HowItWorksScene({ onNext }: { onNext: () => void }) {
  const title = useBeat(100, 600);
  const caption = useBeat(5900, 600, success);
  const cta = useAfter(6500);
  return (
    <View style={sc.white}>
      <Animated.View style={[sc.howHead, rise(title)]}>
        <Text style={sc.kicker}>Así funciona Okio</Text>
        <Text style={sc.howTitle}>Hablas con alguien que parece real…</Text>
      </Animated.View>
      <View style={sc.phone}>
        <View style={sc.phoneHead}>
          <PersonAvatar name="Sara" size={34} />
          <Text style={sc.phoneName}>Sara</Text>
        </View>
        {DEMO.map((l, n) => (
          <DemoBubble key={n} line={l} />
        ))}
      </View>
      <Animated.Text style={[sc.howCaption, rise(caption)]}>…y Okio te dice qué funcionó y cómo decirlo mejor.</Animated.Text>
      <Animated.View style={[sc.demoOkio, { opacity: caption, transform: [{ translateY: caption.interpolate({ inputRange: [0, 1], outputRange: [120, 0] }) }] }]}>
        <OkioFace size={150} face="wow" />
      </Animated.View>
      <View style={sc.bottomCta}>{cta ? <Button label="Quiero probarlo" onPress={onNext} /> : null}</View>
    </View>
  );
}

function DemoBubble({ line }: { line: Line }) {
  const v = useBeat(line.at, 420, line.who === 'you' ? tap : soft);
  const m = useBeat(line.at + 650, 420, line.mark === 'mejorable' ? warn : line.mark ? success : undefined);
  const you = line.who === 'you';
  return (
    <Animated.View style={[{ alignSelf: you ? 'flex-end' : 'flex-start', maxWidth: '84%', gap: 4 }, rise(v, 14)]}>
      <View style={[sc.bubble, you ? sc.bubbleYou : sc.bubbleThem]}>
        <Text style={[sc.bubbleText, you && { color: '#FFFFFF' }]}>{line.text}</Text>
      </View>
      {line.mark ? (
        <Animated.View style={[sc.markRow, { opacity: m, transform: [{ scale: m.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }]}>
          <OkioIcon size={22} face={line.mark === 'brillante' ? 'wow' : 'sarcastic'} />
          <View style={[sc.mark, line.mark === 'brillante' ? { backgroundColor: candy.orange.top } : { backgroundColor: colors.creamDeep }]}>
            <Text style={[sc.markText, line.mark === 'brillante' && { color: '#FFFFFF' }]}>{line.mark === 'brillante' ? '✦ Brillante' : 'Mejorable · no le das nada de lo que tirar'}</Text>
          </View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ 3. building the plan */

/** A loading moment that feels earned: the bar fills while what you told Okio ticks off one by one. */
export function PlanScene({ items, onNext }: { items: string[]; onNext: () => void }) {
  const bar = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(0);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const total = 4200;
    Animated.timing(bar, { toValue: 1, duration: total, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start();
    const id = bar.addListener(({ value }) => setPct(Math.round(value * 100)));
    const timers = items.map((_, n) =>
      setTimeout(() => {
        setDone(n + 1);
        tap();
      }, 700 + n * ((total - 900) / items.length)),
    );
    const end = setTimeout(success, total + 50);
    return () => {
      bar.removeListener(id);
      timers.forEach(clearTimeout);
      clearTimeout(end);
    };
  }, [bar, items]);
  const ready = pct >= 100;
  return (
    <View style={sc.white}>
      <View style={sc.planCenter}>
        <OkioFace size={150} face={ready ? 'happy' : 'bored'} talking={!ready} />
        <Text style={sc.planPct}>{pct} %</Text>
        <Text style={sc.planTitle}>{ready ? 'Tu plan está listo' : 'Preparando tus conversaciones…'}</Text>
        <View style={sc.planTrack}>
          <Animated.View style={[sc.planFill, { width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        </View>
        <View style={{ gap: space.sm, alignSelf: 'stretch', marginTop: space.md }}>
          {items.map((t, n) => (
            <View key={t} style={[sc.planItem, n >= done && { opacity: 0.35 }]}>
              <View style={[sc.planTick, n < done && { backgroundColor: candy.orange.top }]}>
                <Text style={sc.planTickText}>{n < done ? '✓' : ''}</Text>
              </View>
              <Text style={sc.planItemText}>{t}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={sc.bottomCta}>{ready ? <Button label="Ver mi primera conversación" onPress={onNext} /> : null}</View>
    </View>
  );
}

/* ------------------------------------------------------------------ 4. the first conversation */

type Turn = { them: string; options: { text: string; mark: 'brillante' | 'bien' | 'mejorable'; note: string; reply: string }[] };
const TRIAL: Turn[] = [
  {
    them: '(suspira mirando el reloj) Esta cola no avanza…',
    options: [
      { text: 'Ya… ¿Siempre va así de lenta o hoy es un día especial?', mark: 'brillante', note: 'Comentas lo que vivís las dos y terminas con una pregunta fácil.', reply: 'Jaja, hoy es especial. Y yo con examen a las diez…' },
      { text: 'Sí.', mark: 'mejorable', note: 'Con un «sí» la conversación se acaba aquí. Dale algo de lo que tirar.', reply: '…' },
      { text: 'Hola, ¿cómo te llamas?', mark: 'bien', note: 'Correcto, pero algo formal para una cola. Mejor empezar por lo que compartís.', reply: 'Marta. Perdona, voy con prisa, tengo examen.' },
    ],
  },
  {
    them: 'Estudio enfermería, hoy tengo anatomía.',
    options: [
      { text: '¿Anatomía? Uf. ¿Qué es lo que más te gusta de enfermería?', mark: 'brillante', note: 'Retomas su palabra y preguntas algo que invita a contar.', reply: 'Las prácticas en el hospital. Ahí sientes que sirve para algo.' },
      { text: 'Ah, vale.', mark: 'mejorable', note: 'Te ha dado un tema y lo dejas caer. Pregunta por «anatomía» o «enfermería».', reply: 'Sí… bueno.' },
      { text: '¡Suerte en el examen!', mark: 'bien', note: 'Amable, pero cierra la charla demasiado pronto.', reply: '¡Gracias!' },
    ],
  },
];
const MARK_LOOK = {
  brillante: { label: '✦ Brillante', bg: candy.orange.top, fg: '#FFFFFF' },
  bien: { label: '✓ Bien', bg: colors.ink, fg: '#FFFFFF' },
  mejorable: { label: 'Mejorable', bg: colors.creamDeep, fg: colors.ink },
};

/** Two quick turns with Marta: pick what you'd say, Okio marks it, Marta answers. Then the takeaway. */
export function TrialScene({ onNext }: { onNext: (score: number) => void }) {
  const [t, setT] = useState(0);
  const [log, setLog] = useState<{ who: 'them' | 'you'; text: string; mark?: keyof typeof MARK_LOOK; note?: string }[]>([{ who: 'them', text: TRIAL[0].them }]);
  const [waiting, setWaiting] = useState(false);
  const finished = t >= TRIAL.length;
  const [points, setPoints] = useState<number[]>([]);

  const pick = (o: Turn['options'][number]) => {
    if (waiting) return;
    setWaiting(true);
    tap();
    setLog((l) => [...l, { who: 'you', text: o.text }]);
    setPoints((ps) => [...ps, o.mark === 'brillante' ? 100 : o.mark === 'bien' ? 70 : 40]);
    setTimeout(() => {
      o.mark === 'mejorable' ? warn() : success();
      setLog((l) => l.map((m, k) => (k === l.length - 1 ? { ...m, mark: o.mark, note: o.note } : m)));
    }, 600);
    setTimeout(() => {
      soft();
      const nextTurn = TRIAL[t + 1];
      setLog((l) => [...l, { who: 'them', text: o.reply }, ...(nextTurn ? [{ who: 'them' as const, text: nextTurn.them }] : [])]);
      setT(t + 1);
      setWaiting(false);
    }, 2100);
  };

  return (
    <View style={sc.white}>
      <View style={sc.trialHead}>
        <PersonAvatar name="Marta" size={44} />
        <View>
          <Text style={sc.phoneName}>Marta</Text>
          <Text style={sc.trialWhere}>En la cola de un café que no avanza</Text>
        </View>
      </View>
      <View style={sc.trialLog}>
        {log.map((m, n) => (
          <TrialLine key={n} m={m} />
        ))}
      </View>
      <View style={sc.trialBottom}>
        {finished ? (
          <View style={{ gap: space.md }}>
            <Text style={sc.trialDone}>¡Primera conversación hecha! Ya cuenta como tu día 1. En la app escribes tú lo que quieras.</Text>
            <Button label="Seguir" onPress={() => onNext(Math.round(points.reduce((x, y) => x + y, 0) / Math.max(1, points.length)))} />
          </View>
        ) : (
          <View style={{ gap: space.sm, opacity: waiting ? 0.4 : 1 }}>
            <Text style={sc.kicker}>¿Qué le dices?</Text>
            {TRIAL[t].options.map((o) => (
              <Pressable key={o.text} accessibilityRole="button" disabled={waiting} onPress={() => pick(o)} style={sc.option}>
                <Text style={sc.optionText}>{o.text}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

function TrialLine({ m }: { m: { who: 'them' | 'you'; text: string; mark?: keyof typeof MARK_LOOK; note?: string } }) {
  const v = useBeat(0, 380);
  const you = m.who === 'you';
  const look = m.mark ? MARK_LOOK[m.mark] : null;
  return (
    <Animated.View style={[{ alignSelf: you ? 'flex-end' : 'flex-start', maxWidth: '86%', gap: 6 }, rise(v, 12)]}>
      <View style={[sc.bubble, you ? sc.bubbleYou : sc.bubbleThem]}>
        <Text style={[sc.bubbleText, you && { color: '#FFFFFF' }, m.text.startsWith('(') && { fontStyle: 'italic', color: colors.inkSoft }]}>{m.text}</Text>
      </View>
      {look ? (
        <View style={sc.noteBox}>
          <View style={[sc.mark, { backgroundColor: look.bg, alignSelf: 'flex-start' }]}>
            <Text style={[sc.markText, { color: look.fg }]}>{look.label}</Text>
          </View>
          <Text style={sc.noteText}>{m.note}</Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

const sc = StyleSheet.create({
  futureBody: { paddingHorizontal: space.lg, paddingTop: space.xxl, gap: space.md },
  futureKicker: { fontFamily: fonts.displayBold, fontSize: size.xxl, color: '#FFFFFF', lineHeight: size.xxl * 1.15, marginBottom: space.sm },
  futureLine: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: radius.lg, padding: space.md },
  futureTick: { fontFamily: fonts.displayBold, fontSize: size.lg, color: '#FFFFFF' },
  futureText: { flex: 1, fontFamily: fonts.displayBold, fontSize: size.md + 1, color: '#FFFFFF', lineHeight: (size.md + 1) * 1.3 },
  sciPeek: { position: 'absolute', right: space.md, bottom: 84 },
  sciBody: { flex: 1, paddingHorizontal: space.lg, paddingTop: space.xxl, gap: space.lg, paddingBottom: 100 },
  sciTitle: { fontFamily: fonts.displayBold, fontSize: size.xxl, color: colors.ink, lineHeight: size.xxl * 1.15 },
  sciStat: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, lineHeight: size.lg * 1.3 },
  source: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted, marginTop: -space.sm },
  people: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: space.md },
  sciTurn: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: '#FFF4EE', borderRadius: radius.lg, padding: space.md },
  sciTurnText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.35 },
  gapRow: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-end', height: 260 },
  gapCol: { flex: 1, gap: space.sm, justifyContent: 'flex-end' },
  gapTrack: { height: 210, justifyContent: 'flex-end' },
  gapLabel: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted },
  illustrative: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted, marginTop: -space.sm },
  reaction: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: '#FFF4EE', borderRadius: radius.lg, padding: space.sm, paddingRight: space.md },
  reactionText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: size.sm + 1, color: colors.ink, lineHeight: (size.sm + 1) * 1.35 },
  orange: { flex: 1, backgroundColor: candy.orange.top, overflow: 'hidden' },
  white: { flex: 1, backgroundColor: '#FFFFFF' },
  helloTop: { alignItems: 'center', paddingTop: space.xxl * 2, gap: 2 },
  helloLine: { fontFamily: fonts.displayBold, fontSize: size.xl, color: '#FFFFFF', textAlign: 'center' },
  helloOkio: { position: 'absolute', bottom: -40, alignSelf: 'center' },
  bottomCta: { position: 'absolute', left: space.lg, right: space.lg, bottom: space.xl, minHeight: 56 },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.orange.edge, textTransform: 'uppercase', letterSpacing: 0.8 },
  howHead: { paddingHorizontal: space.lg, paddingTop: space.xxl, gap: space.xs },
  howTitle: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink, lineHeight: size.xl * 1.2 },
  howCaption: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, paddingHorizontal: space.lg, marginTop: space.lg, lineHeight: size.lg * 1.25 },
  demoOkio: { position: 'absolute', right: space.md, bottom: 70 },
  phone: { marginHorizontal: space.lg, marginTop: space.lg, backgroundColor: colors.cream, borderRadius: radius.xl, padding: space.md, gap: space.sm },
  phoneHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingBottom: space.xs },
  phoneName: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  bubble: { paddingHorizontal: space.md, paddingVertical: space.sm + 2, borderRadius: radius.lg },
  bubbleThem: { backgroundColor: colors.card, borderBottomLeftRadius: 6 },
  bubbleYou: { backgroundColor: candy.orange.top, borderBottomRightRadius: 6 },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: size.sm + 1, color: colors.ink, lineHeight: (size.sm + 1) * 1.35 },
  markRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end' },
  mark: { borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 4 },
  markText: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.ink },
  planCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg, gap: space.sm, paddingBottom: 80 },
  planPct: { fontFamily: fonts.displayBold, fontSize: 48, color: colors.ink },
  planTitle: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  planTrack: { alignSelf: 'stretch', height: 10, borderRadius: 5, backgroundColor: colors.card, overflow: 'hidden', marginTop: space.sm },
  planFill: { height: 10, borderRadius: 5, backgroundColor: candy.orange.top },
  planItem: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  planTick: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.creamDeep, alignItems: 'center', justifyContent: 'center' },
  planTickText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: '#FFFFFF' },
  planItemText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  trialHead: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.md, borderBottomWidth: 1, borderBottomColor: colors.card },
  trialWhere: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  trialLog: { flex: 1, paddingHorizontal: space.lg, paddingTop: space.md, gap: space.sm, justifyContent: 'flex-end' },
  trialBottom: { paddingHorizontal: space.lg, paddingBottom: space.xl, paddingTop: space.md },
  trialDone: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink, textAlign: 'center', lineHeight: size.md * 1.35 },
  option: { backgroundColor: colors.card, borderRadius: radius.lg, paddingHorizontal: space.md, paddingVertical: space.md, minHeight: 48 },
  optionText: { fontFamily: fonts.bodyBold, fontSize: size.sm + 1, color: colors.ink },
  noteBox: { alignSelf: 'flex-end', backgroundColor: '#FFF4EE', borderRadius: radius.md, padding: space.sm, gap: 4, maxWidth: '100%' },
  noteText: { fontFamily: fonts.body, fontSize: size.xs + 1, color: colors.inkSoft, lineHeight: (size.xs + 1) * 1.4 },
});

/* ------------------------------------------------------------------ 5. science, with feeling */

function Source({ text, v }: { text: string; v: Animated.Value }) {
  return <Animated.Text style={[sc.source, { opacity: v }]}>{text}</Animated.Text>;
}

function Person({ on, v }: { on: boolean; v: Animated.Value }) {
  const c = on ? candy.orange.top : colors.creamDeep;
  return (
    <Animated.View style={rise(v, 18)}>
      <Svg width={44} height={56} viewBox="0 0 44 56">
        <Circle cx={22} cy={14} r={11} fill={c} />
        <Path d="M3 56c0-12 8.5-20 19-20s19 8 19 20z" fill={c} />
      </Svg>
    </Animated.View>
  );
}

/** "You're not the only one": 1 in 6 people, one by one, one of them lights up. */
export function LonelyScene({ onNext }: { onNext: () => void }) {
  const title = useBeat(150, 600);
  const people = [0, 1, 2, 3, 4, 5].map((n) => useBeat(700 + n * 220, 420, tap)); // eslint-disable-line react-hooks/rules-of-hooks
  const [lit, setLit] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      setLit(true);
      warn();
    }, 2200);
    return () => clearTimeout(t);
  }, []);
  const stat = useBeat(2500, 600);
  const turn = useBeat(3900, 700, success);
  const cta = useAfter(4500);
  return (
    <View style={sc.white}>
      <View style={sc.sciBody}>
        <Animated.Text style={[sc.sciTitle, rise(title)]}>No es solo cosa tuya.</Animated.Text>
        <View style={sc.people}>
          {people.map((v, n) => (
            <Person key={n} v={v} on={lit && n === 2} />
          ))}
        </View>
        <Animated.Text style={[sc.sciStat, rise(stat)]}>1 de cada 6 personas en el mundo se siente sola. Entre los jóvenes, 1 de cada 5.</Animated.Text>
        <Source v={stat} text="Comisión de la OMS sobre Conexión Social, 2025" />
        <Animated.View style={[sc.sciTurn, rise(turn)]}>
          <OkioIcon size={44} face="happy" />
          <Text style={sc.sciTurnText}>No es un defecto. Es una habilidad que nadie nos enseñó. Y las habilidades se entrenan.</Text>
        </Animated.View>
      </View>
      <Animated.View style={[sc.sciPeek, { opacity: cta ? 1 : 0 }]} pointerEvents="none">
        <OkioFace size={160} face="happy" />
      </Animated.View>
      <View style={sc.bottomCta}>{cta ? <Button label="Tiene sentido" onPress={onNext} /> : null}</View>
    </View>
  );
}

/** The liking gap: what you think they thought of you vs what they really thought. */
export function LikingGapScene({ onNext }: { onNext: () => void }) {
  const title = useBeat(150, 600);
  const b1 = useBeat(900, 1100, tap);
  const b2 = useBeat(2200, 1400, success);
  const text = useBeat(3700, 600);
  const cta = useAfter(4300);
  const bar = (v: Animated.Value, to: number, colour: string) => (
    <View style={sc.gapTrack}>
      <Animated.View style={{ height: v.interpolate({ inputRange: [0, 1], outputRange: [0, to] }), backgroundColor: colour, borderRadius: radius.md }} />
    </View>
  );
  return (
    <View style={sc.white}>
      <View style={sc.sciBody}>
        <Animated.Text style={[sc.sciTitle, rise(title)]}>Le caes mejor de lo que crees.</Animated.Text>
        <View style={sc.gapRow}>
          <View style={sc.gapCol}>
            {bar(b1, 110, colors.creamDeep)}
            <Text style={sc.gapLabel}>Lo que crees que pensó de ti</Text>
          </View>
          <View style={sc.gapCol}>
            {bar(b2, 210, candy.orange.top)}
            <Text style={[sc.gapLabel, { color: colors.ink }]}>Lo que pensó de verdad</Text>
          </View>
        </View>
        <Text style={sc.illustrative}>Gráfico ilustrativo</Text>
        <Animated.Text style={[sc.sciStat, rise(text)]}>Tras hablar con alguien nuevo, la gente subestima siempre cuánto le ha gustado a la otra persona. Los científicos lo llaman «liking gap».</Animated.Text>
        <Source v={text} text="Boothby y otros, Psychological Science, 2018" />
      </View>
      <Animated.View style={[sc.sciPeek, { opacity: cta ? 1 : 0 }]} pointerEvents="none">
        <OkioFace size={160} face="wow" />
      </Animated.View>
      <View style={sc.bottomCta}>{cta ? <Button label="Qué alivio" onPress={onNext} /> : null}</View>
    </View>
  );
}

/** The best-supported trick: follow-up questions. Shown in a tiny chat, then the study. */
export function QuestionsScene({ onNext }: { onNext: () => void }) {
  const title = useBeat(150, 600);
  const m1 = useBeat(800, 420, soft);
  const m2 = useBeat(1600, 420, tap);
  const tag = useBeat(2300, 500, success);
  const text = useBeat(3000, 600);
  const cta = useAfter(3700);
  return (
    <View style={sc.white}>
      <View style={sc.sciBody}>
        <Animated.Text style={[sc.sciTitle, rise(title)]}>El truco con más ciencia detrás: preguntar.</Animated.Text>
        <View style={[sc.phone, { marginHorizontal: 0 }]}>
          <Animated.View style={[{ alignSelf: 'flex-start', maxWidth: '84%' }, rise(m1, 12)]}>
            <View style={[sc.bubble, sc.bubbleThem]}>
              <Text style={sc.bubbleText}>Este finde me fui a la montaña.</Text>
            </View>
          </Animated.View>
          <Animated.View style={[{ alignSelf: 'flex-end', maxWidth: '84%', gap: 4 }, rise(m2, 12)]}>
            <View style={[sc.bubble, sc.bubbleYou]}>
              <Text style={[sc.bubbleText, { color: '#FFFFFF' }]}>¡Qué bien! ¿A cuál? ¿Qué tal fue?</Text>
            </View>
            <Animated.View style={[sc.mark, { backgroundColor: candy.orange.top, alignSelf: 'flex-end', opacity: tag }]}>
              <Text style={[sc.markText, { color: '#FFFFFF' }]}>✦ Pregunta de seguimiento</Text>
            </Animated.View>
          </Animated.View>
        </View>
        <Animated.Text style={[sc.sciStat, rise(text)]}>En estudios de Harvard, quien hacía más preguntas de seguimiento caía mejor. En citas rápidas, conseguía más segundas citas.</Animated.Text>
        <Source v={text} text="Huang y otros, Journal of Personality and Social Psychology, 2017" />
      </View>
      <Animated.View style={[sc.sciPeek, { opacity: cta ? 1 : 0 }]} pointerEvents="none">
        <OkioFace size={160} face="sarcastic" />
      </Animated.View>
      <View style={sc.bottomCta}>{cta ? <Button label="Quiero aprenderlo" onPress={onNext} /> : null}</View>
    </View>
  );
}

/** A short line from Okio under the question, after each answer: you feel heard. */
export function Reaction({ text }: { text: string }) {
  const v = useBeat(0, 380);
  return (
    <Animated.View style={[sc.reaction, rise(v, 10)]}>
      <OkioIcon size={36} face="happy" />
      <Text style={sc.reactionText}>{text}</Text>
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ 6. you, in 30 days */

/** The feeling first: a short look at you in 30 days, one line at a time, each felt as a tap. */
export function FutureScene({ name, lines, onNext }: { name: string; lines: string[]; onNext: () => void }) {
  const title = useBeat(200, 700, soft);
  const items = lines.map((_, n) => useBeat(1100 + n * 750, 520, tap)); // eslint-disable-line react-hooks/rules-of-hooks
  const okio = useBeat(1100 + lines.length * 750 + 300, 700, success);
  const cta = useAfter(1100 + lines.length * 750 + 900);
  return (
    <View style={sc.orange}>
      <View style={sc.futureBody}>
        <Animated.Text style={[sc.futureKicker, rise(title)]}>{name ? `${name}, dentro de 30 días…` : 'Dentro de 30 días…'}</Animated.Text>
        {lines.map((l, n) => (
          <Animated.View key={l} style={[sc.futureLine, rise(items[n], 18)]}>
            <Text style={sc.futureTick}>✓</Text>
            <Text style={sc.futureText}>{l}</Text>
          </Animated.View>
        ))}
      </View>
      <Animated.View style={[sc.helloOkio, { opacity: okio, transform: [{ translateY: okio.interpolate({ inputRange: [0, 1], outputRange: [200, 0] }) }] }]}>
        <OkioFace size={260} face="wow" />
      </Animated.View>
      <View style={sc.bottomCta}>{cta ? <Button label="Quiero eso" colour="ink" onPress={onNext} /> : null}</View>
    </View>
  );
}
