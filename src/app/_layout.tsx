import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Sora_500Medium, Sora_600SemiBold } from '@expo-google-fonts/sora';
import { Figtree_500Medium, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { backdrop, colors } from '@/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ Sora_500Medium, Sora_600SemiBold, Figtree_500Medium, Figtree_700Bold });
  if (!loaded) return null;
  return (
    // On a wide web window the app stays phone-width in the middle; on a phone this changes nothing.
    <View style={{ flex: 1, backgroundColor: colors.bgDeep }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 440, alignSelf: 'center', overflow: 'hidden' }}>
        {/* the pastel gradient every screen floats on */}
        <LinearGradient colors={backdrop} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="lesson/[id]" options={{ presentation: 'modal' }} />
        </Stack>
      </View>
    </View>
  );
}
