import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Body, Title } from './ui';
import { colors, space } from '@/theme';

/** Placeholder for tabs that come in the next phase, in Okio's voice. */
export function ComingSoon({ title, line, image }: { title: string; line: string; image: ImageSourcePropType }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.xxl }]}>
      <Image source={image} style={styles.img} resizeMode="contain" />
      <Title style={styles.center}>{title}</Title>
      <Body style={styles.center}>{line}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'transparent', alignItems: 'center', paddingHorizontal: space.xl, gap: space.md },
  img: { width: 180, height: 200 },
  center: { textAlign: 'center' },
});
