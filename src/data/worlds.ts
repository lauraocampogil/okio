import type { CandyName } from '@/theme';

export type LessonState = 'done' | 'current' | 'locked';

export type Lesson = {
  id: string;
  title: string;
  /** One line Okio says about the lesson, in its sarcastic voice. */
  okio: string;
  /** The real-world mission unlocked when the lesson is done. */
  mission: string;
  boss?: boolean;
};

export type World = {
  id: string;
  name: string;
  skill: string;
  colour: CandyName;
  lessons: Lesson[];
};

export const worlds: World[] = [
  {
    id: 'sabana',
    name: 'La sabana del small talk',
    skill: 'Empezar conversaciones',
    colour: 'pink',
    lessons: [
      { id: 'sabana-1', title: 'Por qué da miedo (y por qué exageras)', okio: 'Spoiler: nadie te está mirando tanto.', mission: 'Saluda y sonríe a 3 personas hoy.' },
      { id: 'sabana-2', title: 'Mirar a los ojos sin parecer un asesino', okio: 'Tres segundos. No treinta.', mission: 'Mantén la mirada al pagar y da las gracias.' },
      { id: 'sabana-3', title: 'Saludar sin morir en el intento', okio: 'Sin presión. Bueno, un poco.', mission: 'Comenta algo del lugar a alguien que espera contigo.' },
      { id: 'sabana-4', title: 'Preguntas que no se responden con sí o no', okio: '«¿Bien?» no es una conversación.', mission: 'Haz una pregunta abierta a un compañero o vendedor.' },
      { id: 'sabana-5', title: 'Escuchar de verdad, no solo esperar tu turno', okio: 'Asentir no cuenta como escuchar.', mission: 'Haz 2 preguntas de seguimiento en una conversación.' },
      { id: 'sabana-6', title: 'Hablar de ti sin contar tu biografía', okio: 'Nadie ha pedido tu infancia. Todavía.', mission: 'Comparte algo de tu día con alguien que conoces poco.' },
      { id: 'sabana-7', title: 'Sobrevivir a un silencio incómodo', okio: 'El silencio no muerde. Yo tampoco.', mission: 'Mantén una conversación de 3 minutos.' },
      { id: 'sabana-8', title: 'Pedir algo sin pedir perdón cinco veces', okio: 'Un «perdona» basta. Uno.', mission: 'Pide a un desconocido que te recomiende algo.' },
      { id: 'sabana-9', title: 'Salir de una conversación sin fingir una llamada', okio: 'Tu móvil no ha sonado. Lo sabemos.', mission: 'Termina una conversación con una salida amable.' },
      { id: 'sabana-10', title: 'El termitero: 5 minutos con alguien nuevo', okio: 'El jefe final. Yo llevo las termitas.', mission: 'Habla 5 minutos con alguien nuevo.', boss: true },
    ],
  },
  { id: 'selva', name: 'La selva de los silencios incómodos', skill: 'Mantener una conversación', colour: 'lime', lessons: [] },
  { id: 'bambu', name: 'El bosque de bambú de las entrevistas', skill: 'Entrevistas de trabajo', colour: 'blue', lessons: [] },
  { id: 'volcan', name: 'El volcán de las presentaciones', skill: 'Hablar en público', colour: 'yellow', lessons: [] },
  { id: 'montana', name: 'La montaña de la persuasión', skill: 'Convencer y negociar', colour: 'purple', lessons: [] },
  { id: 'ciudad', name: 'La ciudad del networking', skill: 'Conocer gente nueva', colour: 'okio', lessons: [] },
];

/** Mock progress until Supabase is wired: two lessons done, the third is next. */
export const progress = {
  worldId: 'sabana',
  completed: 2,
  energy: 5,
  coins: 120,
  streak: 12,
};

export function lessonState(index: number, completed: number): LessonState {
  if (index < completed) return 'done';
  if (index === completed) return 'current';
  return 'locked';
}

export function findLesson(id: string): { world: World; lesson: Lesson; index: number } | undefined {
  for (const world of worlds) {
    const index = world.lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { world, lesson: world.lessons[index], index };
  }
  return undefined;
}
