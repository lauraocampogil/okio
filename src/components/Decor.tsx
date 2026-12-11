import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Button } from './ui';
import { CloseIcon, CoinIcon } from './icons';
import { useProgress, type DecorSlot } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/**
 * Okio's house: the room and everything you can put in it.
 * Drawn flat with a darker outline in each object's own colour, like Okio himself.
 * The room is 390×430; each spot has a fixed place so things never overlap Okio.
 */

export type DecorItem = { id: string; slot: DecorSlot; name: string; price: number; okio: string };

export const DECOR: DecorItem[] = [
  { id: 'ventana-dia', slot: 'window', name: 'Ventana de día', price: 0, okio: 'Luz natural. Peligroso, pero bonito.' },
  { id: 'ventana-noche', slot: 'window', name: 'Ventana de noche', price: 60, okio: 'De noche nadie me saluda. Perfecto.' },
  { id: 'ventana-cortinas', slot: 'window', name: 'Cortinas', price: 80, okio: 'Para cuando no quiero ver el mundo.' },
  { id: 'cuadro', slot: 'wall', name: 'Cuadro de hormiga', price: 50, okio: 'Arte. Y comida. Las dos cosas.' },
  { id: 'reloj', slot: 'wall', name: 'Reloj', price: 40, okio: 'Para saber cuánto llevo escondido.' },
  { id: 'estante', slot: 'wall', name: 'Estante con plantas', price: 90, okio: 'Plantas. No hablan. Me encantan.' },
  { id: 'lampara', slot: 'left', name: 'Lámpara', price: 0, okio: 'Luz suave. Para pensar en lo que no dije.' },
  { id: 'planta', slot: 'left', name: 'Monstera', price: 70, okio: 'Crece sin que nadie la mire. Inspiración.' },
  { id: 'libros', slot: 'left', name: 'Pila de libros', price: 60, okio: 'Libros de cómo hablar con gente. Sin abrir.' },
  { id: 'puf', slot: 'right', name: 'Puf', price: 90, okio: 'Me hundo aquí y desaparezco. Ideal.' },
  { id: 'cactus', slot: 'right', name: 'Cactus', price: 40, okio: 'Pincha. Como yo cuando me asusto.' },
  { id: 'cesta', slot: 'right', name: 'Cesta para dormir', price: 120, okio: 'Mi cama. Me hago bola dentro. Gloria.' },
  { id: 'alfombra-tinta', slot: 'rug', name: 'Alfombra tinta', price: 0, okio: 'Clásica.' },
  { id: 'alfombra-naranja', slot: 'rug', name: 'Alfombra naranja', price: 50, okio: 'Combina conmigo. Obvio.' },
  { id: 'alfombra-salvia', slot: 'rug', name: 'Alfombra salvia', price: 50, okio: 'Verde. Como la sabana, pero sin gente.' },
];

const DEFAULTS: Record<DecorSlot, string | undefined> = { window: 'ventana-dia', left: 'lampara', rug: 'alfombra-tinta', wall: undefined, right: undefined };
const ORANGE = '#FF7A3D';
const ORANGE_D = '#E0561D';
const INK = '#2A2140';
const SAGE = '#8FA36B';
const SAGE_D = '#6E8452';
const WOOD = '#C98B4E';
const WOOD_D = '#A86B35';
const SW = 3;

