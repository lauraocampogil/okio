import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { MicIcon } from './icons';
import { candy, colors, fonts, size, space } from '@/theme';

type Phase = 'idle' | 'listening' | 'heard' | 'denied';
const BARS = 5;

/**
 * Tap to talk, tap again to stop. Records with the microphone and shows your voice level live,
 * so saying the line out loud feels real. Okio doesn't understand the words yet (that's the
 * Plus voice feedback, later); here we only check that you actually spoke.
 */
export function MicButton({ onHeard }: { onHeard: () => void }) {
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const state = useAudioRecorderState(recorder, 90);
  const [phase, setPhase] = useState<Phase>('idle');
  const loudest = useRef(-160);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (phase !== 'listening') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [phase, pulse]);

  const level = phase === 'listening' && typeof state.metering === 'number' ? Math.max(0, Math.min(1, (state.metering + 55) / 45)) : 0;
  if (phase === 'listening' && typeof state.metering === 'number') loudest.current = Math.max(loudest.current, state.metering);

  const start = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) return setPhase('denied');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      loudest.current = -160;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      setPhase('listening');
    } catch {
      setPhase('denied');
    }
  };

  const stop = async () => {
    try {
      await recorder.stop();
    } catch {}
    await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    // if metering isn't available on this device, trust the person
    const spoke = loudest.current > -45 || loudest.current === -160;
    if (spoke) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setPhase('heard');
      setTimeout(onHeard, 700);
    } else {
      setPhase('idle');
    }
  };

  const label =
    phase === 'listening' ? 'Te escucho… toca para parar' : phase === 'heard' ? 'Te he oído' : phase === 'denied' ? 'Sin micro. Activa el permiso o sigue abajo.' : 'Toca y dilo';
  const active = phase === 'listening';
  const bg = phase === 'heard' ? candy.lime.top : active ? candy.pink.top : colors.white;

  return (
    <View style={s.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={active ? 'Parar de grabar' : 'Grabar la frase'}
        onPress={() => (active ? stop() : phase === 'idle' || phase === 'denied' ? start() : null)}
        style={s.hit}
      >
        {active ? (
          <Animated.View
            pointerEvents="none"
            style={[s.ring, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] }) }] }]}
          />
        ) : null}
        <View style={[s.button, { backgroundColor: bg }]}>
          <MicIcon size={38} color={active || phase === 'heard' ? colors.white : candy.pink.top} />
        </View>
      </Pressable>
      <View style={s.bars}>
        {Array.from({ length: BARS }, (_, n) => {
          const shape = [0.5, 0.8, 1, 0.8, 0.5][n];
          return <View key={n} style={[s.bar, { height: 6 + 26 * level * shape, opacity: active ? 1 : 0.35 }]} />;
        })}
      </View>
      <Text style={s.label}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.sm },
  hit: { width: 104, height: 104, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 88, height: 88, borderRadius: 44, backgroundColor: candy.pink.top },
  button: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 8px 20px rgba(30, 21, 48, 0.12)' },
  bars: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 34 },
  bar: { width: 6, borderRadius: 3, backgroundColor: candy.pink.top },
  label: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.muted },
});
