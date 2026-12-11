import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { OkioIcon } from './Okio';
import { candy, colors, fonts, space } from '@/theme';
import { MissionIcon, ProfileIcon, RouteIcon } from './icons';


type Route = { key: string; name: string };
type Props = {
  state: { index: number; routes: Route[] };
  emitter: { emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
  navigateToTab: (routeKey: string) => void;
};

const labels: Record<string, string> = { index: 'Camino', misiones: 'Misiones', okio: 'Okio', perfil: 'Tú' };

function Icon({ name, active }: { name: string; active: boolean }) {
  const c = active ? candy.purple.top : colors.tabOff;
  switch (name) {
    case 'index':
      return <RouteIcon size={26} color={c} />;
    case 'misiones':
      return <MissionIcon size={26} color={c} />;
    case 'okio':
      return (
        <View style={{ opacity: active ? 1 : 0.6, marginVertical: -4 }}>
          <OkioIcon size={34} face={active ? 'happy' : 'bored'} />
        </View>
      );
    default:
      return <ProfileIcon size={26} color={c} />;
  }
}

/** iOS-style tab bar: full width, stuck to the bottom, white with a hairline on top, icon and name. */
export function TabBar({ state, emitter, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.md) }]}>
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
            <Text style={[styles.label, active && { color: candy.purple.top }]}>{labels[route.name] ?? route.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    paddingTop: space.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E7E2DA',
  },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  label: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.tabOff },
});
