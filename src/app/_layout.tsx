import { useCallback, useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { LaunchSplash } from '@/components/LaunchSplash';

import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Gabarito_700Bold, Gabarito_800ExtraBold } from '@expo-google-fonts/gabarito';
import { GochiHand_400Regular } from '@expo-google-fonts/gochi-hand';
import { Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Pressable, Text, View } from 'react-native';
import { ProgressProvider, useProgress } from '@/state/store';
import { initMonitoring, report } from '@/services/monitoring';
import { ensureUser } from '@/services/supabase';
import { identify, setAnalyticsEnabled, track } from '@/services/analytics';
import { initPurchases } from '@/services/purchases';
import { fonts, size, space } from '@/theme';

initMonitoring();

// keep the native splash (logo on orange) up until the fonts are in; LaunchSplash takes over from there
SplashScreen.preventAutoHideAsync().catch(() => {});

/** If a screen ever crashes, show a calm message and a way back instead of a blank app. */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  useEffect(() => report(error), [error]);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.xl, backgroundColor: colors.cream }}>
      <Text style={{ fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink, textAlign: 'center' }}>Me he hecho bola</Text>
      <Text style={{ fontFamily: fonts.body, fontSize: size.md, color: colors.muted, textAlign: 'center' }}>Algo ha fallado. Tu progreso está a salvo.</Text>
      <Pressable accessibilityRole="button" onPress={retry} style={{ backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: space.xl, paddingVertical: space.md }}>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.white }}>Volver a intentarlo</Text>
      </Pressable>
    </View>
  );
}

/** Starts the launch services once: anonymous account, analytics and purchases. All optional. */
function Services() {
  const { ready, p } = useProgress();
  useEffect(() => {
    if (!ready) return;
    setAnalyticsEnabled(p.settings.analytics);
  }, [ready, p.settings.analytics]);
  useEffect(() => {
    if (!ready) return;
    track('app_open');
    ensureUser()
      .then((uid) => {
        if (uid) identify(uid);
        initPurchases(uid);
      })
      .catch(() => {});
  }, [ready]);
  return null;
}
import { colors } from '@/theme';

/** Sends first-time users to onboarding, and everyone else to the app. */
function Gate() {
  const { ready, p } = useProgress();
  const segments = useSegments();
  useEffect(() => {
    if (!ready) return;
    const inOnboarding = segments[0] === 'onboarding';
    if (!p.onboarded && !inOnboarding) router.replace('/onboarding');
  }, [ready, p.onboarded, segments]);
  return null;
}

export default function RootLayout() {
  const [loaded] = useFonts({ Gabarito_700Bold, Gabarito_800ExtraBold, Inter_500Medium, Inter_600SemiBold, GochiHand_400Regular });
  const [launching, setLaunching] = useState(true);
  const launched = useCallback(() => setLaunching(false), []);
  if (!loaded) return null;
  return (
    <ProgressProvider>
      {/* On a wide web window the app stays phone-width in the middle; on a phone this changes nothing. */}
      <View style={{ flex: 1, backgroundColor: colors.creamDeep }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 440, alignSelf: 'center', overflow: 'hidden' }}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
            <Stack.Screen name="lesson/[id]" options={{ presentation: 'modal' }} />
            <Stack.Screen name="worlds" options={{ presentation: 'modal' }} />
            <Stack.Screen name="play/[id]" options={{ gestureEnabled: false }} />
            <Stack.Screen name="juego" options={{ gestureEnabled: false }} />
            <Stack.Screen name="practica/[id]" options={{ gestureEnabled: false }} />
            <Stack.Screen name="hablar" options={{ presentation: 'modal' }} />
            <Stack.Screen name="preparar" options={{ presentation: 'modal' }} />
            <Stack.Screen name="practicar" options={{ presentation: 'modal' }} />
            <Stack.Screen name="ajustes" />
            <Stack.Screen name="legal/[doc]" />
          </Stack>
          <Gate />
          <Services />
          {launching ? <LaunchSplash onDone={launched} /> : null}
        </View>
      </View>
    </ProgressProvider>
  );
}
