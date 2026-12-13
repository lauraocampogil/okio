/**
 * Conversation practice: short role-plays where you talk with a character and Okio coaches you.
 * Each scenario practises the skills of one or more lessons (`after` is the lesson it follows).
 * Practice is always open: every scenario can be played at any time, as often as you like.
 *
 * With the AI server on, the character answers freely (supabase/functions/practice).
 * Without it, a small simulator answers from `beats` (the last beat is always the character's "I have to go"): a good message (an open question, picking up
 * their words, sharing a detail) moves the story forward; a closed or empty one gets a short, flat
 * answer, the way a real person would react.
 */

export type Skill = 'abrir' | 'preguntas' | 'escuchar' | 'contar' | 'silencio' | 'pedir' | 'salir';

export const SKILL_NAMES: Record<Skill, string> = {
  abrir: 'Empezar la conversación',
  preguntas: 'Preguntas que abren',
  escuchar: 'Escuchar y tirar del hilo',
  contar: 'Contar algo de ti',
  silencio: 'Salir de un silencio',
  pedir: 'Pedir con claridad',
  salir: 'Despedirte bien',
};

export type Topic = 'gente' | 'trabajo' | 'planes' | 'salir';

export const TOPICS: { id: Topic; label: string }[] = [
  { id: 'gente', label: 'Conocer gente' },
  { id: 'trabajo', label: 'Trabajo' },
  { id: 'planes', label: 'Planes y fiestas' },
  { id: 'salir', label: 'Salir de una charla' },
];

export type Scenario = {
  id: string;
  /** what kind of situation it is, to group practices */
  topic?: Topic;
  /** 1 easy · 2 medium · 3 hard */
  level?: 1 | 2 | 3;
  /** the lesson that unlocks it */
  after: string;
  title: string;
  /** who you talk to */
  name: string;
  /** one line about them, for the AI and the header */
  who: string;
  where: string;
  /** what you have to achieve, shown at the top */
  goal: string;
  skills: Skill[];
  /** the character's first line, or an action in brackets when you have to start */
  opener: string;
  /** what Okio tells you before you start */
  brief: string;
  /** offline: the story the character tells if the conversation goes well */
  beats: string[];
  /** offline: flat answers to closed questions or very short messages */
  flat: string[];
  /** offline: the character's answer when you say goodbye */
  bye: string;
};

