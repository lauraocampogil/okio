import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { BackIcon } from '@/components/icons';
import { useProgress, type Lang } from '@/state/store';
import { deleteAccount } from '@/services/supabase';
import { restore } from '@/services/purchases';
import { track } from '@/services/analytics';
import { candy, colors, fonts, radius, size, space } from '@/theme';

const langs: { id: Lang; name: string; ready: boolean }[] = [
  { id: 'es', name: 'Español', ready: true },
  { id: 'en', name: 'English', ready: false },
  { id: 'fr', name: 'Français', ready: false },
  { id: 'nl', name: 'Nederlands', ready: false },
];
const hours = [9, 13, 19, 22];

/** Settings, grouped like a real app: account, notifications, app, legal and progress. */
export default function Settings() {
  const insets = useSafeAreaInsets();
  const { p, setSettings, reset } = useProgress();
  const st = p.settings;
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const version = Constants.expoConfig?.version ?? '0.1.0';

  return (
    <View style={[s.screen, { paddingTop: insets.top + space.sm }]}>
      <View style={s.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Atrás" onPress={() => router.back()} hitSlop={12}>
          <BackIcon size={30} color={colors.tabOff} />
        </Pressable>
        <Text style={s.title}>Ajustes</Text>
        <View style={{ width: 30 }} />
      </View>
      <ScrollView contentContainerStyle={[s.body, { paddingBottom: insets.bottom + space.xxl }]} showsVerticalScrollIndicator={false}>
        <Group title="Cuenta">
          <Row label="Nombre" value={p.profile?.name ?? '—'} />
          <Row label="Guardar mi progreso" value="Pronto" sub="Con email o Apple, para no perder nada si cambias de móvil." />
          <Row label="Okio Plus" value="Versión gratis" />
        </Group>

        <Group title="Notificaciones">
          <Toggle label="Recordatorio diario" sub="Okio te escribe para practicar." on={st.reminders} onChange={(v) => setSettings({ reminders: v })} />
          {st.reminders ? (
            <View style={s.row}>
              <Text style={[s.label, { flex: 1 }]}>Hora</Text>
              <View style={s.chips}>
                {hours.map((h) => (
                  <Pressable key={h} accessibilityRole="radio" accessibilityState={{ selected: st.reminderHour === h }} onPress={() => setSettings({ reminderHour: h })} style={[s.chip, st.reminderHour === h && s.chipOn]}>
                    <Text style={[s.chipText, st.reminderHour === h && { color: colors.white }]}>{h}:00</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
          <Toggle label="Avisos de racha" sub="Si tu racha está a punto de romperse." on={st.streakAlerts} onChange={(v) => setSettings({ streakAlerts: v })} />
        </Group>

        <Group title="Idioma">
          {langs.map((l) => (
            <Pressable
              key={l.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: st.lang === l.id, disabled: !l.ready }}
              disabled={!l.ready}
              onPress={() => setSettings({ lang: l.id })}
              style={s.row}
            >
              <Text style={[s.label, { flex: 1 }, !l.ready && { color: colors.muted }]}>{l.name}</Text>
              {l.ready ? <View style={[s.radio, st.lang === l.id && s.radioOn]}>{st.lang === l.id ? <View style={s.radioDot} /> : null}</View> : <Text style={s.value}>Pronto</Text>}
            </Pressable>
          ))}
        </Group>

        <Group title="App">
          <Toggle label="Sonidos" on={st.sounds} onChange={(v) => setSettings({ sounds: v })} />
          <Toggle label="Vibración" on={st.haptics} onChange={(v) => setSettings({ haptics: v })} />
        </Group>

        <Group title="Privacidad">
          <Toggle label="Estadísticas anónimas" sub="Nos ayudan a saber qué funciona. Nunca lo que escribes." on={st.analytics} onChange={(v) => setSettings({ analytics: v })} />
          <Row label="Restaurar compras" chevron onPress={() => restore().then((ok) => setMsg(ok ? 'Okio Plus restaurado.' : 'No hay compras que restaurar.'))} />
        </Group>

        <Group title="Ayuda y legal">
          <Row label="Centro de ayuda" value="Pronto" />
          <Row label="Política de privacidad" chevron onPress={() => router.push('/legal/privacidad')} />
          <Row label="Términos de uso" chevron onPress={() => router.push('/legal/terminos')} />
        </Group>

        <Group title="Tu progreso">
          <Row label="Repetir la lectura de estilo" chevron onPress={() => router.push('/onboarding')} />
          <Row
            label={confirmReset ? '¿Seguro? Toca otra vez y se borra todo' : 'Empezar de cero'}
            danger
            onPress={() => {
              if (!confirmReset) return setConfirmReset(true);
              reset();
              setConfirmReset(false);
              router.replace('/onboarding');
            }}
          />
          <Row
            label={confirmDelete ? '¿Seguro? Se borran tu cuenta y tus datos para siempre' : 'Borrar mi cuenta y mis datos'}
            danger
            onPress={async () => {
              if (!confirmDelete) return setConfirmDelete(true);
              const ok = await deleteAccount();
              if (!ok) return setMsg('No se ha podido borrar ahora. Inténtalo con conexión.');
              track('account_deleted');
              reset();
              router.replace('/onboarding');
            }}
          />
        </Group>

        {msg ? <Text style={s.msg}>{msg}</Text> : null}
        <Text style={s.version}>Okio {version}</Text>
      </ScrollView>
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const items = (Array.isArray(children) ? children : [children]).filter(Boolean);
  return (
    <View style={{ gap: space.xs }}>
      <Text style={s.group}>{title}</Text>
      <View style={s.card}>
        {items.map((c, n) => (
          <View key={n}>
            {n > 0 ? <View style={s.divider} /> : null}
            {c}
          </View>
        ))}
      </View>
    </View>
  );
}

function Row({ label, value, sub, chevron, danger, onPress }: { label: string; value?: string; sub?: string; chevron?: boolean; danger?: boolean; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress} onPress={onPress} style={s.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[s.label, danger && { color: candy.pink.edge }]}>{label}</Text>
        {sub ? <Text style={s.sub}>{sub}</Text> : null}
      </View>
      {value ? <Text style={s.value}>{value}</Text> : null}
      {chevron ? <Text style={s.chev}>›</Text> : null}
    </Pressable>
  );
}

function Toggle({ label, sub, on, onChange }: { label: string; sub?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={s.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.label}>{label}</Text>
        {sub ? <Text style={s.sub}>{sub}</Text> : null}
      </View>
      <Switch value={on} onValueChange={onChange} trackColor={{ true: candy.purple.top, false: colors.creamDeep }} thumbColor={colors.white} {...({ activeThumbColor: colors.white } as object)} />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg, paddingBottom: space.md },
  title: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  body: { paddingHorizontal: space.lg, gap: space.lg },
  group: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8, paddingHorizontal: space.sm },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden' },
  divider: { height: 1, backgroundColor: colors.creamDeep, marginLeft: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 52 },
  label: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  sub: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  value: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  chev: { fontFamily: fonts.bodyBold, fontSize: size.lg, color: colors.tabOff },
  chips: { flexDirection: 'row', gap: space.xs },
  chip: { paddingHorizontal: space.sm + 2, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: colors.creamDeep },
  chipOn: { backgroundColor: candy.purple.top },
  chipText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2.5, borderColor: colors.creamDeep, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: candy.purple.top },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: candy.purple.top },
  msg: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink, textAlign: 'center' },
  version: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted, textAlign: 'center' },
});
