import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { Button } from './ui';
import { Okio, OkioIcon, OkioSays } from './Okio';
import { CloseIcon } from './icons';
import { dares } from '@/data/dares';
import { REWARD } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

const SEG = dares.length;
const COLOURS = [candy.orange.top, '#FFF4E3', candy.pink.top, '#FFF4E3', candy.lime.top, '#FFF4E3', candy.yellow.top, '#FFF4E3', '#8FC7FF', '#FFF4E3'];
const R = 150; // outer radius (the rim)
const RIM = 18; // rim thickness, with the bulbs
const W = R - RIM; // radius of the slices
const LINE = '#6E4637'; // the warm brown line of Okio's drawing
const BULBS = 20;

/** One slice of the wheel, from angle a0 to a1 (degrees, 0 = up, clockwise), centred on (R, R). */
function slice(a0: number, a1: number, r = W) {
  const p = (a: number) => [R + r * Math.sin((a * Math.PI) / 180), R - r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${R} ${R} L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z`;
}

/**
 * The dare wheel, like a fairground wheel: a dark rim with bulbs that chase while it spins, cream and
 * coloured slices, Okio's face on the hub and a pointer that ticks over each slice. One spin a day;
 * the dare opens in a card. Smooth easing only, no bounces.
 */
export function DareWheel({ onPick, onClose }: { onPick: (id: string) => void; onClose: () => void }) {
  const turn = useRef(new Animated.Value(0)).current;
  const tick = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'result'>('ready');
  const [picked, setPicked] = useState<number | null>(null);
  const [lit, setLit] = useState(0);
  const step = 360 / SEG;

  // the bulbs: slow chase while waiting, fast while spinning, all on when it lands
  useEffect(() => {
    if (phase === 'result') return;
    const id = setInterval(() => setLit((n) => n + 1), phase === 'spinning' ? 90 : 450);
    return () => clearInterval(id);
  }, [phase]);

  // the pointer flicks back each time a slice passes under it
  useEffect(() => {
    let last = 0;
    const id = turn.addListener(({ value }) => {
      const n = Math.floor((value + step / 2) / step);
      if (n !== last) {
        last = n;
        tick.setValue(1);
        Animated.timing(tick, { toValue: 0, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
        Haptics.selectionAsync().catch(() => {});
      }
    });
    return () => turn.removeListener(id);
  }, [step, tick, turn]);

  const spin = () => {
    if (phase !== 'ready') return;
    const idx = Math.floor(Math.random() * SEG);
    // land with the middle of slice idx under the pointer at the top
    const target = 360 * 6 + (360 - (idx * step + step / 2));
    setPhase('spinning');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Animated.timing(turn, { toValue: target, duration: 4600, easing: Easing.bezier(0.15, 0.6, 0.2, 1), useNativeDriver: true }).start(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setPicked(idx);
      onPick(dares[idx].id);
      setTimeout(() => {
        setPhase('result');
        Animated.timing(pop, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      }, 500);
    });
  };

  const rotate = turn.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.scrim}>
        {phase === 'ready' ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={onClose} hitSlop={12} style={s.close}>
            <CloseIcon size={26} color={colors.white} />
          </Pressable>
        ) : null}
        <Text style={s.kicker}>Reto del día</Text>
        <Text style={s.title}>{phase === 'ready' ? 'Gira. Lo que salga, lo haces.' : phase === 'spinning' ? 'Que no salga la llamada…' : 'Ya está. No hay vuelta atrás.'}</Text>

        <View style={s.wheelBox}>
          {/* the stand behind the wheel */}
          <Svg width={120} height={70} style={s.stand}>
            <Path d="M30 0 L90 0 L112 64 Q112 68 108 68 L12 68 Q8 68 8 64 Z" fill={candy.ink.edge} />
          </Svg>

          <Animated.View style={{ transform: [{ rotate }] }}>
            <Svg width={R * 2} height={R * 2}>
              <Circle cx={R} cy={R} r={R} fill={candy.ink.top} />
              {dares.map((d, i) => {
                const a0 = i * step;
                const mid = a0 + step / 2;
                const tx = R + W * 0.64 * Math.sin((mid * Math.PI) / 180);
                const ty = R - W * 0.64 * Math.cos((mid * Math.PI) / 180);
                const fill = COLOURS[i % COLOURS.length];
                const dark = fill === candy.orange.top || fill === candy.pink.top;
                return (
                  <G key={d.id}>
                    <Path d={slice(a0, a0 + step)} fill={fill} stroke={LINE} strokeWidth={2} />
                    {/* a darker band at the edge of each slice gives it depth */}
                    <Path d={slice(a0, a0 + step, W)} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={10} />
                    <SvgText
                      x={tx}
                      y={ty}
                      fill={dark ? colors.white : colors.ink}
                      fontSize={12.5}
                      fontFamily={fonts.displayBold}
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      transform={`rotate(${mid < 180 ? mid - 90 : mid + 90} ${tx} ${ty})`}
                    >
                      {d.short}
                    </SvgText>
                  </G>
                );
              })}
              {/* the bulbs on the rim */}
              {Array.from({ length: BULBS }, (_, i) => {
                const a = (i * 360) / BULBS;
                const x = R + (R - RIM / 2) * Math.sin((a * Math.PI) / 180);
                const y = R - (R - RIM / 2) * Math.cos((a * Math.PI) / 180);
                const on = phase === 'result' || (i + lit) % 2 === 0;
                return <Circle key={i} cx={x} cy={y} r={4.5} fill={on ? candy.yellow.top : '#5C5866'} />;
              })}
              <Circle cx={R} cy={R} r={40} fill={colors.white} stroke={LINE} strokeWidth={3} />
            </Svg>
          </Animated.View>

          {/* Okio on the hub (he does not spin: he watches) */}
          <View style={s.hub} pointerEvents="none">
            <OkioIcon size={66} face={phase === 'spinning' ? 'scared' : phase === 'result' ? 'sarcastic' : 'bored'} />
          </View>

          {/* the pointer at the top, ticking over the slices */}
          <Animated.View
            style={[
              s.pointer,
              { transform: [{ translateY: 12 }, { rotate: tick.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-22deg'] }) }, { translateY: -12 }] },
            ]}
          >
            <Svg width={40} height={48}>
              <Path d="M20 46 L4 16 A16 16 0 1 1 36 16 Z" fill={candy.orange.top} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
              <Circle cx={20} cy={16} r={6} fill={colors.white} />
            </Svg>
          </Animated.View>
        </View>

        {phase === 'ready' ? <Button label="Girar la ruleta" colour="orange" onPress={spin} style={s.go} /> : <View style={s.goSpace} />}

        {/* the result, as a card */}
        {phase === 'result' && picked !== null ? (
          <View style={s.popWrap}>
            <Animated.View style={[s.pop, { opacity: pop, transform: [{ translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }]}>
              <Text style={s.popKicker}>Tu reto de hoy</Text>
              <Text style={s.popText}>{dares[picked].text}</Text>
              <View style={s.popOkio}>
                <Okio pose="wave" size={64} face="sarcastic" />
                <OkioSays text={`Si lo haces, +${REWARD.dare} monedas. Si no, te miro con decepción.`} tail="left" style={{ flex: 1 }} />
              </View>
              <Button label="Va, me atrevo" colour="orange" onPress={onClose} />
            </Animated.View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(24, 20, 30, 0.92)', alignItems: 'center', justifyContent: 'center', padding: space.lg },
  close: { position: 'absolute', top: 60, right: space.lg },
  kicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.top, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.white, textAlign: 'center', marginTop: space.xs, marginBottom: space.xl, maxWidth: 300 },
  wheelBox: { width: R * 2, height: R * 2 + 40, alignItems: 'center' },
  stand: { position: 'absolute', bottom: 0 },
  hub: { position: 'absolute', top: R - 33, width: 66, height: 66 },
  pointer: { position: 'absolute', top: -26 },
  go: { alignSelf: 'stretch', marginTop: space.xl },
  goSpace: { height: 52 + space.xl },
  popWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(24, 20, 30, 0.45)', justifyContent: 'flex-end', padding: space.lg, paddingBottom: space.xxl * 2 },
  pop: { backgroundColor: colors.white, borderRadius: radius.xl, padding: space.xl, gap: space.md },
  popKicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.orange.edge },
  popText: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, lineHeight: size.lg * 1.35 },
  popOkio: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