export const scenarios: Scenario[] = [
  {
    id: 'cola-cafe',
    topic: 'gente',
    level: 1,
    after: 'sabana-3',
    title: 'La cola del café',
    name: 'Marta',
    who: 'una estudiante de enfermería con prisa, simpática pero un poco agobiada',
    where: 'En la cola de una cafetería que no avanza',
    goal: 'Empieza tú la conversación y consigue que Marta te cuente algo de ella.',
    skills: ['abrir', 'preguntas', 'escuchar'],
    opener: '(suspira y mira el reloj por tercera vez)',
    brief: 'Marta no te va a hablar primero. Usa «observa, comenta, pregunta»: algo que estáis viviendo las dos y una pregunta fácil.',
    beats: [
      'Ni me hables, llevo diez minutos aquí y llego tarde a clase.',
      'Estudio enfermería, voy a segundo. Hoy tengo examen de anatomía y estoy de los nervios.',
      'Me encanta, aunque es muchísimo estudio. Lo que más me gusta son las prácticas en el hospital. ¿Tú estudias o trabajas?',
      '¡Qué guay! Oye, me toca ya. ¡Que tengas buen día!',
    ],
    flat: ['Sí.', 'Bueno, sí.', 'Ya…', '(asiente y vuelve a mirar el móvil)'],
    bye: '¡Igualmente! Ha sido un placer.',
  },
  {
    id: 'companero-nuevo',
    topic: 'trabajo',
    level: 1,
    after: 'sabana-4',
    title: 'El compañero nuevo',
    name: 'Dani',
    who: 'un chico que empieza hoy en tu trabajo, viene de Valencia y no conoce a nadie',
    where: 'En la máquina de café de la oficina',
    goal: 'Haz preguntas que abren y tira del hilo de lo que te cuenta Dani.',
    skills: ['preguntas', 'escuchar', 'contar'],
    opener: 'Hola, soy Dani. Empiezo hoy. ¿Tú llevas mucho por aquí?',
    brief: 'Dani te ha hecho una pregunta: contesta con un detalle y devuélvele la pelota. Luego tira de lo que te cuente.',
    beats: [
      'Encantado. Yo vengo de Valencia, me he mudado por este trabajo.',
      'Un poco por cambiar de aires. Allí llevaba cinco años haciendo lo mismo y necesitaba algo nuevo.',
      'Lo que peor llevo es que todavía no conozco a nadie. ¿Sabes algún sitio bueno para comer por aquí?',
      '¡Me lo apunto! Uy, me llaman para la reunión. Gracias, de verdad, me has salvado el primer día.',
    ],
    flat: ['Ah, vale.', 'Sí, bueno.', 'Mmm, sí.', '(sonríe un poco incómodo)'],
    bye: '¡Hasta luego! Nos vemos por aquí.',
  },
  {
    id: 'amiga-de-amiga',
    topic: 'gente',
    level: 2,
    after: 'sabana-7',
    title: 'La amiga de tu amiga',
    name: 'Sara',
    who: 'la amiga de tu amiga Ana, algo tímida, que escala y dibuja',
    where: 'Esperando a Ana en una terraza',
    goal: 'Mantén la conversación viva, también cuando se haga un silencio.',
    skills: ['preguntas', 'escuchar', 'silencio'],
    opener: 'Hola… Ana me ha dicho que ya venía, que se ha liado. Yo conozco a Ana desde el instituto.',
    brief: 'Sara es tímida. Va a haber silencios: cuenta hasta cuatro y vuelve a algo que te haya dicho antes.',
    beats: [
      'Sí, íbamos juntas a clase. Ahora la veo menos porque me paso el día escalando, jaja.',
      '…',
      'Empecé hace dos años, estaba muy estresada con el trabajo y me ayudó un montón. También dibujo, pero eso no se lo enseño a nadie.',
      'Pues… igual un día te enseño algo. ¡Mira, ahí viene Ana!',
    ],
    flat: ['Sí.', 'Ajá.', '…', '(mira hacia la calle)'],
    bye: '¡Ha sido muy fácil hablar contigo!',
  },
  {
    id: 'salir-charla',
    topic: 'salir',
    level: 2,
    after: 'sabana-9',
    title: 'La charla que no acaba',
    name: 'Pablo',
    who: 'un conocido muy hablador que no para de contar historias de su primo',
    where: 'En el pasillo, cuando ya tienes que irte',
    goal: 'Escúchale un momento y despídete con elegancia, sin fingir una llamada.',
    skills: ['escuchar', 'salir'],
    opener: '¡Ey! ¿Sabes lo de mi primo? Se ha ido a vivir a Australia, ¡con un canguro y todo!',
    brief: 'Escucha un poco y luego sal en tres tiempos: «Bueno…», algo de lo que te ha contado y una despedida amable.',
    beats: [
      'Bueno, el canguro no es suyo, es del vecino. Pero lo ve todos los días.',
      'Y además trabaja de surfista, o eso dice. Yo creo que trabaja en un bar de la playa.',
      'Y el mes que viene voy a verle. ¿Te imaginas? Yo con canguros…',
      'Uy, perdona, que me enrollo. Tú ibas a algún sitio, ¿no?',
    ],
    flat: ['¡Y eso no es todo!', 'Espera, que hay más.', 'Y entonces…', '¿A que es increíble?'],
    bye: '¡Claro, claro! Me ha gustado contártelo. ¡Hasta luego!',
  },
  {
    id: 'fiesta',
    topic: 'planes',
    level: 3,
    after: 'sabana-10',
    title: 'La fiesta sin conocer a nadie',
    name: 'Lucía',
    who: 'una chica en una fiesta que tampoco conoce a casi nadie, amiga de la anfitriona',
    where: 'En una fiesta, junto a la mesa de las patatas',
    goal: 'Cinco minutos de conversación usando todo: abrir, preguntar, contar algo tuyo y despedirte.',
    skills: ['abrir', 'preguntas', 'contar', 'salir'],
    opener: '(está sola junto a la mesa, sirviéndose patatas)',
    brief: 'Es el reto final. Empieza tú, haz preguntas que abren, cuenta algo tuyo cuando te pregunte y despídete bien.',
    beats: [
      'Jaja, sí, vuelan. Conozco a Irene del trabajo, ¿y tú?',
      'Trabajamos en una editorial. Yo hago las portadas de los libros.',
      'Lo que más me gusta es cuando un autor ve su portada por primera vez. ¿Y tú a qué te dedicas?',
      '¡Qué interesante! Oye, voy a por algo de beber, que me he quedado sin nada.',
    ],
    flat: ['Sí, jaja.', 'Ajá.', 'Bueno…', '(sonríe y mira alrededor)'],
    bye: '¡Claro! Luego seguimos hablando.',
  },
];

/** Today's suggested practice: changes every day, the same for the whole day. */
export function practiceOfTheDay(date = new Date()) {
  const day = Math.floor(date.getTime() / 86_400_000);
  return scenarios[day % scenarios.length];
}

export const LEVEL_NAMES = { 1: 'Fácil', 2: 'Media', 3: 'Difícil' } as const;

/** The scenario to practise after a lesson, if there is one. */
export function scenarioAfter(lessonId: string) {
  return scenarios.find((s) => s.after === lessonId) ?? null;
}
