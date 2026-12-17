import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { Button } from './ui';
import { OkioFace } from './Okio';
import { Appear } from './motion';
import { CloseIcon } from './icons';
import { candy, colors, fonts, radius, size, space } from '@/theme';
import { track } from '@/services/analytics';
import { buy, purchasesAvailable, restore, storePrices, type PlanId, type StorePrice } from '@/services/purchases';

/**
 * Okio Plus paywall. What converts best in subscription apps right now, applied:
 * - every plan shown as a price per week (the small number sells), with the full charge underneath;
 * - annual first and preselected, with the only free trial (3 days), monthly as the alternative;
 * - a personal headline from onboarding, the four things you get, and the trial timeline;
 * - one honest line that says exactly what is charged and when, and a quiet way out.
 * Prices are placeholders until the App Store products exist; then the store prices replace them.
 */
const FALLBACK: Record<PlanId, StorePrice> = {
  year: { total: '49,99 €', perWeek: '0,96 €' },
  month: { total: '12,99 €', perWeek: '3,00 €' },
};

// what you get, said as how you'll feel: the outcome first, the feature underneath
const perks = [
  { title: 'Conversaciones que fluyen', sub: 'Practicas cada día con personas que parecen reales, sin miedo a quedar mal.' },
  { title: 'Saber siempre qué decir', sub: 'Okio analiza cada mensaje y te da la frase que funciona.' },
  { title: 'Llegar con calma a lo importante', sub: 'Ensayas tu cita o tu entrevista de mañana con Okio.' },
  { title: 'Que se quede para siempre', sub: 'Lo que te cuesta vuelve hasta que te sale sin pensar.' },
];

export function Paywall({ onDone, name, goal }: { onDone: () => void; name?: string; goal?: string }) {
  const insets = useSafeAreaInsets();
  const [plan, setPlan] = useState<PlanId>('year');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [store, setStore] = useState<Partial<Record<PlanId, StorePrice>>>({});
  const live = purchasesAvailable();
  const price = (p: PlanId) => store[p] ?? FALLBACK[p];
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    track('paywall_view');
    storePrices().then(setStore).catch(() => {});
    // a slow breathing glow on the button: draws the eye without bouncing
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const choose = (p: PlanId) => {
    Haptics.selectionAsync().catch(() => {});
    setPlan(p);
    track('paywall_plan', { plan: p });
  };
  const subscribe = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (!live) return onDone();
    setBusy(true);
    const r = await buy(plan);
    setBusy(false);
    if (r === 'ok') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onDone();
    } else if (r === 'error') setNote('No se ha podido completar. No se te ha cobrado nada.');
  };
  const skip = () => {
    track('paywall_skip', { plan });
    onDone();
  };

  const trial = plan === 'year';
  const cta = trial ? 'Empezar mis 3 días gratis' : `Empezar por ${price('month').perWeek} a la semana`;
  const honest = trial
    ? `3 días gratis, después ${price('year').total} al año (${price('year').perWeek}/semana). Te avisamos antes de cobrar. Cancela cuando quieras.`
    : `${price('month').total} al mes (${price('month').perWeek}/semana). Cancela cuando quieras en Ajustes.`;

  return (
    <View style={[s.screen, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.md }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar y seguir gratis" onPress={skip} hitSlop={12} style={[s.close, { top: insets.top + space.md }]}>
        <CloseIcon size={22} color={colors.muted} />
      </Pressable>
      <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
        <Appear from="scale" style={s.hero}>
          <OkioFace size={120} face="wow" />
        </Appear>
        <Appear delay={120}>
          <Text style={s.title}>{name ? `${name}, en 30 días vas a hablar distinto` : 'En 30 días vas a hablar distinto'}</Text>
          <Text style={s.sub}>{goal ? `«${goal}», sin nervios. Empieza hoy.` : 'Entra en cualquier sitio sabiendo qué decir.'}</Text>
        </Appear>

        <View style={s.perks}>
          {perks.map((p, n) => (
            <Appear key={p.title} delay={220 + n * 90} style={s.perk}>
              <View style={s.tick}>
                <Svg width={14} height={14} viewBox="0 0 24 24">
                  <Path d="M5 12.5l4.5 4.5L19 7.5" stroke="#FFFFFF" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </Svg>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.perkTitle}>{p.title}</Text>
                <Text style={s.perkSub}>{p.sub}</Text>
              </View>
            </Appear>
          ))}
        </View>

        <Appear delay={600} style={{ gap: space.sm }}>
          <PlanCard
            on={plan === 'year'}
            onPress={() => choose('year')}
            title="Anual"
            perWeek={price('year').perWeek}
            under={`${price('year').total} al año · 3 días gratis`}
            badge="Ahorras un 68 %"
          />
          <PlanCard on={plan === 'month'} onPress={() => choose('month')} title="Mensual" perWeek={price('month').perWeek} under={`${price('month').total} al mes`} />
        </Appear>

        {trial ? (
          <Appear delay={700} style={s.timeline}>
            {[
              ['Hoy', 'Todo desbloqueado. No pagas nada.'],
              ['Día 2', 'Te avisamos antes de cobrar.'],
              ['Día 3', 'Empieza tu plan anual. Cancela en 2 toques.'],
            ].map(([d, t], n) => (
              <View key={d} style={s.tlRow}>
                <View style={s.tlRail}>
                  <View style={[s.tlDot, n === 0 && { backgroundColor: candy.orange.top }]} />
                  {n < 2 ? <View style={s.tlLine} /> : null}
                </View>
                <View style={{ flex: 1, paddingBottom: n < 2 ? space.md : 0 }}>
                  <Text style={s.tlDay}>{d}</Text>
                  <Text style={s.tlText}>{t}</Text>
                </View>
              </View>
            ))}
          </Appear>
        ) : null}
      </ScrollView>

      <View style={s.bottom}>
        <Text style={s.honest}>{honest}</Text>
        {note ? <Text style={s.honest}>{note}</Text> : null}
        <Animated.View style={{ transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }] }}>
          <Button label={busy ? 'Un momento…' : cta} colour="orange" onPress={subscribe} />
        </Animated.View>
        <View style={s.legalRow}>
          <Pressable accessibilityRole="button" onPress={skip}>
            <Text style={s.legal}>Seguir gratis</Text>
          </Pressable>
          <Text style={s.legal}>·</Text>
          <Pressable accessibilityRole="button" onPress={() => restore().then((ok) => (ok ? onDone() : setNote('No hemos encontrado compras anteriores.')))}>
            <Text style={s.legal}>Restaurar</Text>
          </Pressable>
          <Text style={s.legal}>·</Text>
          <Pressable accessibilityRole="link" onPress={() => router.push('/legal/terminos')}>
            <Text style={s.legal}>Términos</Text>
          </Pressable>
          <Text style={s.legal}>·</Text>
          <Pressable accessibilityRole="link" onPress={() => router.push('/legal/privacidad')}>
            <Text style={s.legal}>Privacidad</Text>
          </Pressable>
        </View>
        {!live ? <Text style={s.legal}>Prototipo: los pagos se activan cuando la app esté en la App Store.</Text> : null}
      </View>
    </View>
  );
}

