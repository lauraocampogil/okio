import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { candy, colors, radius, space } from '@/theme';
import { MissionIcon, ProfileIcon, RouteIcon } from './icons';
import { Floating } from './ui';

const okioHead = require('../../assets/okio/head.png');

type Route = { key: string; name: string };
type Props = {
  state: { index: number; routes: Route[] };
  emitter: { emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
  navigateToTab: (routeKey: string) => void;
};

const labels: Record<string, string> = { index: 'Ruta', misiones: 'Misiones', okio: 'Okio', perfil: 'Perfil' };

/** Each tab's colour, and the pale version that sits behind it when it's the current tab. */
const tint: Record<string, { on: string; pale: string }> = {
  index: { on: candy.purple.top, pale: '#EEEAFF' },
  misiones: { on: candy.lime.edge, pale: '#EEF9D9' },
  okio: { on: candy.pink.top, pale: '#FFE9F2' },
  perfil: { on: candy.pink.top, pale: '#FFE9F2' },
};

function Icon({ name, active }: { name: string; active: boolean }) {
  const c = active ? (tint[name]?.on ?? colors.ink) : colors.tabOff;
  switch (name) {
    case 'index':
      return <RouteIcon size={30} color={c} />;
    case 'misiones':
      return <MissionIcon size={30} color={c} />;
    case 'okio':
      return <Image source={okioHead} style={{ width: 40, height: 37, opacity: active ? 1 : 0.5 }} resizeMode="contain" />;
    default:
      return <ProfileIcon size={30} color={c} />;
  }
}

/** Compact white floating pill nav. The current tab sits on a soft pill in its own colour. */
export function TabBar({ state, emitter, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
      <Floating style={styles.bar}>
        {state.routes.map((route, i) => {
          const active = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={labels[route.name] ?? route.name}
              style={[styles.item, active && { backgroundColor: tint[route.name]?.pale ?? colors.creamDeep }]}
              onPress={() => {
                const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!active && !e.defaultPrevented) {
                  Haptics.selectionAsync().catch(() => {});
                  navigateToTab(route.key);
                }
              }}
            >
              <Icon name={route.name} active={active} />
            </Pressable>
          );
        })}
      </Floating>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    padding: space.sm + 2,
    gap: space.xs,
  },
  item: { width: 64, height: 64, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
