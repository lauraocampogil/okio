import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Okio, OkioIcon, OkioSays } from '@/components/Okio';
import { Button, Title } from '@/components/ui';
import { CloseIcon, CoinIcon } from '@/components/icons';
import { Appear, Confetti, SlideUp, useCountUp } from '@/components/motion';
import { scenarios } from '@/data/practice';
import { preparedScenario } from '@/data/realPrep';
import { ROUNDS, review, talk, type Mark, type Msg, type Review } from '@/services/practice';

const MARKS: Record<Mark, { label: string; bg: string; fg: string }> = {
  brillante: { label: '✦ Brillante', bg: candy.orange.top, fg: '#FFFFFF' },
  bien: { label: '✓ Bien', bg: colors.ink, fg: '#FFFFFF' },
  mejorable: { label: 'Mejorable', bg: colors.creamDeep, fg: colors.ink },
};
import { PersonAvatar } from '@/components/PersonAvatar';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import { daysBetween, today, useProgress } from '@/state/store';
import { StreakCelebration } from '@/components/StreakCelebration';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/**
 * A practice conversation: you chat with a character in a real situation, Okio whispers a tip after
 * each of your messages, and at the end he tells you what went well and the one thing to try next.
 */
export default function Practice() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sc = (id === 'propia' ? preparedScenario() : null) ?? scenarios.find((s) => s.id === id) ?? scenarios[0];
  const insets = useSafeAreaInsets();
  const { finishPractice, p: prog } = useProgress();
  const [streakNow, setStreakNow] = useState<number | null>(null);
  const [phase, setPhase] = useState<'brief' | 'chat' | 'review'>('brief');
  const [history, setHistory] = useState<Msg[]>([]);
  const [tips, setTips] = useState<Record<number, string>>({});
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [done, setDone] = useState(false);
  const [result, setResult] = useState<Review | null>(null);
  const [coins, setCoins] = useState(0);
  const scroller = useRef<ScrollViewInstance>(null);
  const kb = useKeyboardHeight();
  const opensWithAction = sc.opener.startsWith('(');

  const start = () => {
    setPhase('chat');
    setHistory([{ from: 'them', text: sc.opener }]);
  };

  useEffect(() => {
    const t = setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [history, typing, tips, kb]);

  const send = async () => {
    const t = text.trim();
    if (!t || typing || done) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const next: Msg[] = [...history, { from: 'you', text: t }];
    const yourIndex = next.length - 1;
    setHistory(next);
    setText('');
    setTyping(true);
    const turn = await talk(sc, next);
    setTyping(false);
    if (turn.tip) setTips((m) => ({ ...m, [yourIndex]: turn.tip }));
    setHistory((h) => [...h, { from: 'them', text: turn.reply }]);
    if (turn.done) setDone(true);
  };

  const finish = async () => {
    setTyping(true);
    const r = await review(sc, history);
    setTyping(false);
    setResult(r);
    // first thing done today: the streak goes up, and the result opens with a celebration
    if (prog.lastActiveDay !== today()) setStreakNow(prog.lastActiveDay && daysBetween(prog.lastActiveDay, today()) === 1 ? prog.streak + 1 : 1);
    setCoins(finishPractice(sc.id, r.score));
    setPhase('review');
  };

  const yourCount = history.filter((m) => m.from === 'you').length;

  if (phase === 'brief') {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.lg }]}>
        <Header title={sc.title} />
        <View style={styles.briefBody}>
          <Appear>
            <View style={styles.goal}>
              <View style={styles.who}>
                <PersonAvatar name={sc.name} size={48} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.whoName}>{sc.name}</Text>
                  <Text style={styles.kicker}>{sc.where}</Text>
                </View>
              </View>
              <Text style={styles.goalText}>{sc.goal}</Text>
            </View>
          </Appear>
          <OkioSays text={sc.brief} tail="bottom" style={styles.briefSays} />
          <Okio pose="wave" size={170} face="happy" />
        </View>
        <Button label={opensWithAction ? 'Empiezo yo' : `Hablar con ${sc.name}`} onPress={start} style={styles.full} />
      </View>
    );
  }

  if (phase === 'review' && result) {
    return <Result sc={sc.title} history={history} result={result} coins={coins} streak={streakNow} onAgain={() => { setHistory([]); setTips({}); setDone(false); setResult(null); setPhase('brief'); }} />;
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingBottom: kb }]}>
      <Header title={sc.name} sub={sc.where} avatar={sc.name} />
      <Arc step={done ? ROUNDS : yourCount} />
      <ScrollView ref={scroller} contentContainerStyle={styles.chat} showsVerticalScrollIndicator={false}>
        <View style={styles.goalSmall}>
          <Text style={styles.goalSmallText}>Objetivo: {sc.goal}</Text>
        </View>
        {history.map((m, n) => (
          <Appear key={n} from="scale" style={m.from === 'you' ? styles.rowYou : styles.rowThem}>
            {m.from === 'them' ? <Avatar name={sc.name} /> : null}
            <View style={[styles.msg, m.from === 'you' ? styles.msgYou : styles.msgThem]}>
              <Text style={[styles.msgText, m.from === 'you' && { color: colors.white }, m.text.startsWith('(') && styles.action]}>{m.text}</Text>
            </View>
            {tips[n] ? (
              <View style={styles.tip}>
                <OkioIcon size={30} face="sarcastic" />
                <Text style={styles.tipText}>{tips[n]}</Text>
              </View>
            ) : null}
          </Appear>
        ))}
        {typing ? (
          <View style={styles.rowThem}>
            <Avatar name={sc.name} />
            <Dots />
          </View>
        ) : null}
      </ScrollView>

      {done ? (
        <SlideUp style={[styles.endBar, { paddingBottom: insets.bottom + space.md }]}>
          <Text style={styles.endText}>{sc.name} se ha despedido. Fin de la conversación.</Text>
          <Button label="Ver mi nota" onPress={finish} />
        </SlideUp>
      ) : (
        <View style={[styles.inputBar, { paddingBottom: kb ? space.sm : insets.bottom + space.sm }]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={yourCount === 0 && opensWithAction ? 'Empieza tú la conversación…' : 'Escribe tu respuesta…'}
            placeholderTextColor={colors.muted}
            style={styles.input}
            multiline
            maxLength={280}
            onSubmitEditing={send}
            blurOnSubmit
            returnKeyType="send"
            accessibilityLabel="Tu respuesta"
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Enviar" onPress={send} disabled={!text.trim() || typing} style={[styles.send, (!text.trim() || typing) && { opacity: 0.4 }]}>
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path d="M5 12h13M13 6l6 6-6 6" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </Svg>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function Header({ title, sub, avatar }: { title: string; sub?: string; avatar?: string }) {
  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Salir" onPress={() => router.back()} hitSlop={12}>
        <CloseIcon size={26} color={colors.tabOff} />
      </Pressable>
      <View style={{ flex: 1, alignItems: 'center' }}>
        {avatar ? <PersonAvatar name={avatar} size={44} /> : null}
        <Text style={styles.headerTitle}>{title}</Text>
        {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
      </View>
      <View style={{ width: 26 }} />
    </View>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <View style={{ flexShrink: 0 }}>
      <PersonAvatar name={name} size={34} />
    </View>
  );
}

/** Where the conversation is: start, middle, goodbye. It always ends on its own. */
function Arc({ step }: { step: number }) {
  const parts = ['Empezar', 'Conoceros', 'Despedida'];
  const at = step >= ROUNDS ? 3 : step >= ROUNDS - 1 ? 2 : step >= 2 ? 1 : 0;
  return (
    <View style={styles.arc} accessibilityLabel={`Conversación: ${parts[Math.min(at, 2)]}`}>
      {parts.map((p, k) => (
        <View key={p} style={{ flex: 1, gap: 4 }}>
          <View style={[styles.arcBar, k < at && styles.arcDone, k === at && styles.arcNow]} />
          <Text style={[styles.arcText, k <= at && { color: colors.ink }]}>{p}</Text>
        </View>
      ))}
    </View>
  );
}

/** "is typing…" dots that bounce one after another. */
function Dots() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 3, duration: 900, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <View style={[styles.msg, styles.msgThem, styles.dots]}>
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={[styles.dot, { transform: [{ translateY: v.interpolate({ inputRange: [0, i, i + 0.5, i + 1, 3], outputRange: [0, 0, -5, 0, 0], extrapolate: 'clamp' }) }] }]}
        />
      ))}
    </View>
  );
}

