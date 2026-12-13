import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Circle, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { OkioFace } from '@/components/Okio';
import { Title } from '@/components/ui';
import { CloseIcon } from '@/components/icons';
import { Appear } from '@/components/motion';
import { scenarios } from '@/data/practice';
import { track } from '@/services/analytics';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

const NOTIFY_KEY = 'okio:notify-people';

/**
 * The "+" button: everything about talking for real, in one place.
 * Practise with Okio (role-plays), prepare a real conversation you have coming up,
 * or (soon) practise with another person on Okio.
 */
export default function Hablar() {
  const insets = useSafeAreaInsets();
  const { p } = useProgress();
  const [open, setOpen] = useState<'okio' | null>(null);
  const [notified, setNotified] = useState(false);

  useEffect(() => {
    track('talk_open');
    AsyncStorage.getItem(NOTIFY_KEY).then((v) => setNotified(v === '1')).catch(() => {});
  }, []);

  const choose = (what: string) => {
    Haptics.selectionAsync().catch(() => {});
    track('talk_choice', { what });
  };

  return (
    <View style={[s.screen, { paddingTop: insets.top + space.md }]}>
      <View style={s.head}>
        <Title>Hablar</Title>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={s.close}>
          <CloseIcon size={24} color={colors.ink} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ gap: space.md, padding: space.lg, paddingBottom: insets.bottom + space.xxl }}>
        <View style={s.intro}>
          <OkioFace size={84} face="wow" talking={false} />
          <Text style={s.introText}>La teoría ya la tienes. Esto es para soltarse de verdad. ¿Con quién practicas hoy?</Text>
        </View>

        {/* 1. practise with Okio */}
        <Appear>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open === 'okio' }}
            onPress={() => {
              choose('okio');
              setOpen(open === 'okio' ? null : 'okio');
            }}
            style={[s.card, s.cardOrange]}
          >
            <View style={s.cardTop}>
              <View style={[s.badge, { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
                <ChatGlyph color="#FFFFFF" />
              </View>
              <Text style={[s.cardTitle, { color: '#FFFFFF' }]}>Practicar con Okio</Text>
            </View>
            <Text style={[s.cardText, { color: 'rgba(255,255,255,0.92)' }]}>Situaciones del día a día. Hablas con un personaje y Okio te sopla pistas en cada mensaje.</Text>
          </Pressable>
        </Appear>
        {open === 'okio' ? (
          <View style={s.list}>
            {scenarios.map((sc) => {
              const unlocked = p.lessonsDone.includes(sc.after);
              const best = p.practiced?.[sc.id];
              return (
                <Pressable
                  key={sc.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${sc.title}${unlocked ? '' : ', bloqueada'}`}
                  onPress={() => (unlocked ? router.push(`/practica/${sc.id}`) : null)}
                  style={[s.row, !unlocked && { opacity: 0.45 }]}
                >
                  <View style={s.avatar}>
                    <Text style={s.avatarText}>{sc.name.slice(0, 1)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.rowTitle}>{sc.title}</Text>
                    <Text style={s.rowSub}>{unlocked ? (best !== undefined ? `Con ${sc.name} · tu mejor nota: ${best}` : `Con ${sc.name} · nueva`) : 'Termina su lección para desbloquearla'}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {/* 2. prepare something real */}
        <Appear>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              choose('real');
              router.push('/preparar');
            }}
            style={s.card}
          >
            <View style={s.cardTop}>
              <View style={s.badge}>
                <TargetGlyph color={candy.orange.top} />
              </View>
              <Text style={s.cardTitle}>Preparar algo real</Text>
            </View>
            <Text style={s.cardText}>¿Tienes una entrevista, una cita o una conversación pendiente? Cuéntamela y la ensayamos antes de que pase.</Text>
          </Pressable>
        </Appear>

        {/* 3. another person (soon) */}
        <Appear>
          <View style={s.card}>
            <View style={s.cardTop}>
              <View style={s.badge}>
                <PeopleGlyph color={colors.ink} />
              </View>
              <Text style={s.cardTitle}>Hablar con alguien de Okio</Text>
              <View style={s.soon}>
                <Text style={s.soonText}>Muy pronto</Text>
              </View>
            </View>
            <Text style={s.cardText}>Cinco minutos con otra persona que también está practicando, con una situación para los dos. Solo mayores de 18, con bloqueo y denuncia desde el primer día.</Text>
            <Pressable
              accessibilityRole="button"
              disabled={notified}
              onPress={() => {
                choose('people');
                track('people_waitlist');
                setNotified(true);
                AsyncStorage.setItem(NOTIFY_KEY, '1').catch(() => {});
              }}
              style={[s.notify, notified && s.notifyDone]}
            >
              <Text style={[s.notifyText, notified && { color: colors.muted }]}>{notified ? 'Te aviso en cuanto esté' : 'Avísame cuando esté'}</Text>
            </Pressable>
          </View>
        </Appear>
      </ScrollView>
    </View>
  );
}

function ChatGlyph({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 5h16v11H9l-5 4V5z" />
      <Path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" />
    </Svg>
  );
}
function TargetGlyph({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <Circle cx={12} cy={12} r={8.5} />
      <Circle cx={12} cy={12} r={4.5} />
      <Circle cx={12} cy={12} r={0.8} fill={color} />
    </Svg>
  );
}
function PeopleGlyph({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={8.5} cy={8} r={3.2} />
      <Circle cx={16.5} cy={9} r={2.6} />
      <Path d="M3 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M14.5 14.6c.6-.4 1.3-.6 2-.6 2.2 0 3.9 1.5 4.5 4" />
    </Svg>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  intro: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.xs },
  introText: { flex: 1, fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.4 },
  card: { backgroundColor: colors.card, borderRadius: radius.xl, padding: space.lg, gap: space.sm },
  cardOrange: { backgroundColor: candy.orange.top },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  badge: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  cardTitle: { flex: 1, fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  cardText: { fontFamily: fonts.body, fontSize: size.sm, color: colors.inkSoft, lineHeight: size.sm * 1.45 },
  soon: { backgroundColor: colors.ink, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 4 },
  soonText: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: '#FFFFFF' },
  notify: { alignSelf: 'flex-start', marginTop: space.xs, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.sm, backgroundColor: '#FFFFFF', minHeight: 44, justifyContent: 'center' },
  notifyDone: { backgroundColor: colors.creamDeep },
  notifyText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  list: { gap: space.sm, marginTop: -space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.md, minHeight: 64 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.displayBold, fontSize: size.md, color: candy.orange.top },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  rowSub: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
});
