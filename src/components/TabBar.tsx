import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { OkioIcon } from './Okio';
import { candy, colors, offset, radius, space } from '@/theme';
import { MissionIcon, ProfileIcon, RouteIcon } from './icons';

type Route = { key: string; name: string };
type Props = {
  state: { index: number; routes: Route[] };
  emitter: { emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } };
  navigateToTab: (routeKey: string) => void;
};

const labels: Record<string, string> = { index: 'Camino', misiones: 'Misiones', okio: 'Okio', perfil: 'Tú' };

function Icon({ name, active }: { name: string; active: boolean }) {
  const c = active ? colors.ink : colors.tabOff;
  switch (name) {
    case 'index':
      return <RouteIcon size={28} color={c} />;
    case 'misiones':
      return <MissionIcon size={28} color={c} />;
    case 'okio':
      return (
        <View style={{ opacity: active ? 1 : 0.6 }}>
          <OkioIcon size={46} face={active ? 'happy' : 'bored'} />
        </View>
      );
    default:
      return <ProfileIcon size={28} color={c} />;
  }
}

/**
 * The floating pill nav: a light frosted-glass pill, almost full width, icons only;
 * the current tab sits on a white circle with its icon in ink (BitePal-like).
 */
export function TabBar({ state, emitter, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const barW = Math.min(width - space.lg * 2, 460);
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
      <View style={[styles.shadowWrap, { width: barW }]}>
        <View style={styles.bar}>
          {state.routes.map((route, i) => {
            const active = state.index === i;
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={labels[route.name] ?? route.name}
                style={[styles.item, active && styles.itemOn]}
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
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  shadowWrap: { paddingRight: offset.x, paddingBottom: offset.y },
  shadow: { position: 'absolute', left: offset.x, top: offset.y, right: 0, bottom: 0, borderRadius: radius.pill, backgroundColor: offset.colour },
  bar: { flexDirection: 'row', padding: space.xs + 2, gap: space.xs, borderRadius: radius.pill, backgroundColor: 'rgba(236,235,240,0.88)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)', boxShadow: '0px 8px 24px rgba(35,33,42,0.10)', backdropFilter: 'blur(16px)' } as object,
  itemOn: { backgroundColor: '#FFFFFF', boxShadow: '0px 2px 8px rgba(35,33,42,0.10)' } as object,
  item: { flex: 1, height: 62, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
