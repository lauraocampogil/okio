import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { Button, StatPill, Title } from '@/components/ui';
import { Okio, OkioSays } from '@/components/Okio';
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
  const { p, nextBarIn, refillBattery, buyFreeze, checkIn, feed, pat, sendOnAdventure, collectAdventure } = useProgress();
  const [line, setLine] = useState<string | null>(null);
  const [pickMood, setPickMood] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [wardrobe, setWardrobe] = useState(false);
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
        {/* the room */}
        <View style={[styles.room, { paddingTop: insets.top + space.md }]}>
          <Room />
          <View style={styles.roomTop}>
            <Title>La casa de {name}</Title>
            <StatPill label="Monedas" value={p.coins} icon={<CoinIcon />} />
          </View>
          <OkioSays
            text={line ?? (away ? `Estoy de aventura. Vuelvo en ${minsLeft} min.` : back ? 'He vuelto. Traigo cosas.' : moodLine(p.okioMood))}
            tail="bottom"
            style={styles.says}
          />
          {away ? (
            <View style={styles.awayBox}>
              <BackpackIcon size={64} />
              <Text style={styles.away}>De aventura</Text>
            </View>
          ) : (
            <Okio
              pose={p.okioMood < 25 ? 'ball' : 'wave'}
              mood={p.okioMood < 25 ? 'shy' : p.okioMood >= 80 ? 'party' : 'idle'}
              size={150 + stage.index * 16}
              wearing={p.wearing}
              style={styles.okio}
              onPress={() => setLine(pat() ? 'Vale. Me gusta.' : 'Ya me has acariciado hace un rato.')}
            />
          )}
        </View>

        <View style={styles.body}>
          {/* 1. what you can do for him */}
          <View style={styles.dock}>
            <Pressable accessibilityRole="button" onPress={() => setLine(feed() ? 'Hormigas. Gracias. De verdad.' : 'No te llegan las monedas.')} style={styles.dockItem}>
              <AntsIcon size={46} />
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
              {back ? <GiftIcon size={46} /> : <BackpackIcon size={46} />}
              <Text style={styles.dockTitle}>{back ? 'Ha vuelto' : 'Aventura'}</Text>
              <Text style={styles.dockSub}>{away ? `${minsLeft} min` : back ? 'Ver qué trae' : '1 hora'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setWardrobe(true)} style={styles.dockItem}>
              <HangerIcon size={46} />
              <Text style={styles.dockTitle}>Armario</Text>
              <Text style={styles.dockSub}>{wearing ? 'Vestido' : `${outfits.length} cosas`}</Text>
            </Pressable>
          </View>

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
              <View style={[styles.meterFill, { width: `${stage.next ? Math.min(100, ((p.xp - stage.xp) / (stage.next.xp - stage.xp)) * 100) : 100}%`, backgroundColor: candy.purple.top }]} />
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
                      colour="purple"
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
    </View>
  );
}

/** A cosy room behind Okio: wall, window with the savanna, a rug and a lamp. */
function Room() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 390 430" preserveAspectRatio="xMidYMax slice" style={StyleSheet.absoluteFill}>
      <Rect x={0} y={0} width={390} height={430} fill="#FFE9D2" />
      <Rect x={0} y={330} width={390} height={100} fill="#F2C9A0" />
      <Rect x={0} y={326} width={390} height={8} fill="#E3B386" />
      {/* window */}
      <Rect x={232} y={110} width={120} height={110} rx={18} fill="#9FD3FF" />
      <Circle cx={318} cy={140} r={14} fill="#FFD23F" />
      <Path d="M232 190 Q262 168 292 186 T352 182 L352 220 L232 220 Z" fill="#B6E35A" />
      <Rect x={288} y={110} width={6} height={110} fill="#FFFFFF" />
      <Rect x={232} y={162} width={120} height={6} fill="#FFFFFF" />
      {/* lamp */}
      <Rect x={44} y={210} width={6} height={120} fill="#7A6F8F" />
      <Path d="M22 210 L72 210 L60 172 L34 172 Z" fill="#FF8FC4" />
      {/* rug */}
      <Ellipse cx={195} cy={380} rx={140} ry={28} fill="#B9A8F0" />
      <Ellipse cx={195} cy={380} rx={104} ry={18} fill="#D6CCF7" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  room: { height: 470, overflow: 'hidden', paddingHorizontal: space.lg, alignItems: 'center' },
  roomTop: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  says: { marginTop: space.lg, maxWidth: 280 },
  okio: { position: 'absolute', bottom: 40 },
  away: { position: 'absolute', bottom: 120, fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.ink },
  meter: { height: 12, borderRadius: 6, backgroundColor: colors.creamDeep, overflow: 'hidden' },
  meterFill: { height: '100%', borderRadius: 6 },
  moods: { flexDirection: 'row', justifyContent: 'space-between' },
  mood: { alignItems: 'center', padding: space.xs, borderRadius: radius.md, borderWidth: 2, borderColor: 'transparent', width: '19%' },
  moodOn: { borderColor: candy.purple.top, backgroundColor: '#F3EEFF' },
  moodFace: { fontSize: 28 },
  moodLabel: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: colors.inkSoft },
  input: { backgroundColor: colors.cream, borderRadius: radius.md, padding: space.md, fontFamily: fonts.body, fontSize: size.md, color: colors.ink },
  actions: { flexDirection: 'row', gap: space.md },
  action: { flex: 1, backgroundColor: colors.white, borderRadius: radius.lg, padding: space.md, gap: 2, boxShadow: '0px 6px 16px rgba(30,21,48,0.08)' },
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
  awayBox: { alignItems: 'center', gap: space.xs, marginTop: space.xl },
  dock: { flexDirection: 'row', gap: space.md },
  dockItem: { flex: 1, backgroundColor: colors.white, borderRadius: radius.lg, paddingVertical: space.lg, alignItems: 'center', gap: 4 },
  dockReady: { backgroundColor: '#EEF9D9' },
  dockTitle: { fontFamily: fonts.displayBold, fontSize: size.md, color: colors.ink, marginTop: space.xs },
  dockSub: { fontFamily: fonts.body, fontSize: size.xs, color: colors.muted },
  dockCost: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.creamDeep, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6 },
  pillText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink },
  section: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, marginTop: space.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  item: { width: '47%', backgroundColor: colors.white, borderRadius: radius.lg, padding: space.md, alignItems: 'center', gap: space.xs, borderWidth: 2, borderColor: 'transparent', boxShadow: '0px 6px 16px rgba(30,21,48,0.08)' },
  itemOn: { borderColor: candy.purple.top },
  preview: { width: 78, height: 78 },
  itemName: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.ink, textAlign: 'center' },
  itemPrice: { fontFamily: fonts.bodyBold, fontSize: size.xs, color: candy.purple.edge },
  pack: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.white, borderRadius: radius.lg, padding: space.lg, boxShadow: '0px 6px 16px rgba(30,21,48,0.08)' },
  price: { fontFamily: fonts.displayBold, fontSize: size.md, color: candy.purple.edge },
});