function PlanCard({ on, onPress, title, perWeek, under, badge }: { on: boolean; onPress: () => void; title: string; perWeek: string; under: string; badge?: string }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={`${title}, ${perWeek} a la semana, ${under}`} onPress={onPress} style={[s.plan, on && s.planOn]}>
      <View style={[s.radio, on && s.radioOn]}>{on ? <View style={s.radioDot} /> : null}</View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.planName}>{title}</Text>
        <Text style={s.planUnder}>{under}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={s.planPrice}>{perWeek}</Text>
        <Text style={s.planPer}>por semana</Text>
      </View>
      {badge ? (
        <View style={s.badge}>
          <Text style={s.badgeText}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  close: { position: 'absolute', right: space.lg, zIndex: 2, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.lg, gap: space.lg },
  hero: { alignItems: 'center' },
  title: { fontFamily: fonts.displayBold, fontSize: size.xxl, color: colors.ink, textAlign: 'center', lineHeight: size.xxl * 1.15 },
  sub: { fontFamily: fonts.body, fontSize: size.md, color: colors.muted, textAlign: 'center', marginTop: space.xs },
  perks: { gap: space.md },
  perk: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  tick: { width: 24, height: 24, borderRadius: 12, backgroundColor: candy.orange.top, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  perkTitle: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  perkSub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted, lineHeight: size.sm * 1.4 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.card, borderRadius: radius.lg, paddingVertical: space.md + 2, paddingHorizontal: space.lg, borderWidth: 2.5, borderColor: 'transparent' },
  planOn: { borderColor: candy.orange.top, backgroundColor: '#FFF4EE' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2.5, borderColor: colors.creamDeep, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: candy.orange.top },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: candy.orange.top },
  planName: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  planUnder: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  planPrice: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  planPer: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  badge: { position: 'absolute', top: -11, right: space.lg, backgroundColor: candy.orange.top, borderRadius: radius.pill, paddingHorizontal: space.sm + 2, paddingVertical: 3 },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.white },
  timeline: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg },
  tlRow: { flexDirection: 'row', gap: space.md },
  tlRail: { alignItems: 'center', width: 14 },
  tlDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.creamDeep, marginTop: 3 },
  tlLine: { flex: 1, width: 3, backgroundColor: colors.creamDeep, marginTop: 2 },
  tlDay: { fontFamily: fonts.displayBold, fontSize: size.sm, color: colors.ink },
  tlText: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  bottom: { paddingHorizontal: space.lg, gap: space.sm, paddingTop: space.sm },
  honest: { fontFamily: fonts.body, fontSize: size.xs, color: colors.inkSoft, textAlign: 'center', lineHeight: size.xs * 1.5 },
  legalRow: { flexDirection: 'row', justifyContent: 'center', gap: space.xs, paddingTop: space.xs },
  legal: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted, textAlign: 'center', lineHeight: size.xs * 1.5 },
});
