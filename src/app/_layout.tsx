import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Sora_500Medium, Sora_600SemiBold } from '@expo-google-fonts/sora';
import { Figtree_500Medium, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { ProgressProvider, useProgress } from '@/state/store';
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
  const [loaded] = useFonts({ Sora_500Medium, Sora_600SemiBold, Figtree_500Medium, Figtree_700Bold });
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
            <Stack.Screen name="ajustes" />
          </Stack>
          <Gate />
        </View>
      </View>
    </ProgressProvider>
  );
}
