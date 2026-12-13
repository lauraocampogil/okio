import { useEffect, useRef } from 'react';
import Rive, { Fit, type RiveRef } from 'rive-react-native';
import { MOOD_INDEX } from './okioRive';

type Face = keyof typeof MOOD_INDEX;

/** Okio animated by Rive: his mood, talking, and the pet and tap reactions are state machine inputs. */
export function OkioRive({ source, size, face, talking, petKey, tapKey }: { source: number; size: number; face: Face; talking?: boolean; petKey?: number; tapKey?: number }) {
  const ref = useRef<RiveRef>(null);
  useEffect(() => ref.current?.setInputState('Okio', 'mood', MOOD_INDEX[face]), [face]);
  useEffect(() => ref.current?.setInputState('Okio', 'talking', !!talking), [talking]);
  useEffect(() => { if (petKey) ref.current?.fireState('Okio', 'pet'); }, [petKey]);
  useEffect(() => { if (tapKey) ref.current?.fireState('Okio', 'tap'); }, [tapKey]);
  return <Rive ref={ref} source={source} stateMachineName="Okio" fit={Fit.Contain} style={{ width: size, height: size }} />;
}
