import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Button } from './ui';
import { Okio, OkioSays } from './Okio';
import { BatteryIcon, CloseIcon, MicIcon, MissionIcon } from './icons';
import { candy, colors, fonts, radius, size, space } from '@/theme';
import { track } from '@/services/analytics';
import { buy, purchasesAvailable, restore, storePrices, type PlanId } from '@/services/purchases';

const plans: { id: PlanId; name: string; price: string; per: string; note?: string; badge?: string }[] = [
  { id: 'week', name: 'Semanal', price: '4,99 €', per: '/ semana', note: '3 días gratis', badge: 'El más elegido' },
  { id: 'month', name: 'Mensual', price: '12,99 €', per: '/ mes', note: 'Ahorras un 40 %' },
  { id: 'life', name: 'Para siempre', price: '69,99 €', per: 'un solo pago', note: 'Sin suscripción' },
];

const perks = [
  { icon: <BatteryIcon size={22} color={candy.lime.edge} />, title: 'Batería social sin límite', sub: 'Practica todo lo que quieras, sin esperar.' },
  { icon: <MicIcon size={22} color={candy.pink.top} />, title: 'Okio te escucha', sub: 'Dices la frase y te da feedback de tu voz.' },
  { icon: <MissionIcon size={22} color={candy.yellow.edge} />, title: 'Todos los mundos y misiones', sub: 'Más duelos con amigos y ropa exclusiva.' },
];

/**
 * Paywall after the taste lesson, following what converts in 2026 subscription data:
 * weekly first with a short trial (default), monthly and lifetime as alternatives,
 * an honest line saying exactly what is charged and when, the trial timeline with a reminder,
 * and an easy way out. Prices are placeholders until the App Store products exist.
 */
