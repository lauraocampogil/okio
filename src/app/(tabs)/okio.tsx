import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { router } from 'expo-router';
import { DecorSheet, Room } from '@/components/Decor';
import { Button, StatPill, Title } from '@/components/ui';
import { Okio, OkioIcon, OkioSays } from '@/components/Okio';
import { AntsIcon, BackpackIcon, BatteryIcon, CoinIcon, CoinStackIcon, GiftIcon, HangerIcon, HideoutIcon, MoodFace } from '@/components/icons';
import { Wardrobe } from '@/components/Wardrobe';
import { coinPacks, outfits } from '@/data/shop';
import { moodLine, moods, stories } from '@/data/care';
import { ADVENTURE_MOOD, BATTERY_MAX, FREEZE_COST, REFILL_COST, SNACK_COST, stageOf, today, useProgress } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

/**
 * Okio's house, where you look after him like a pet (as in Finch): tell him how you feel each day,
 * feed him ants, pat him, send him on adventures, watch him grow, and dress him with coins.
 */
export default function OkioHouse() {
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();
  // the room fills the whole screen; the things you can do float on the floor, just above the tab bar
  const tabSpace = Math.max(insets.bottom, space.lg) + 62 + space.md;
  const dockH = 96;
  const floorH = tabSpace + dockH;
  const roomW = Math.min(winW, 440);
  const { p, nextBarIn, refillBattery, buyFreeze, checkIn, feed, pat, sendOnAdventure, collectAdventure } = useProgress();
  const hearts = Math.ceil(p.okioMood / 20);
  const [line, setLine] = useState<string | null>(null);
  const [pickMood, setPickMood] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [wardrobe, setWardrobe] = useState(false);
  const [decorating, setDecorating] = useState(false);
  const checkedIn = p.checkins.some((c) => c.day === today());
  const stage = stageOf(p.xp);
  const away = p.adventure && p.adventure.until > Date.now();
  const back = p.adventure && p.adventure.until <= Date.now();
  const minsLeft = p.adventure ? Math.max(1, Math.ceil((p.adventure.until - Date.now()) / 60_000)) : 0;
  const name = p.profile?.okioName || 'Okio';
  const wearing = outfits.find((o) => o.id === p.wearing);

  const say = (t: string) => setLine(t);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {/* the room: the whole screen */}
        <View style={[styles.room, { height: winH, paddingTop: insets.top + space.md }]}>
          {/* the drawing grows to fill the space between the speech bubble and the dock (cropped at the sides if needed) */}
          <View style={[styles.roomArt, { bottom: floorH - 6, height: Math.max((roomW * 430) / 390, winH - floorH - insets.top - 150) }]}>
            <Room decor={p.decor} />
          </View>
          <View style={[styles.floor, { height: floorH }]} />
          <View style={styles.roomTop}>
            <View style={{ gap: 4 }}>
              <Title>{name}</Title>
              <View style={styles.hearts} accessibilityLabel={`Ánimo: ${hearts} de 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Svg key={i} width={20} height={20} viewBox="0 0 24 24">
                    <Path d="M12 21 C5 16 2 12 2 8.5 C2 5.5 4.4 3.5 7 3.5 C9 3.5 10.8 4.7 12 6.5 C13.2 4.7 15 3.5 17 3.5 C19.6 3.5 22 5.5 22 8.5 C22 12 19 16 12 21Z" fill={i < hearts ? '#FF5A3C' : 'rgba(35,33,42,0.14)'} stroke={i < hearts ? '#FFFFFF' : 'none'} strokeWidth={2} />
                  </Svg>
                ))}
              </View>
            </View>
            <StatPill label="Monedas" value={p.coins} icon={<CoinIcon />} />
          </View>
          <OkioSays
            text={line ?? (away ? `Estoy de aventura. Vuelvo en ${minsLeft} min.` : back ? 'He vuelto. Traigo cosas.' : moodLine(p.okioMood))}
            tail="bottom"
            style={styles.says}
          />
          {away ? (
            <View style={[styles.awayBox, { bottom: floorH + 30 }]}>
              <BackpackIcon size={64} />
              <Text style={styles.away}>De aventura</Text>
            </View>
          ) : (
            <Okio
              pose={p.okioMood < 25 ? 'ball' : 'wave'}
              mood={p.okioMood < 25 ? 'shy' : p.okioMood >= 80 ? 'party' : 'idle'}
              size={170 + stage.index * 16}
              wearing={p.wearing}
              style={[styles.okio, { bottom: floorH + 18 }]}
              onPet={() => setLine(pat() ? 'Vale. Me gusta. No se lo digas a nadie.' : 'Más mimos. No me quejo.')}
            />
          )}

          {/* what you can do for him, on the floor */}
          <View style={[styles.dock, { bottom: tabSpace }]}>
            <Pressable accessibilityRole="button" onPress={() => setLine(feed() ? 'Hormigas. Gracias. De verdad.' : 'No te llegan las monedas.')} style={styles.dockItem}>
              <AntsIcon size={34} />
              <Text style={styles.dockTitle}>Hormigas</Text>
              <View style={styles.dockCost}>
                <CoinIcon size={12} />
                <Text style={styles.dockSub}>{SNACK_COST}</Text>
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (back) {
                  const st = p.adventure ? stories[p.adventure.storyId] : '';
                  collectAdventure();
                  setLine(`${st} (+${p.adventure?.coins} monedas)`);
                } else if (away) setLine(`Sigo de aventura. ${minsLeft} min más.`);
                else if (sendOnAdventure(stories.length)) setLine('Me voy de aventura. Vuelvo en una hora. Si no vuelvo, era broma.');
                else setLine(`Necesito ${ADVENTURE_MOOD} de ánimo para salir. Cuídame primero.`);
              }}
              style={[styles.dockItem, back && styles.dockReady]}
            >
              {back ? <GiftIcon size={34} /> : <BackpackIcon size={34} />}
              <Text style={styles.dockTitle}>{back ? 'Ha vuelto' : 'Aventura'}</Text>
              <Text style={styles.dockSub}>{away ? `${minsLeft} min` : back ? 'Ver qué trae' : '1 hora'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => router.push('/juego')} style={styles.dockItem}>
              <OkioIcon size={34} face="happy" />
              <Text style={styles.dockTitle}>Jugar</Text>
              <Text style={styles.dockSub}>Minijuego</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setDecorating(true)} style={styles.dockItem}>
              <HideoutIcon size={34} />
              <Text style={styles.dockTitle}>Decorar</Text>
              <Text style={styles.dockSub}>Su casa</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setWardrobe(true)} style={styles.dockItem}>
              <HangerIcon size={34} />
              <Text style={styles.dockTitle}>Armario</Text>
              <Text style={styles.dockSub}>{wearing ? 'Vestido' : `${outfits.length} cosas`}</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.body}>

          {/* 2. how he is */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.h}>Ánimo</Text>
              <Text style={styles.small}>{p.okioMood}/100</Text>
            </View>
            <View style={styles.meter}>
              <View style={[styles.meterFill, { width: `${p.okioMood}%`, backgroundColor: p.okioMood >= 50 ? candy.lime.top : p.okioMood >= 25 ? candy.yellow.top : candy.pink.top }]} />
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.h}>{stage.name}</Text>
              <Text style={styles.small}>{stage.next ? `${p.xp}/${stage.next.xp} XP` : 'Nivel máximo'}</Text>
            </View>
            <View style={styles.meter}>
              <View style={[styles.meterFill, { width: `${stage.next ? Math.min(100, ((p.xp - stage.xp) / (stage.next.xp - stage.xp)) * 100) : 100}%`, backgroundColor: candy.orange.top }]} />
            </View>
          </View>

          {/* 3. how you are */}
          <View style={styles.card}>
            <Text style={styles.h}>¿Y tú, cómo estás hoy?</Text>
            {checkedIn ? (
              <Text style={styles.text}>
                Hoy: {moods.find((m) => m.n === p.checkins[p.checkins.length - 1].mood)?.label.toLowerCase()}. Mañana te vuelvo a preguntar.
              </Text>
            ) : (
              <>
                <View style={styles.moods}>
                  {moods.map((m) => (
                    <Pressable key={m.n} accessibilityRole="button" accessibilityLabel={m.label} onPress={() => setPickMood(m.n)} style={[styles.mood, pickMood === m.n && styles.moodOn]}>
                      <MoodFace n={m.n} size={38} />
                      <Text style={styles.moodLabel}>{m.label}</Text>
                    </Pressable>
                  ))}
                </View>
                {pickMood && (
                  <>
                    <TextInput value={note} onChangeText={setNote} placeholder="¿Algo que quieras contarle? (opcional)" placeholderTextColor={colors.muted} style={styles.input} maxLength={140} />
                    <Button
                      label="Contarle a Okio"
                      colour="orange"
                      onPress={() => {
                        checkIn(pickMood, note.trim());
                        setLine(moods.find((m) => m.n === pickMood)?.okio ?? null);
                      }}
                    />
                  </>
                )}
              </>
            )}
          </View>

          {/* 4. social battery */}
          <View style={[styles.card, styles.rowCard]}>
            <BatteryIcon size={30} color={candy.pink.top} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.h}>Batería social</Text>
              <Text style={styles.small}>{p.battery >= BATTERY_MAX ? 'Llena' : `+1 en ${nextBarIn} min · una misión real la llena`}</Text>
            </View>
            {p.battery < BATTERY_MAX ? (
              <Pressable accessibilityRole="button" onPress={() => say(refillBattery() ? 'Batería llena.' : 'No te llegan las monedas.')} style={styles.pill}>
                <CoinIcon size={13} />
                <Text style={styles.pillText}>{REFILL_COST}</Text>
              </Pressable>
            ) : (
              <View style={styles.bars}>
                {Array.from({ length: BATTERY_MAX }, (_, i) => (
                  <View key={i} style={[styles.bar, i < p.battery && { backgroundColor: candy.pink.top }]} />
                ))}
              </View>
            )}
          </View>

          {/* 5. shop */}
          <Text style={styles.section}>Tienda</Text>
          <Pressable accessibilityRole="button" onPress={() => say(buyFreeze() ? 'Escondite guardado. Me encanta esconderme.' : 'No te llegan las monedas.')} style={[styles.card, styles.rowCard]}>
            <HideoutIcon size={46} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.h}>Escondite autorizado</Text>
              <Text style={styles.small}>Salva tu racha un día que no entres. Tienes {p.freezes}.</Text>
            </View>
            <View style={styles.pill}>
              <CoinIcon size={13} />
              <Text style={styles.pillText}>{FREEZE_COST}</Text>
            </View>
          </Pressable>
          {coinPacks.map((c, n) => (
            <Pressable key={c.id} accessibilityRole="button" onPress={() => say('Las compras se activan cuando la app esté en la App Store.')} style={[styles.card, styles.rowCard]}>
              <CoinStackIcon size={46} level={(n + 1) as 1 | 2 | 3} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.h}>{c.coins.toLocaleString('es-ES')} monedas</Text>
                <Text style={styles.small}>{c.okio}</Text>
              </View>
              <Text style={styles.price}>{c.price}</Text>
            </Pressable>
          ))}
          <Text style={[styles.small, { textAlign: 'center' }]}>También las ganas con lecciones, misiones, el cofre y el reto del día.</Text>
        </View>
      </ScrollView>
      {wardrobe ? <Wardrobe onClose={() => setWardrobe(false)} /> : null}
      {decorating ? <DecorSheet onClose={() => setDecorating(false)} onSay={setLine} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  room: { overflow: 'hidden', paddingHorizontal: space.lg, alignItems: 'center', backgroundColor: '#FFE9D2' },
  roomArt: { position: 'absolute', left: 0, right: 0 },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#F2C9A0' },
  hint: { position: 'absolute', alignSelf: 'center', fontFamily: fonts.body, fontSize: size.xs, color: colors.inkSoft, opacity: 0.7 },
  roomTop: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  says: { marginTop: space.lg, maxWidth: 280 },
  okio: { position: 'absolute' },
  away: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  meter: { height: 12, borderRadius: 6, backgroundColor: colors.creamDeep, overflow: 'hidden' },
  meterFill: { height: '100%', borderRadius: 6 },
  moods: { flexDirection: 'row', justifyContent: 'space-between' },
  mood: { alignItems: 'center', padding: space.xs, borderRadius: radius.md, borderWidth: 2, borderColor: 'transparent', width: '19%' },
  moodOn: { borderColor: candy.orange.top, backgroundColor: '#F3F2F0' },
  moodFace: { fontSize: 28 },
  moodLabel: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.inkSoft },
  input: { backgroundColor: colors.cream, borderRadius: radius.md, padding: space.md, fontFamily: fonts.body, fontSize: size.md, color: colors.ink },
  actions: { flexDirection: 'row', gap: space.md },
  action: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.md, gap: 2 },
  actionIcon: { fontSize: 28 },
  actionTitle: { fontFamily: fonts.displayBold, fontSize: size.sm, color: colors.ink },
  body: { padding: space.lg, gap: space.md },
  block: { padding: space.lg, gap: space.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink },
  text: { fontFamily: fonts.body, fontSize: size.md, color: colors.inkSoft, lineHeight: size.md * 1.4 },
  small: { fontFamily: fonts.body, fontSize: size.sm, color: colors.muted },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { width: 14, height: 22, borderRadius: 4, backgroundColor: colors.creamDeep },
  awayBox: { position: 'absolute', alignItems: 'center', gap: space.xs },
  dock: { position: 'absolute', left: space.md, right: space.md, flexDirection: 'row', justifyContent: 'space-between' },
  hearts: { flexDirection: 'row', gap: 2 },
  dockItem: { width: '19%', backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: space.sm, alignItems: 'center', gap: 2 },
  dockReady: { backgroundColor: '#F3F2F0' },
  dockTitle: { fontFamily: fonts.displayBold, fontSize: size.sm, color: colors.ink, marginTop: 2 },
  dockSub: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  dockCost: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.creamDeep, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6 },
  pillText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  section: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, marginTop: space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  item: { width: '47%', backgroundColor: colors.card, borderRadius: radius.lg, padding: space.md, alignItems: 'center', gap: space.xs, borderWidth: 2, borderColor: 'transparent' },
  itemOn: { borderColor: candy.orange.top },
  preview: { width: 78, height: 78 },
  itemName: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink, textAlign: 'center' },
  itemPrice: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.orange.edge },
  pack: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.card, borderRadius: radius.lg, padding: space.lg },
  price: { fontFamily: fonts.displayBold, fontSize: size.md, color: candy.orange.edge },
});
