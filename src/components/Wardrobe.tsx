import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Okio, OkioSays } from './Okio';
import { Button } from './ui';
import { CloseIcon, CoinIcon } from './icons';
import { outfits, type Item } from '@/data/shop';
import { useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

const WOOD = '#C98B4E';
const WOOD_DARK = '#A86B35';
const INSIDE = '#FBEBD7';

const tabs: { id: 'all' | Item['slot']; label: string }[] = [
  { id: 'all', label: 'Todo' },
  { id: 'head', label: 'Cabeza' },
  { id: 'eyes', label: 'Ojos' },
  { id: 'neck', label: 'Cuello' },
];

/** The item on its own, for the shelves. */
export function ItemIcon({ id, size: s = 52 }: { id: string; size?: number }) {
  return (
    <Svg width={s} height={s} viewBox="0 0 52 52">
      {id === 'gorro' && (
        <>
          <Path d="M12 44L26 6l14 38z" fill="#7C5CFF" />
          <Path d="M17 30h18" stroke="#FFD23F" strokeWidth={4} />
          <Circle cx={26} cy={6} r={5} fill="#FF5FA2" />
        </>
      )}
      {id === 'gafas' && (
        <>
          <Rect x={4} y={18} width={19} height={15} rx={6} fill="#1E1530" />
          <Rect x={29} y={18} width={19} height={15} rx={6} fill="#1E1530" />
          <Path d="M23 23q3-3 6 0" stroke="#1E1530" strokeWidth={3} fill="none" />
          <Path d="M8 22l4-2M33 22l4-2" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={2.4} strokeLinecap="round" />
        </>
      )}
      {id === 'lazo' && (
        <>
          <Path d="M26 26L8 14v24z" fill="#7C5CFF" />
          <Path d="M26 26l18-12v24z" fill="#7C5CFF" />
          <Circle cx={26} cy={26} r={6} fill="#5A3BD9" />
        </>
      )}
      {id === 'bufanda' && (
        <>
          <Ellipse cx={26} cy={18} rx={20} ry={8} fill="#FF5FA2" />
          <Rect x={30} y={18} width={10} height={28} rx={4} fill="#FF5FA2" />
          <Path d="M32 40h6M32 34h6" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={2.4} />
        </>
      )}
      {id === 'corona' && (
        <>
          <Path d="M6 40V16l10 10 10-16 10 16 10-10v24z" fill="#FFD23F" />
          <Rect x={6} y={36} width={40} height={6} rx={2} fill="#D9A400" />
          <Circle cx={26} cy={28} r={4} fill="#FF5FA2" />
        </>
      )}
    </Svg>
  );
}

/**
 * Okio's wardrobe: a wooden closet. Tap something to try it on him (free),
 * then buy it or wear it. One item per slot is worn at a time.
 */
export function Wardrobe({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { p, buy, wear } = useProgress();
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('all');
  const [trying, setTrying] = useState<string | null>(p.wearing);
  const [line, setLine] = useState<string | null>(null);
  const item = outfits.find((o) => o.id === trying);
  const owned = item ? p.owned.includes(item.id) : false;
  const on = item ? p.wearing === item.id : false;
  const list = outfits.filter((o) => tab === 'all' || o.slot === tab);
  const rows: Item[][] = [];
  for (let i = 0; i < list.length; i += 3) rows.push(list.slice(i, i + 3));

  const act = () => {
    if (!item) return;
    if (!owned) {
      if (buy(item.id, item.price)) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        wear(item.id);
        setLine(`Mío. ${item.okio}`);
      } else setLine(`Te faltan ${item.price - p.coins} monedas. Las misiones dan monedas, por cierto.`);
    } else if (on) {
      wear(null);
      setLine('Sin nada. Solo escamas.');
    } else {
      wear(item.id);
      setLine(item.okio);
    }
  };

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <View style={[s.screen, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.md }]}>
        <View style={s.top}>
          <Text style={s.title}>Armario</Text>
          <View style={s.coins}>
            <CoinIcon size={18} />
            <Text style={s.coinsText}>{p.coins}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar armario" onPress={onClose} hitSlop={12}>
            <CloseIcon size={26} color={colors.tabOff} />
          </Pressable>
        </View>

        {/* the closet: wooden frame, open doors, Okio trying things on in the middle */}
        <View style={s.closet}>
          <View style={[s.door, { left: -6, transform: [{ skewY: '-6deg' }] }]} />
          <View style={[s.door, { right: -6, transform: [{ skewY: '6deg' }] }]} />
          <View style={s.inside}>
            <View style={s.rail} />
            <OkioSays text={line ?? (item ? item.name : 'Elige algo. Pruébamelo gratis.')} tail="bottom" style={s.says} />
            <Okio pose="wave" size={150} wearing={trying} />
            <View style={s.mirrorFloor} />
          </View>
        </View>

        <View style={s.tabs}>
          {tabs.map((t) => (
            <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: tab === t.id }} onPress={() => setTab(t.id)} style={[s.tab, tab === t.id && s.tabOn]}>
              <Text style={[s.tabText, tab === t.id && { color: colors.white }]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={s.shelves} showsVerticalScrollIndicator={false}>
          {rows.map((row, n) => (
            <View key={n}>
              <View style={s.shelfRow}>
                {row.map((o) => {
                  const mine = p.owned.includes(o.id);
                  const sel = trying === o.id;
                  return (
                    <Pressable
                      key={o.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${o.name}, ${mine ? 'tuyo' : `${o.price} monedas`}`}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setTrying(sel ? p.wearing : o.id);
                        setLine(null);
                      }}
                      style={[s.slot, sel && s.slotOn]}
                    >
                      <ItemIcon id={o.id} />
                      {p.wearing === o.id ? (
                        <Text style={s.tag}>Puesto</Text>
                      ) : mine ? (
                        <Text style={s.tag}>Tuyo</Text>
                      ) : (
                        <View style={s.price}>
                          <CoinIcon size={13} />
                          <Text style={s.priceText}>{o.price}</Text>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
              <View style={s.shelf} />
            </View>
          ))}
        </ScrollView>

        {item ? (
          <Button
            label={!owned ? `Comprar · ${item.price} monedas` : on ? 'Quitármelo' : 'Ponérmelo'}
            colour={!owned && p.coins < item.price ? 'locked' : 'purple'}
            onPress={act}
            style={{ marginHorizontal: space.lg }}
          />
        ) : null}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream, gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg },
  title: { flex: 1, fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  coins: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.white, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6 },
  coinsText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  closet: { marginHorizontal: space.xl, height: 290, backgroundColor: WOOD, borderRadius: 26, padding: 10 },
  door: { position: 'absolute', top: 14, bottom: 14, width: 26, backgroundColor: WOOD_DARK, borderRadius: 10 },
  inside: { flex: 1, backgroundColor: INSIDE, borderRadius: 18, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', paddingBottom: 14 },
  rail: { position: 'absolute', top: 16, left: 16, right: 16, height: 6, borderRadius: 3, backgroundColor: WOOD_DARK },
  says: { maxWidth: 240, marginBottom: space.xs },
  mirrorFloor: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 22, backgroundColor: '#F2D6B3' },
  tabs: { flexDirection: 'row', gap: space.xs, paddingHorizontal: space.lg },
  tab: { paddingHorizontal: space.md, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.white },
  tabOn: { backgroundColor: colors.ink },
  tabText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  shelves: { paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.md },
  shelfRow: { flexDirection: 'row', gap: space.md, paddingHorizontal: space.sm },
  slot: { flex: 1, maxWidth: '31%', alignItems: 'center', gap: 4, paddingVertical: space.sm, borderRadius: radius.md, borderWidth: 2.5, borderColor: 'transparent' },
  slotOn: { borderColor: candy.purple.top, backgroundColor: colors.white },
  shelf: { height: 10, borderRadius: 5, backgroundColor: WOOD, marginTop: 2 },
  tag: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.purple.top },
  price: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  priceText: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.ink },
});
