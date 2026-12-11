import { useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { Button } from './ui';
import { Okio, OkioSays } from './Okio';
import { dares } from '@/data/dares';
import { REWARD } from '@/state/store';
import { candy, colors, fonts, radius, size, space } from '@/theme';

const SEG = dares.length;
const COLOURS = [candy.purple.top, candy.pink.top, candy.lime.top, candy.yellow.top, '#8FC7FF'];
const TEXT_ON = [colors.white, colors.white, colors.ink, colors.ink, colors.ink];
const R = 140;

/** One slice of the wheel as an SVG path, from angle a0 to a1 (degrees, 0 = up, clockwise). */
function slice(a0: number, a1: number) {
  const p = (a: number) => [R + R * Math.sin((a * Math.PI) / 180), R - R * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${R} ${R} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z`;
}

/**
 * The dare wheel: a real wheel with one coloured slice per dare. It spins, slows down, lands on one,
 * and the dare opens in a pop-up. One spin a day.
 */
export function DareWheel({ onPick, onClose }: { onPick: (id: string) => void; onClose: () => void }) {
  const turn = useRef(new Animated.Value(0)).current;
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'result'>('ready');
  const [picked, setPicked] = useState<number | null>(null);
  const step = 360 / SEG;

  const spin = () => {
    if (phase !== 'ready') return;
    const idx = Math.floor(Math.random() * SEG);
    // land with the middle of slice idx under the pointer at the top
    const target = 360 * 6 + (360 - (idx * step + step / 2));
    setPhase('spinning');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Animated.timing(turn, { toValue: target, duration: 4200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setPicked(idx);
      onPick(dares[idx].id);
      setTimeout(() => setPhase('result'), 350);
    });
  };

  const rotate = turn.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.scrim}>
        <Text style={s.title}>Reto del día</Text>
        <View style={s.wheelBox}>
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Svg width={R * 2} height={R * 2}>
              {dares.map((d, i) => {
                const a0 = i * step;
                const mid = a0 + step / 2;
                const tx = R + R * 0.62 * Math.sin((mid * Math.PI) / 180);
                const ty = R - R * 0.62 * Math.cos((mid * Math.PI) / 180);
                return (
                  <G key={d.id}>
                    <Path d={slice(a0, a0 + step)} fill={COLOURS[i % COLOURS.length]} stroke={colors.white} strokeWidth={3} />
                    <SvgText x={tx} y={ty} fill={TEXT_ON[i % TEXT_ON.length]} fontSize={11} fontFamily={fonts.bodyBold} textAnchor="middle" alignmentBaseline="middle" transform={`rotate(${mid} ${tx} ${ty})`}>
                      {d.short}
                    </SvgText>
                  </G>
                );
              })}
              <Circle cx={R} cy={R} r={26} fill={colors.white} />
            </Svg>
          </Animated.View>
          {/* pointer at the top */}
          <Svg width={34} height={30} style={s.pointer}>
            <Path d="M4 2 H30 L17 28 Z" fill={colors.ink} stroke={colors.white} strokeWidth={3} strokeLinejoin="round" />
          </Svg>
          <Pressable accessibilityRole="button" accessibilityLabel="Girar la ruleta" onPress={spin} style={s.hub}>
            <Text style={s.hubText}>{phase === 'ready' ? 'Girar' : '…'}</Text>
          </Pressable>
        </View>
        {phase === 'ready' ? (
          <Pressable accessibilityRole="button" onPress={onClose} style={{ padding: space.md }}>
            <Text style={s.later}>Ahora no</Text>
          </Pressable>
        ) : null}

        {/* the result, as a pop-up card */}
        {phase === 'result' && picked !== null ? (
          <View style={s.popWrap}>
            <View style={s.pop}>
              <Text style={s.popKicker}>¿Te atreves?</Text>
              <Text style={s.popText}>{dares[picked].text}</Text>
              <View style={s.popOkio}>
                <Okio pose="wave" size={64} face="sarcastic" />
                <OkioSays text={`Si lo haces, +${REWARD.dare} monedas. Si no, te miro con decepción.`} tail="left" style={{ flex: 1 }} />
              </View>
              <Button label="Acepto el reto" colour="purple" onPress={onClose} />
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(30, 21, 48, 0.85)', alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.lg },
  title: { fontFamily: fonts.displayBold, fontSize: size.xl, color: colors.white, marginBottom: space.md },
  wheelBox: { width: R * 2, height: R * 2, alignItems: 'center', justifyContent: 'center' },
  pointer: { position: 'absolute', top: -14 },
  hub: { position: 'absolute', width: 64, height: 64, borderRadius: 32, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  hubText: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: colors.white },
  later: { fontFamily: fonts.bodyBold, fontSize: size.md, color: colors.white, opacity: 0.8 },
  popWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(30, 21, 48, 0.4)', justifyContent: 'center', padding: space.lg },
  pop: { backgroundColor: colors.white, borderRadius: radius.xl, padding: space.xl, gap: space.md },
  popKicker: { fontFamily: fonts.bodyBold, fontSize: size.sm, color: candy.pink.edge },
  popText: { fontFamily: fonts.displayBold, fontSize: size.lg, color: colors.ink, lineHeight: size.lg * 1.35 },
  popOkio: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
