import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Fraunces_500Medium, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Figtree_500Medium, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { colors } from '@/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ Fraunces_500Medium, Fraunces_600SemiBold, Figtree_500Medium, Figtree_700Bold });
  if (!loaded) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="lesson/[id]" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