/** One object, drawn in room coordinates. */
function Thing({ id }: { id: string }) {
  switch (id) {
    case 'ventana-dia':
    case 'ventana-noche':
    case 'ventana-cortinas': {
      const night = id === 'ventana-noche';
      return (
        <G>
          <Rect x={232} y={110} width={120} height={110} rx={18} fill={night ? '#3A3B7A' : '#9FD3FF'} stroke="#E8D6C2" strokeWidth={6} />
          {night ? (
            <>
              <Circle cx={318} cy={140} r={13} fill="#FFF1C2" />
              <Circle cx={324} cy={136} r={11} fill="#3A3B7A" />
              <Circle cx={255} cy={135} r={2} fill="#FFF1C2" />
              <Circle cx={280} cy={150} r={1.6} fill="#FFF1C2" />
              <Circle cx={340} cy={170} r={1.8} fill="#FFF1C2" />
            </>
          ) : (
            <Circle cx={318} cy={140} r={14} fill="#FFD23F" />
          )}
          <Path d="M235 190 Q262 168 292 186 T349 182 L349 217 L235 217 Z" fill={night ? '#5E6B3E' : '#B6CF7A'} />
          <Rect x={288} y={110} width={6} height={110} fill="#E8D6C2" />
          <Rect x={232} y={162} width={120} height={6} fill="#E8D6C2" />
          {id === 'ventana-cortinas' ? (
            <>
              <Path d="M222 100 h40 q-6 60 6 130 h-46 z" fill={ORANGE} stroke={ORANGE_D} strokeWidth={SW} strokeLinejoin="round" />
              <Path d="M362 100 h-40 q6 60 -6 130 h46 z" fill={ORANGE} stroke={ORANGE_D} strokeWidth={SW} strokeLinejoin="round" />
              <Rect x={214} y={94} width={156} height={10} rx={5} fill={WOOD} stroke={WOOD_D} strokeWidth={2} />
            </>
          ) : null}
        </G>
      );
    }
    case 'cuadro':
      return (
        <G>
          <Rect x={84} y={96} width={78} height={64} rx={8} fill="#FFF4EC" stroke={WOOD_D} strokeWidth={6} />
          <Ellipse cx={112} cy={130} rx={9} ry={7} fill={INK} />
          <Ellipse cx={126} cy={128} rx={7} ry={6} fill={INK} />
          <Circle cx={137} cy={124} r={6} fill={INK} />
          <Path d="M108 136 l-6 8 M116 136 l0 9 M124 134 l6 8 M140 119 l5 -7 M136 118 l-2 -8" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        </G>
      );
    case 'reloj':
      return (
        <G>
          <Circle cx={122} cy={128} r={30} fill="#FFF4EC" stroke={ORANGE_D} strokeWidth={6} />
          <Path d="M122 128 v-16 M122 128 l11 7" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <Circle cx={122} cy={128} r={3} fill={INK} />
        </G>
      );
    case 'estante':
      return (
        <G>
          <Rect x={70} y={150} width={110} height={10} rx={4} fill={WOOD} stroke={WOOD_D} strokeWidth={2} />
          <Path d="M86 150 l4 -22 h20 l4 22z" fill={ORANGE} stroke={ORANGE_D} strokeWidth={SW} strokeLinejoin="round" />
          <Path d="M100 128 q-14 -16 -4 -26 q6 10 4 26 q4 -18 16 -20 q-2 14 -16 20" fill={SAGE} stroke={SAGE_D} strokeWidth={2} />
          <Rect x={136} y={132} width={26} height={18} rx={5} fill="#FFF4EC" stroke="#D9BFA6" strokeWidth={2} />
          <Path d="M149 132 q-8 -12 -2 -20 q8 8 2 20" fill={SAGE} stroke={SAGE_D} strokeWidth={2} />
        </G>
      );
    case 'lampara':
      return (
        <G>
          <Rect x={44} y={210} width={6} height={126} rx={3} fill="#7A6F8F" />
          <Ellipse cx={47} cy={338} rx={18} ry={5} fill="#7A6F8F" />
          <Path d="M22 210 L72 210 L60 172 L34 172 Z" fill={ORANGE} stroke={ORANGE_D} strokeWidth={SW} strokeLinejoin="round" />
        </G>
      );
    case 'planta':
      return (
        <G>
          <Path d="M30 300 h44 l-6 44 h-32z" fill={ORANGE} stroke={ORANGE_D} strokeWidth={SW} strokeLinejoin="round" />
          <Path d="M52 300 C30 280 20 250 34 236 C46 252 50 276 52 300 C54 270 64 246 80 238 C88 258 72 286 52 300 C48 272 40 226 54 206 C66 226 60 270 52 300Z" fill={SAGE} stroke={SAGE_D} strokeWidth={SW} strokeLinejoin="round" />
        </G>
      );
    case 'libros':
      return (
        <G>
          <Rect x={20} y={318} width={74} height={18} rx={4} fill={SAGE} stroke={SAGE_D} strokeWidth={SW} />
          <Rect x={26} y={300} width={64} height={18} rx={4} fill={ORANGE} stroke={ORANGE_D} strokeWidth={SW} />
          <Rect x={22} y={282} width={70} height={18} rx={4} fill="#FFF4EC" stroke="#D9BFA6" strokeWidth={SW} />
          <Ellipse cx={58} cy={276} rx={12} ry={6} fill={INK} opacity={0.85} />
        </G>
      );
    case 'puf':
      return (
        <G>
          <Path d="M296 344 C286 312 304 290 336 290 C368 290 384 314 376 344 Z" fill={ORANGE} stroke={ORANGE_D} strokeWidth={SW} strokeLinejoin="round" />
          <Path d="M306 312 C320 304 352 304 366 314" stroke="#FFB089" strokeWidth={4} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'cactus':
      return (
        <G>
          <Path d="M324 310 h40 l-5 34 h-30z" fill={WOOD} stroke={WOOD_D} strokeWidth={SW} strokeLinejoin="round" />
          <Path d="M336 310 V258 q8 -10 16 0 V310 Z M352 282 h8 q6 0 6 -6 v-12 q-4 -5 -8 0 v8 h-6 Z M336 290 h-8 q-6 0 -6 -6 v-10 q4 -5 8 0 v6 h6Z" fill={SAGE} stroke={SAGE_D} strokeWidth={SW} strokeLinejoin="round" />
        </G>
      );
    case 'cesta':
      return (
        <G>
          <Ellipse cx={334} cy={326} rx={46} ry={14} fill="#FFF4EC" stroke="#D9BFA6" strokeWidth={SW} />
          <Path d="M288 326 q4 22 46 22 q42 0 46 -22" fill={WOOD} stroke={WOOD_D} strokeWidth={SW} strokeLinejoin="round" />
          <Path d="M300 336 h68 M306 344 h56" stroke={WOOD_D} strokeWidth={2} strokeLinecap="round" />
        </G>
      );
    case 'alfombra-tinta':
    case 'alfombra-naranja':
    case 'alfombra-salvia': {
      const [a, b] = id === 'alfombra-naranja' ? [ORANGE, '#FFB089'] : id === 'alfombra-salvia' ? [SAGE, '#B6C48F'] : [INK, '#3A3054'];
      return (
        <G>
          <Ellipse cx={195} cy={382} rx={140} ry={28} fill={a} />
          <Ellipse cx={195} cy={382} rx={104} ry={18} fill={b} />
        </G>
      );
    }
    default:
      return null;
  }
}

/** The room behind Okio, with whatever is placed in each spot. */
export function Room({ decor }: { decor: Partial<Record<DecorSlot, string>> }) {
  const pick = (slot: DecorSlot) => decor[slot] ?? DEFAULTS[slot];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 390 430" preserveAspectRatio="xMidYMax slice" style={StyleSheet.absoluteFill}>
      <Rect x={0} y={0} width={390} height={430} fill="#FFE9D2" />
      <Rect x={0} y={330} width={390} height={100} fill="#F2C9A0" />
      <Rect x={0} y={326} width={390} height={8} fill="#E3B386" />
      {(['window', 'wall', 'rug', 'left', 'right'] as DecorSlot[]).map((slot) => {
        const id = pick(slot);
        return id ? <Thing key={slot} id={id} /> : null;
      })}
    </Svg>
  );
}

