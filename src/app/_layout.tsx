import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Sora_500Medium, Sora_600SemiBold } from '@expo-google-fonts/sora';
import { Figtree_500Medium, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { colors } from '@/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ Sora_500Medium, Sora_600SemiBold, Figtree_500Medium, Figtree_700Bold });
  if (!loaded) return null;
  return (
    // On a wide web window the app stays phone-width in the middle; on a phone this changes nothing.
    <View style={{ flex: 1, backgroundColor: colors.creamDeep }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 440, alignSelf: 'center', overflow: 'hidden' }}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="lesson/[id]" options={{ presentation: 'modal' }} />
        </Stack>
      </View>
    </View>
  );
}
