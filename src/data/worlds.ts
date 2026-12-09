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
    skill: 'Hablar con humanos sin sudar',
    colour: 'pink',
    lessons: [
      { id: 'sabana-1', title: 'Por qué da miedo (y por qué exageras)', okio: 'Spoiler: nadie te está mirando tanto.', mission: 'Saluda y sonríe a 3 personas hoy. Sonreír, no enseñar los dientes.' },
      { id: 'sabana-2', title: 'Mirar a los ojos sin parecer un asesino', okio: 'Tres segundos. No treinta.', mission: 'Mira a los ojos al pagar y da las gracias. Sin pestañear raro.' },
      { id: 'sabana-3', title: 'Saludar sin morir en el intento', okio: 'Sin presión. Bueno, un poco.', mission: 'Comenta algo del lugar a alguien que espera contigo. El tiempo vale. Por esta vez.' },
      { id: 'sabana-4', title: 'Preguntas que no mueren en un «sí»', okio: '«¿Bien?» no es una conversación.', mission: 'Haz una pregunta abierta a alguien. «¿Todo bien?» no cuenta.' },
      { id: 'sabana-5', title: 'Escuchar de verdad, no solo esperar tu turno', okio: 'Asentir no cuenta como escuchar.', mission: 'Haz 2 preguntas de seguimiento. Sin mirar el móvil entre medias.' },
      { id: 'sabana-6', title: 'Hablar de ti sin contar tu biografía', okio: 'Nadie ha pedido tu infancia. Todavía.', mission: 'Cuenta algo de tu día a alguien que conoces poco. Versión corta, por favor.' },
      { id: 'sabana-7', title: 'Sobrevivir a un silencio incómodo (spoiler: se sobrevive)', okio: 'El silencio no muerde. Yo tampoco.', mission: 'Aguanta una conversación de 3 minutos. Los silencios cuentan como minutos.' },
      { id: 'sabana-8', title: 'Pedir algo sin pedir perdón cinco veces', okio: 'Un «perdona» basta. Uno.', mission: 'Pide a un desconocido que te recomiende algo. Un solo «perdona», ¿eh?' },
      { id: 'sabana-9', title: 'Salir de una conversación sin fingir una llamada', okio: 'Tu móvil no ha sonado. Lo sabemos.', mission: 'Despídete de una conversación con elegancia. Sin llamadas falsas.' },
      { id: 'sabana-10', title: 'El termitero: 5 minutos con un desconocido y cero huidas', okio: 'El jefe final. Yo llevo las termitas.', mission: 'Habla 5 minutos con alguien nuevo. Esconderte en el baño no cuenta.', boss: true },
    ],
  },
  { id: 'selva', name: 'La selva de los silencios incómodos', skill: 'Que la conversación no muera a los 10 segundos', colour: 'lime', lessons: [] },
  { id: 'bambu', name: 'El bosque de bambú de las entrevistas', skill: 'Venderte sin parecer un anuncio', colour: 'blue', lessons: [] },
  { id: 'volcan', name: 'El volcán de las presentaciones', skill: 'Hablar en público sin desmayarte', colour: 'yellow', lessons: [] },
  { id: 'montana', name: 'La montaña de la persuasión', skill: 'Convencer sin manipular (mucho)', colour: 'purple', lessons: [] },
  { id: 'ciudad', name: 'La ciudad del networking', skill: 'Hacer contactos sin repartir tarjetas como loco', colour: 'okio', lessons: [] },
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
