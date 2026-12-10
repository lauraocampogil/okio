import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackIcon } from '@/components/icons';
import { legal } from '@/data/legal';
import { colors, fonts, size, space } from '@/theme';

/** Privacy policy or terms of use, readable inside the app. */
export default function LegalScreen() {
  const insets = useSafeAreaInsets();
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const d = legal[doc === 'terminos' ? 'terminos' : 'privacidad'];
  return (
    <View style={[s.screen, { paddingTop: insets.top + space.sm }]}>
      <View style={s.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Atrás" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={12}>
          <BackIcon size={30} color={colors.tabOff} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={[s.body, { paddingBottom: insets.bottom + space.xxl }]}>
        <Text style={s.title}>{d.title}</Text>
        {d.sections.map((sec, n) => (
          <View key={n} style={{ gap: space.sm }}>
            <Text style={s.h}>
              {n + 1}. {sec.h}
            </Text>
            {sec.p.map((t, k) => (
              <Text key={k} style={s.p}>
                {t}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { paddingHorizontal: space.lg, paddingBottom: space.sm },
  body: { paddingHorizontal: space.xl, gap: space.xl },
  title: { fontFamily: fonts.displayBold, fontSize: size.xxl, color: colors.ink },
  h: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink },
  p: { fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.55 },
});
