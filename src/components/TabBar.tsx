import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { glow, colors, radius, space } from '@/theme';
import { MissionIcon, ProfileIcon, RouteIcon } from './icons';

const okioHead = require('../../assets/okio/head.png');

type Route = { key: string; name: string };
type Props = {
  state: { index: number; routes: Route[] };
  emitter: { emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
  navigateToTab: (routeKey: string) => void;
};

const labels: Record<string, string> = { index: 'Ruta', misiones: 'Misiones', okio: 'Okio', perfil: 'Perfil' };

function Icon({ name, active }: { name: string; active: boolean }) {
  switch (name) {
    case 'index':
      return <RouteIcon color={active ? glow.lilac : colors.tabOff} />;
    case 'misiones':
      return <MissionIcon color={active ? glow.mint : colors.tabOff} />;
    case 'okio':
      return <Image source={okioHead} style={{ width: 36, height: 32, opacity: active ? 1 : 0.55 }} resizeMode="contain" />;
    default:
      return <ProfileIcon color={active ? glow.pink : colors.tabOff} />;
  }
}

/** Black pill nav with soft, chunky icons. The active tab gets a dot. */
export function TabBar({ state, emitter, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, i) => {
          const active = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={labels[route.name] ?? route.name}
              style={styles.item}
              onPress={() => {
                const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!active && !e.defaultPrevented) {
                  Haptics.selectionAsync().catch(() => {});
                  navigateToTab(route.key);
                }
              }}
            >
              <Icon name={route.name} active={active} />
              <View style={[styles.dot, { opacity: active ? 1 : 0 }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderWidth: 1,
    borderColor: colors.glassLine,
    boxShadow: '0px 10px 40px rgba(122, 104, 184, 0.28)',
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    gap: space.lg,
  },
  item: { width: 56, alignItems: 'center', gap: space.xs },
  dot: { width: 6, height: 6, borderRadius: radius.pill, backgroundColor: colors.text },
});
