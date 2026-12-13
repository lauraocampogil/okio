import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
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
  const c = active ? candy.orange.top : colors.tabOff;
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
 * the current tab sits on a white circle with its icon in Okio orange.
 */
export function TabBar({ state, emitter, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const total = Math.min(width - space.lg * 2, 460);
  const plus = 74;
  const barW = total - plus - space.sm;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
      <View style={styles.row}>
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
      {/* talk for real: practise with Okio, prepare something real, (soon) another person */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Hablar: practicar una conversación"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          router.push('/hablar');
        }}
        style={({ pressed }) => [styles.plus, { width: plus, height: plus, borderRadius: plus / 2 }, pressed && { transform: [{ scale: 0.96 }] }]}
      >
        <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round">
          <Path d="M12 5v14M5 12h14" />
        </Svg>
      </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  plus: { backgroundColor: candy.orange.top, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 8px 24px rgba(35,33,42,0.10)' } as object,
  shadowWrap: { paddingRight: offset.x, paddingBottom: offset.y },
  shadow: { position: 'absolute', left: offset.x, top: offset.y, right: 0, bottom: 0, borderRadius: radius.pill, backgroundColor: offset.colour },
  bar: { flexDirection: 'row', padding: space.xs + 2, gap: space.xs, borderRadius: radius.pill, backgroundColor: 'rgba(236,235,240,0.88)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)', boxShadow: '0px 8px 24px rgba(35,33,42,0.10)', backdropFilter: 'blur(16px)' } as object,
  itemOn: { backgroundColor: '#FFFFFF', boxShadow: '0px 2px 8px rgba(35,33,42,0.10)' } as object,
  item: { flex: 1, height: 62, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