export function Paywall({ onDone }: { onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const [plan, setPlan] = useState<PlanId>('week');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [prices, setPrices] = useState<Partial<Record<PlanId, string>>>({});
  const live = purchasesAvailable();
  useEffect(() => {
    track('paywall_view');
    storePrices().then(setPrices).catch(() => {});
  }, []);

  const subscribe = async () => {
    if (!live) return onDone();
    setBusy(true);
    const r = await buy(plan);
    setBusy(false);
    if (r === 'ok') onDone();
    else if (r === 'error') setNote('No se ha podido completar. No se te ha cobrado nada.');
  };
  const skip = () => {
    track('paywall_skip', { plan });
    onDone();
  };
  const trial = plan === 'week';
  const cta = plan === 'week' ? 'Probar 3 días gratis' : plan === 'month' ? 'Suscribirme por 12,99 €' : 'Desbloquear para siempre';
  const honest =
    plan === 'week'
      ? 'Hoy no pagas nada. Si no cancelas, el día 3 se cobran 4,99 € y luego cada semana.'
      : plan === 'month'
        ? 'Se cobran 12,99 € hoy y cada mes. Cancelas cuando quieras en Ajustes.'
        : 'Un solo pago de 69,99 €. Nunca más te cobramos.';

  return (
    <View style={[s.screen, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.md }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar y seguir gratis" onPress={skip} hitSlop={12} style={s.close}>
        <CloseIcon size={26} color={colors.muted} />
      </Pressable>
      <ScrollView contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
        <View style={s.hero}>
          <Okio pose="head" size={104} />
          <OkioSays text="Con Plus no te quedas sin batería social. Yo sí, pero yo soy un pangolín." tail="left" style={{ flex: 1 }} />
        </View>
        <Text style={s.title}>Okio Plus</Text>
        <Text style={s.sub}>Habla con quien quieras, cuando quieras.</Text>

        <View style={s.perks}>
          {perks.map((p) => (
            <View key={p.title} style={s.perk}>
              <View style={s.perkIcon}>{p.icon}</View>
              <View style={{ flex: 1 }}>
                <Text style={s.perkTitle}>{p.title}</Text>
                <Text style={s.perkSub}>{p.sub}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ gap: space.sm }}>
          {plans.map((p) => {
            const on = plan === p.id;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setPlan(p.id);
                  track('paywall_plan', { plan: p.id });
                }}
                style={[s.plan, on && s.planOn]}
              >
                <View style={[s.radio, on && s.radioOn]}>{on ? <View style={s.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={s.planName}>{p.name}</Text>
                  {p.note ? <Text style={[s.planNote, p.id === 'week' && { color: candy.purple.top }]}>{p.note}</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={s.planPrice}>{prices[p.id] ?? p.price}</Text>
                  <Text style={s.planPer}>{p.per}</Text>
                </View>
                {p.badge ? (
                  <View style={s.badge}>
                    <Text style={s.badgeText}>{p.badge}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {trial ? (
          <View style={s.timeline}>
            {[
              ['Hoy', 'Todo desbloqueado. Gratis.'],
              ['Día 2', 'Te mandamos un aviso antes de cobrar.'],
              ['Día 3', 'Empieza tu plan semanal. Cancelas cuando quieras.'],
            ].map(([d, t], n) => (
              <View key={d} style={s.tlRow}>
                <View style={s.tlRail}>
                  <View style={[s.tlDot, n === 0 && { backgroundColor: candy.purple.top }]} />
                  {n < 2 ? <View style={s.tlLine} /> : null}
                </View>
                <View style={{ flex: 1, paddingBottom: n < 2 ? space.md : 0 }}>
                  <Text style={s.tlDay}>{d}</Text>
                  <Text style={s.tlText}>{t}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View style={s.bottom}>
        <Text style={s.honest}>{honest}</Text>
        {note ? <Text style={s.honest}>{note}</Text> : null}
        <Button label={busy ? 'Un momento…' : cta} colour="purple" onPress={subscribe} />
        <Pressable accessibilityRole="button" onPress={skip} style={s.free}>
          <Text style={s.freeText}>Seguir con la versión gratis</Text>
        </Pressable>
        <View style={s.legalRow}>
          <Pressable accessibilityRole="button" onPress={() => restore().then((ok) => (ok ? onDone() : setNote('No hemos encontrado compras anteriores.')))}>
            <Text style={s.legal}>Restaurar compras</Text>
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

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  close: { position: 'absolute', right: space.lg, top: space.xl + space.sm, zIndex: 2 },
  body: { paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.lg, gap: space.lg },
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingRight: space.xl },
  title: { fontFamily: fonts.displayBold, fontSize: size.xxl + 6, color: colors.ink, marginBottom: -space.md },
  sub: { fontFamily: fonts.body, fontSize: size.md, color: colors.muted },
  perks: { gap: space.md },
  perk: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  perkIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  perkTitle: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  perkSub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: space.md + 2,
    paddingHorizontal: space.lg,
    borderWidth: 2.5,
    borderColor: 'transparent',
  },
  planOn: { borderColor: candy.purple.top },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2.5, borderColor: colors.creamDeep, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: candy.purple.top },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: candy.purple.top },
  planName: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  planNote: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  planPrice: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  planPer: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  badge: { position: 'absolute', top: -11, right: space.lg, backgroundColor: candy.purple.top, borderRadius: radius.pill, paddingHorizontal: space.sm + 2, paddingVertical: 3 },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.white },
  timeline: { backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg },
  tlRow: { flexDirection: 'row', gap: space.md },
  tlRail: { alignItems: 'center', width: 14 },
  tlDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.creamDeep, marginTop: 3 },
  tlLine: { flex: 1, width: 3, backgroundColor: colors.creamDeep, marginTop: 2 },
  tlDay: { fontFamily: fonts.displayBold, fontSize: size.sm, color: colors.ink },
  tlText: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  bottom: { paddingHorizontal: space.lg, gap: space.xs },
  honest: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink, textAlign: 'center', marginBottom: space.xs },
  free: { alignItems: 'center', padding: space.sm },
  freeText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.muted },
  legalRow: { flexDirection: 'row', justifyContent: 'center', gap: space.xs },
  legal: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted, textAlign: 'center', lineHeight: size.xs * 1.5 },
});