function Result({ sc, history, result, coins, streak, onAgain }: { sc: string; history: Msg[]; result: Review; coins: number; streak: number | null; onAgain: () => void }) {
  const yours = history.filter((m) => m.from === 'you');
  const insets = useSafeAreaInsets();
  const score = useCountUp(result.score, 1100);
  const great = result.score >= 75;
  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.lg }]}>
      <ScrollView contentContainerStyle={styles.resultBody} showsVerticalScrollIndicator={false}>
        {streak ? <StreakCelebration days={streak} /> : null}
        <OkioSays text={result.okio} tail="bottom" style={styles.briefSays} />
        <Okio pose="wave" size={150} face={great ? 'wow' : result.score >= 40 ? 'happy' : 'sad'} mood={great ? 'party' : 'idle'} />
        <Appear delay={200}>
          <Text style={styles.kickerCenter}>{sc}</Text>
          <Text style={styles.score}>{score}</Text>
        </Appear>
        <Appear delay={400} style={styles.card}>
          {result.skills.map((s) => (
            <View key={s.skill} style={styles.skillRow}>
              <Text style={styles.skillName}>{s.name}</Text>
              <View style={styles.skillDots}>
                {[1, 2, 3].map((n) => (
                  <View key={n} style={[styles.skillDot, n <= s.level && { backgroundColor: candy.orange.top }]} />
                ))}
              </View>
            </View>
          ))}
        </Appear>
        {result.moves?.length ? (
          <Appear delay={500} style={{ gap: space.sm, alignSelf: 'stretch' }}>
            <Text style={styles.reviewTitle}>Tu conversación, mensaje a mensaje</Text>
            {result.moves.map((mv) => {
              const text = yours[mv.i - 1]?.text;
              if (!text) return null;
              const look = MARKS[mv.mark] ?? MARKS.bien;
              return (
                <View key={mv.i} style={styles.move}>
                  <View style={styles.moveTop}>
                    <View style={[styles.markChip, { backgroundColor: look.bg }]}>
                      <Text style={[styles.markText, { color: look.fg }]}>{look.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.moveSaid}>«{text}»</Text>
                  <Text style={styles.moveNote}>{mv.note}</Text>
                  {mv.mark === 'mejorable' && mv.better ? (
                    <View style={styles.better}>
                      <Text style={styles.betterKicker}>Prueba así</Text>
                      <Text style={styles.betterText}>{mv.better}</Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </Appear>
        ) : null}
        <Appear delay={600} style={styles.card}>
          <Text style={styles.cardKicker}>Lo que hiciste bien</Text>
          <Text style={styles.cardText}>{result.good}</Text>
          <Text style={[styles.cardKicker, { marginTop: space.sm }]}>Para la próxima</Text>
          <Text style={styles.cardText}>{result.tryNext}</Text>
        </Appear>
        {coins > 0 ? (
          <Appear delay={800} style={styles.coins}>
            <CoinIcon size={20} />
            <Text style={styles.coinsText}>+{coins} monedas</Text>
          </Appear>
        ) : null}
      </ScrollView>
      <Confetti trigger={great ? 'win' : null} count={40} />
      <Button label="Otra vez" colour="cream" onPress={onAgain} style={styles.full} />
      <Button label="Volver" onPress={() => router.back()} style={[styles.full, { marginTop: space.sm }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  full: { marginHorizontal: space.lg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingBottom: space.sm },
  headerTitle: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  headerSub: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  briefBody: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg, gap: space.md },
  goal: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.xs },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.edge },
  kickerCenter: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted, textAlign: 'center' },
  goalText: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink, lineHeight: size.xl * 1.2 },
  briefSays: { maxWidth: 320 },
  chat: { padding: space.lg, gap: space.sm, paddingBottom: space.xl },
  goalSmall: { alignSelf: 'center', backgroundColor: colors.card, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6, marginBottom: space.sm },
  goalSmallText: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.inkSoft, textAlign: 'center' },
  rowThem: { flexDirection: 'row', alignItems: 'flex-end', gap: space.xs, maxWidth: '88%' },
  rowYou: { alignSelf: 'flex-end', alignItems: 'flex-end', maxWidth: '88%', gap: 6 },
  avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.displayBold, fontSize: size.sm, color: colors.white },
  msg: { borderRadius: radius.lg, paddingVertical: space.sm + 2, paddingHorizontal: space.md, flexShrink: 1 },
  msgThem: { backgroundColor: colors.card, borderBottomLeftRadius: 6 },
  msgYou: { backgroundColor: candy.orange.top, borderBottomRightRadius: 6 },
  msgText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.35 },
  action: { fontFamily: fonts.body, fontStyle: 'italic', color: colors.inkSoft },
  tip: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: '#FFF1E8', borderRadius: radius.md, paddingVertical: space.xs + 2, paddingHorizontal: space.sm, maxWidth: 300 },
  tipText: { flex: 1, fontFamily: fonts.body, fontSize: size.sm, color: colors.inkSoft, lineHeight: size.sm * 1.35 },
  dots: { flexDirection: 'row', gap: 5, paddingVertical: space.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.muted },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.creamDeep, backgroundColor: colors.cream },
  input: { flex: 1, minHeight: 48, maxHeight: 120, backgroundColor: colors.card, borderRadius: 24, paddingHorizontal: space.md, paddingTop: 13, paddingBottom: 13, fontFamily: fonts.body, fontSize: size.md, color: colors.ink },
  send: { width: 48, height: 48, borderRadius: 24, backgroundColor: candy.orange.top, alignItems: 'center', justifyContent: 'center' },
  endBar: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.sm, backgroundColor: colors.cream, borderTopWidth: 1, borderTopColor: colors.creamDeep },
  endText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted, textAlign: 'center' },
  who: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.sm },
  whoName: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  reviewTitle: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, marginTop: space.sm },
  move: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.md, gap: 6 },
  moveTop: { flexDirection: 'row' },
  markChip: { borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 4 },
  markText: { fontFamily: fonts.bodyBold, fontSize: size.xs },
  moveSaid: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, lineHeight: size.md * 1.35 },
  moveNote: { fontFamily: fonts.body, fontSize: size.sm, color: colors.inkSoft, lineHeight: size.sm * 1.45 },
  better: { backgroundColor: '#FFFFFF', borderRadius: radius.md, padding: space.sm, gap: 2, marginTop: 2 },
  betterKicker: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.orange.edge },
  betterText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  arc: { flexDirection: 'row', gap: 6, paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  arcBar: { height: 5, borderRadius: 3, backgroundColor: colors.creamDeep },
  arcDone: { backgroundColor: colors.ink },
  arcNow: { backgroundColor: candy.orange.top },
  arcText: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  endEarly: { position: 'absolute', right: space.lg, backgroundColor: colors.card, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6 },
  endEarlyText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  resultBody: { alignItems: 'center', paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.lg },
  score: { fontFamily: fonts.displayBold, fontSize: 64, color: colors.ink, textAlign: 'center', lineHeight: 70 },
  card: { alignSelf: 'stretch', backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  skillRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skillName: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink, flex: 1 },
  skillDots: { flexDirection: 'row', gap: 6 },
  skillDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.creamDeep },
  cardKicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.edge },
  cardText: { fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.4 },
  coins: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.card, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs + 2 },
  coinsText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
});