/** A small framed preview of one item for the shop shelves. */
function Preview({ id }: { id: string }) {
  const box: Record<DecorSlot, string> = { window: '210 90 170 150', wall: '60 86 130 90', left: '10 160 100 190', right: '276 240 114 116', rug: '50 348 290 64' };
  const item = DECOR.find((d) => d.id === id)!;
  return (
    <Svg width={76} height={64} viewBox={box[item.slot]}>
      <Thing id={id} />
    </Svg>
  );
}

const SLOTS: { id: DecorSlot; label: string }[] = [
  { id: 'wall', label: 'Pared' },
  { id: 'window', label: 'Ventana' },
  { id: 'left', label: 'Izquierda' },
  { id: 'right', label: 'Derecha' },
  { id: 'rug', label: 'Alfombra' },
];

/** The decor shop: pick a spot, then buy or place what goes there. Okio comments on each thing. */
export function DecorSheet({ onClose, onSay }: { onClose: () => void; onSay: (t: string) => void }) {
  const insets = useSafeAreaInsets();
  const { p, buyDecor, placeDecor } = useProgress();
  const [slot, setSlot] = useState<DecorSlot>('wall');
  const owned = (id: string) => DECOR.find((d) => d.id === id)?.price === 0 || p.decorOwned.includes(id);
  const placed = (id: string) => (p.decor[slot] ?? DEFAULTS[slot]) === id;
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
          <View style={styles.head}>
            <Text style={styles.title}>Decorar</Text>
            <View style={styles.coins}>
              <CoinIcon size={16} />
              <Text style={styles.coinsText}>{p.coins}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={onClose} hitSlop={12}>
              <CloseIcon size={26} color={colors.muted} />
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {SLOTS.map((t) => (
              <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: slot === t.id }} onPress={() => setSlot(t.id)} style={[styles.tab, slot === t.id && styles.tabOn]}>
                <Text style={[styles.tabText, slot === t.id && { color: colors.white }]}>{t.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.grid}>
            {DECOR.filter((d) => d.slot === slot).map((d) => {
              const has = owned(d.id);
              const on = placed(d.id);
              return (
                <Pressable
                  key={d.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${d.name}${has ? '' : `, ${d.price} monedas`}`}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    if (has) {
                      placeDecor(slot, on && slot !== 'window' && slot !== 'rug' && slot !== 'left' ? null : d.id);
                      onSay(on ? 'Quitado. Más espacio para esconderme.' : d.okio);
                    } else if (buyDecor(d.id, d.price, slot)) onSay(d.okio);
                    else onSay('No te llegan las monedas. Lecciones, misiones, ya sabes.');
                  }}
                  style={[styles.item, on && styles.itemOn]}
                >
                  <Preview id={d.id} />
                  <Text style={styles.itemName} numberOfLines={1}>{d.name}</Text>
                  {has ? (
                    <Text style={[styles.itemSub, on && { color: candy.orange.edge }]}>{on ? 'Puesto' : 'Tuyo'}</Text>
                  ) : (
                    <View style={styles.price}>
                      <CoinIcon size={12} />
                      <Text style={styles.itemSub}>{d.price}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
          <Button label="Listo" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(42,33,64,0.35)' },
  sheet: { backgroundColor: colors.cream, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space.lg, gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  title: { flex: 1, fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  coins: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.card, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6 },
  coinsText: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.ink },
  tabs: { gap: space.sm },
  tab: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.pill, backgroundColor: colors.card },
  tabOn: { backgroundColor: colors.ink },
  tabText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  grid: { flexDirection: 'row', gap: space.sm },
  item: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.sm, alignItems: 'center', gap: 4, borderWidth: 2, borderColor: 'transparent' },
  itemOn: { borderColor: candy.orange.top },
  itemName: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.ink },
  itemSub: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.muted },
  price: { flexDirection: 'row', alignItems: 'center', gap: 3 },
});
