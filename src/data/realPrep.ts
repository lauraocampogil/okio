import type { Scenario, Skill } from './practice';

/**
 * "Prepare something real": you describe a conversation you have coming up, and Okio turns it into a
 * practice role-play. The kind decides who answers and how; your own words become the situation.
 */
export type PrepKind = 'entrevista' | 'cita' | 'jefe' | 'gente' | 'llamada' | 'otra';

export const PREP_KINDS: { id: PrepKind; label: string; hint: string }[] = [
  { id: 'entrevista', label: 'Una entrevista', hint: 'De trabajo, de prácticas, de beca…' },
  { id: 'cita', label: 'Una cita', hint: 'Primera cita o quedar con alguien nuevo' },
  { id: 'jefe', label: 'Hablar con mi jefe/a', hint: 'Pedir algo, decir que no, un aumento' },
  { id: 'gente', label: 'Conocer gente', hint: 'Una fiesta, un evento, un grupo nuevo' },
  { id: 'llamada', label: 'Una llamada', hint: 'Pedir cita, reclamar, preguntar algo' },
  { id: 'otra', label: 'Otra cosa', hint: 'Cuéntamelo tú' },
];

const BASE: Record<PrepKind, Pick<Scenario, 'name' | 'who' | 'opener' | 'skills' | 'beats' | 'flat' | 'bye'>> = {
  entrevista: {
    name: 'Entrevistadora',
    who: 'la persona que te entrevista: amable pero exigente, quiere ejemplos concretos',
    opener: '¡Hola! Siéntate, por favor. Para empezar, cuéntame un poco sobre ti.',
    skills: ['contar', 'preguntas', 'pedir'],
    beats: [
      'Interesante. ¿Y por qué te interesa este puesto en concreto?',
      'Vale. Cuéntame una situación difícil en la que tuvieras que resolver un problema.',
      'Bien. ¿Tienes alguna pregunta para nosotros?',
      'Perfecto. Te escribiremos esta semana. ¡Gracias por venir!',
    ],
    flat: ['Ajá. ¿Algo más?', 'Vale… ¿podrías darme un ejemplo?', 'Entiendo.', '(toma notas en silencio)'],
    bye: '¡Gracias a ti! Hablamos pronto.',
  },
  cita: {
    name: 'Tu cita',
    who: 'la persona con la que has quedado: algo nerviosa también, curiosa y con sentido del humor',
    opener: '¡Hola! Perdona, ¿llevas mucho esperando?',
    skills: ['abrir', 'preguntas', 'escuchar'],
    beats: [
      'Jaja, menos mal. Estaba un poco nerviosa, la verdad. ¿Qué tal tu día?',
      'Qué bien. Yo vengo de clase de cerámica, he hecho una taza que parece un cenicero.',
      'Me gusta porque desconecto del móvil. ¿Tú qué haces para desconectar?',
      'Oye, me lo estoy pasando muy bien. ¿Repetimos otro día?',
    ],
    flat: ['Sí, jaja.', 'Ah, vale.', 'Mmm.', '(sonríe y mira la carta)'],
    bye: '¡Me ha encantado! Escríbeme.',
  },
  jefe: {
    name: 'Tu jefa',
    who: 'tu jefa: ocupada, directa, justa si le das razones claras',
    opener: 'Dime, ¿querías hablar conmigo? Tengo diez minutos.',
    skills: ['pedir', 'contar'],
    beats: [
      'Vale, te escucho. ¿Qué necesitas exactamente?',
      'Entiendo. ¿Y por qué ahora? Dame un par de motivos concretos.',
      'Tiene sentido. Déjame pensarlo y te digo algo el viernes, ¿te parece?',
      'Perfecto. Gracias por planteármelo así de claro.',
    ],
    flat: ['¿Y…?', 'No te sigo, ¿qué me estás pidiendo?', 'Vale.', '(mira el reloj)'],
    bye: 'Venga, hablamos el viernes.',
  },
  gente: {
    name: 'Alguien nuevo',
    who: 'una persona que tampoco conoce a casi nadie allí, abierta si le das pie',
    opener: '(está a tu lado con una bebida, mirando a la gente)',
    skills: ['abrir', 'preguntas', 'escuchar'],
    beats: [
      '¡Hola! Sí, no conozco a casi nadie. Vengo con una amiga que ha desaparecido, jaja.',
      'Trabajo en una librería. Bueno, más bien vivo en una librería. ¿Y tú?',
      'Qué guay. Oye, ¿quieres que vayamos a por algo de comer?',
      '¡Ha sido un gusto! Mira, ahí está mi amiga, te la presento.',
    ],
    flat: ['Sí.', 'Ya.', 'Bueno…', '(mira el móvil)'],
    bye: '¡Encantada! Nos vemos luego.',
  },
  llamada: {
    name: 'Al teléfono',
    who: 'la persona que contesta: profesional, con prisa, necesita que vayas al grano',
    opener: '¿Sí? Dígame.',
    skills: ['pedir', 'salir'],
    beats: [
      'Vale. ¿Me puede dar su nombre, por favor?',
      'Gracias. ¿Y qué día le vendría bien?',
      'Muy bien, queda apuntado. ¿Necesita algo más?',
      'Perfecto. Que tenga buen día.',
    ],
    flat: ['¿Perdone?', '¿Me lo puede repetir?', 'Sí…', '(silencio al otro lado)'],
    bye: 'Adiós, buen día.',
  },
  otra: {
    name: 'La otra persona',
    who: 'la otra persona de la situación que te han contado: realista, ni fácil ni imposible',
    opener: 'Hola. ¿Qué tal?',
    skills: ['abrir', 'preguntas', 'contar'],
    beats: ['Bien, bien. Cuéntame.', 'Vale, entiendo. ¿Y qué propones?', 'Me parece bien. Lo hablamos.', 'Perfecto, gracias.'],
    flat: ['Vale.', 'Ya.', 'Mmm.', '(espera a que sigas)'],
    bye: '¡Hasta luego!',
  },
};

let current: Scenario | null = null;

/** Builds the role-play from what you told Okio, and keeps it for the practice screen. */
export function prepareReal(kind: PrepKind, situation: string, goal: string, who?: string): Scenario {
  const b = BASE[kind];
  const name = who?.split(',')[0].trim() || b.name;
  const skills: Skill[] = b.skills;
  current = {
    id: 'propia',
    after: '',
    title: situation.trim().slice(0, 60) || PREP_KINDS.find((k) => k.id === kind)!.label,
    name,
    who: who?.trim() ? `${who.trim()}, ${b.who}` : b.who,
    where: situation.trim(),
    goal: goal.trim() || 'Llega a la conversación de verdad con las frases ya ensayadas.',
    skills,
    opener: b.opener,
    brief: 'Esto es un ensayo: equivócate aquí todo lo que quieras. Te digo qué funciona después de cada mensaje.',
    beats: b.beats,
    flat: b.flat,
    bye: b.bye,
  };
  return current;
}

export function preparedScenario(): Scenario | null {
  return current;
}
