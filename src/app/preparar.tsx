import { useState } from 'react';
import { useKeyboardHeight } from '@/hooks/useKeyboardHeight';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { OkioSays } from '@/components/Okio';
import { Button, Title } from '@/components/ui';
import { CloseIcon } from '@/components/icons';
import { PREP_KINDS, prepareReal, type PrepKind } from '@/data/realPrep';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/**
 * Prepare something real: you tell Okio about a conversation you have coming up (an interview,
 * a date, asking your boss for something) and he turns it into a rehearsal with tips.
 */
export default function Preparar() {
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<PrepKind | null>(null);
  const [situation, setSituation] = useState('');
  const [who, setWho] = useState('');
  const [goal, setGoal] = useState('');
  const ready = kind !== null && situation.trim().length > 3;

  const start = () => {
    if (!kind || !ready) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    prepareReal(kind, situation, goal, who);
    router.replace('/practica/propia');
  };

  const kb = useKeyboardHeight();

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, paddingBottom: kb }}>
      <View style={[s.head, { paddingTop: insets.top + space.md }]}>
        <Title>Preparar algo real</Title>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={s.close}>
          <CloseIcon size={24} color={colors.ink} />
        </Pressable>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets={false} contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: (kb ? space.lg : insets.bottom) + space.xxl }}>
        <OkioSays text="Cuéntame qué tienes por delante. Lo ensayamos aquí, que aquí no pasa nada si sale mal." />

        <View style={s.block}>
          <Text style={s.label}>¿Qué es?</Text>
          <View style={s.chips}>
            {PREP_KINDS.map((k) => {
              const on = kind === k.id;
              return (
                <Pressable key={k.id} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityHint={k.hint} onPress={() => setKind(k.id)} style={[s.chip, on && s.chipOn]}>
                  <Text style={[s.chipText, on && s.chipTextOn]}>{k.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={s.block}>
          <Text style={s.label}>Cuéntame la situación</Text>
          <TextInput
            accessibilityLabel="La situación"
            value={situation}
            onChangeText={setSituation}
            placeholder="Ej.: entrevista el jueves para diseñadora en una agencia pequeña"
            placeholderTextColor={colors.muted}
            multiline
            style={[s.input, { minHeight: 92 }]}
          />
        </View>

        <View style={s.block}>
          <Text style={s.label}>¿Con quién? <Text style={s.optional}>(opcional)</Text></Text>
          <TextInput accessibilityLabel="Con quién" value={who} onChangeText={setWho} placeholder="Ej.: Lucía, la directora creativa" placeholderTextColor={colors.muted} style={s.input} />
        </View>

        <View style={s.block}>
          <Text style={s.label}>¿Qué quieres conseguir? <Text style={s.optional}>(opcional)</Text></Text>
          <TextInput accessibilityLabel="Qué quieres conseguir" value={goal} onChangeText={setGoal} placeholder="Ej.: que me vean segura y hablar de mis proyectos" placeholderTextColor={colors.muted} style={s.input} />
        </View>

        <Button label="Empezar el ensayo" colour={ready ? 'orange' : 'cream'} onPress={start} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  block: { gap: space.sm },
  label: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  optional: { fontFamily: fonts.body, color: colors.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { borderRadius: radius.pill, paddingHorizontal: space.md, minHeight: 44, justifyContent: 'center', backgroundColor: colors.card },
  chipOn: { backgroundColor: colors.ink },
  chipText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  chipTextOn: { color: '#FFFFFF' },
  input: { backgroundColor: colors.card, borderRadius: radius.lg, paddingHorizontal: space.md, paddingVertical: space.md, fontFamily: fonts.body, fontSize: size.md, color: colors.ink, textAlignVertical: 'top' },
});
