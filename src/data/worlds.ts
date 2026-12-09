import type { CandyName } from '@/theme';

export type LessonState = 'done' | 'current' | 'locked';

export type Lesson = {
  id: string;
  title: string;
  /** What Okio says about the lesson, in the first person, a little sarcastic. */
  okio: string;
  /** The real-world mission unlocked when the lesson is done. */
  mission: string;
  boss?: boolean;
};

/** How a world looks in 3D: ground colours, what grows there and what the boss stands on. */
export type Look = {
  ground: string;
  groundSide: string;
  terrace: string[];
  path: string;
  prop: 'acacia' | 'palm' | 'bamboo' | 'rock' | 'pine' | 'building';
  propColours: string[];
  boss: 'mound' | 'tree' | 'gate' | 'crater' | 'peak' | 'tower';
  sky: string;
};

export type World = {
  id: string;
  name: string;
  skill: string;
  colour: CandyName;
  look: Look;
  lessons: Lesson[];
};

const L = (id: string, title: string, okio: string, mission: string, boss = false): Lesson => ({ id, title, okio, mission, boss });

export const worlds: World[] = [
  {
    id: 'sabana',
    name: 'La sabana del small talk',
    skill: 'Hablar con humanos sin sudar',
    colour: 'pink',
    look: { ground: '#B6E35A', groundSide: '#86B81E', terrace: ['#C9EC7A', '#A6D84A', '#F5D58A'], path: '#FFF1D6', prop: 'acacia', propColours: ['#2E9E5B', '#7A4A2A'], boss: 'mound', sky: '#7DB9FF' },
    lessons: [
      L('sabana-1', 'Por qué da miedo (y por qué exageras)', 'Yo también creía que todos me miraban. Luego descubrí que miraban sus móviles.', 'Saluda y sonríe a 3 personas hoy. Sonreír, no enseñar los dientes.'),
      L('sabana-2', 'Mirar a los ojos sin parecer un asesino', 'Tengo ojos de canica y aun así miro mejor que tú. Vamos a arreglarlo.', 'Mira a los ojos al pagar y da las gracias. Sin pestañear raro.'),
      L('sabana-3', 'Saludar sin morir en el intento', 'Yo me enrollo en bola cuando me dicen «hola». Tú no tienes escamas. Sin excusas.', 'Comenta algo del lugar a alguien que espera contigo. El tiempo vale. Por esta vez.'),
      L('sabana-4', 'Preguntas que no mueren en un «sí»', 'Si preguntas «¿bien?», te dirán «bien». Y ahí muere todo. Lo he visto.', 'Haz una pregunta abierta a alguien. «¿Todo bien?» no cuenta.'),
      L('sabana-5', 'Escuchar de verdad, no solo esperar tu turno', 'Asentir pensando en la cena no es escuchar. Lo sé porque lo hago.', 'Haz 2 preguntas de seguimiento. Sin mirar el móvil entre medias.'),
      L('sabana-6', 'Hablar de ti sin contar tu biografía', 'Nadie ha pedido tu infancia. Pero tampoco quieren hablar con una pared.', 'Cuenta algo de tu día a alguien que conoces poco. Versión corta, por favor.'),
      L('sabana-7', 'Sobrevivir a un silencio incómodo (spoiler: se sobrevive)', 'El silencio no muerde. Yo tampoco. Casi nunca.', 'Aguanta una conversación de 3 minutos. Los silencios cuentan como minutos.'),
      L('sabana-8', 'Pedir algo sin pedir perdón cinco veces', 'Cinco «perdona» seguidos me agotan hasta a mí. Y duermo 18 horas.', 'Pide a un desconocido que te recomiende algo. Un solo «perdona», ¿eh?'),
      L('sabana-9', 'Salir de una conversación sin fingir una llamada', 'Tu móvil no ha sonado. Lo sabemos todos. Yo el primero.', 'Despídete de una conversación con elegancia. Sin llamadas falsas.'),
      L('sabana-10', 'El termitero: 5 minutos con un desconocido y cero huidas', 'Jefe final. Yo llevo las termitas. Tú llevas todo lo demás.', 'Habla 5 minutos con alguien nuevo. Esconderte en el baño no cuenta.', true),
    ],
  },
  {
    id: 'selva',
    name: 'La selva de los silencios incómodos',
    skill: 'Que la conversación no muera a los 10 segundos',
    colour: 'lime',
    look: { ground: '#4FC48A', groundSide: '#2E9468', terrace: ['#6DD6A0', '#3FB37C', '#BFE9C9'], path: '#F3E3C3', prop: 'palm', propColours: ['#1F8A5A', '#8A5A33'], boss: 'tree', sky: '#8FD9C8' },
    lessons: [
      L('selva-1', 'De «¿qué tal?» a algo interesante', 'El «¿qué tal?» es el aperitivo. No te quedes en el aperitivo.', 'Convierte un «¿qué tal?» en una conversación de 2 minutos.'),
      L('selva-2', 'El arte de los temas puente', 'Saltar de rama en rama es mi especialidad. Bueno, la de los monos. Pero te enseño.', 'Cambia de tema con naturalidad en una charla.'),
      L('selva-3', 'Contar una historia corta que enganche', 'Nadie quiere el director\'s cut. Quiere el tráiler.', 'Cuenta una anécdota de menos de un minuto.'),
      L('selva-4', 'Hacer que el otro hable de lo que le apasiona', 'Encuentra su tema favorito y siéntate a disfrutar. Yo hago eso con las hormigas.', 'Descubre qué le apasiona a alguien.'),
      L('selva-5', 'Humor sin pasarte de frenada', 'El sarcasmo es como el picante: un poco, bien. Mucho, urgencias. Lo digo yo.', 'Haz reír a alguien con algo amable.'),
      L('selva-6', 'Estar de acuerdo sin ser un loro', 'Decir «totalmente» diez veces no es una opinión.', 'Añade tu punto de vista en una charla en vez de solo asentir.'),
      L('selva-7', 'Discrepar sin que arda la selva', 'Puedes no estar de acuerdo y seguir cayendo bien. Yo discrepo de todo y mírame.', 'Di con respeto que piensas distinto sobre algo pequeño.'),
      L('selva-8', 'Recordar nombres (y usarlos)', 'Yo me sé el nombre de cada termita. Tú puedes con uno.', 'Usa el nombre de alguien nuevo dos veces en la conversación.'),
      L('selva-9', 'Conversaciones en grupo sin desaparecer', 'En grupo yo me camuflo como una piña. No lo recomiendo.', 'Aporta tres veces en una conversación de grupo.'),
      L('selva-10', 'El árbol gigante: 10 minutos sin silencios eternos', 'Jefe final. Diez minutos. Yo cuento los segundos de silencio.', 'Mantén una conversación de 10 minutos.', true),
    ],
  },
  {
    id: 'bambu',
    name: 'El bosque de bambú de las entrevistas',
    skill: 'Venderte sin parecer un anuncio',
    colour: 'blue',
    look: { ground: '#9FD6B8', groundSide: '#6FB394', terrace: ['#B8E6CB', '#8CCAA8', '#E8F3DA'], path: '#F7F0DC', prop: 'bamboo', propColours: ['#58B07A', '#3E8F5E'], boss: 'gate', sky: '#A9CFF5' },
    lessons: [
      L('bambu-1', 'Tu historia en 60 segundos', 'Si no cabe en un minuto, es una novela. Y nadie ha pedido una novela.', 'Cuenta quién eres en 60 segundos a alguien de confianza.'),
      L('bambu-2', 'Hablar de tus logros sin sonar a creído', 'Presumir con datos es contar. Presumir sin datos es presumir.', 'Escribe tres logros con un número cada uno.'),
      L('bambu-3', 'El método STAR sin parecer un robot', 'Situación, tarea, acción, resultado. Como yo buscando comida.', 'Prepara una historia STAR y dila en voz alta.'),
      L('bambu-4', '«¿Cuál es tu mayor defecto?»', '«Soy demasiado perfeccionista» no cuela. Ni a mí.', 'Prepara una respuesta honesta a esa pregunta.'),
      L('bambu-5', 'Lenguaje corporal que dice «contrátame»', 'Yo enrollado en bola transmito «no». Tú, espalda recta.', 'Grábate respondiendo una pregunta y revisa tu postura.'),
      L('bambu-6', 'Controlar los nervios antes de entrar', 'Respira. Yo respiro. Luego me enrollo, pero respiro.', 'Practica la respiración 4-6 antes de una situación que te ponga nerviosa.'),
      L('bambu-7', 'Hacer buenas preguntas al final', '«No, ninguna» es la respuesta equivocada. Siempre.', 'Prepara dos preguntas para una entrevista.'),
      L('bambu-8', 'Hablar de dinero sin morir', 'El dinero incomoda a todos. Por eso gana quien lo dice claro.', 'Ensaya en voz alta cómo dirías tu salario deseado.'),
      L('bambu-9', 'Entrevistas por videollamada', 'La cámara a la altura de los ojos. No de tu papada. Ni de la mía.', 'Haz una videollamada de prueba y revisa luz y cámara.'),
      L('bambu-10', 'La puerta del bosque: entrevista simulada', 'Jefe final. Yo hago de entrevistador. Soy muy exigente.', 'Haz una entrevista simulada completa con alguien.', true),
    ],
  },
  {
    id: 'volcan',
    name: 'El volcán de las presentaciones',
    skill: 'Hablar en público sin desmayarte',
    colour: 'yellow',
    look: { ground: '#F2A07B', groundSide: '#C9704F', terrace: ['#F7B996', '#E58A68', '#FFD9A8'], path: '#FFE7C7', prop: 'rock', propColours: ['#7A4E6E', '#FF7A3D'], boss: 'crater', sky: '#FFB59A' },
    lessons: [
      L('volcan-1', 'Por qué el miedo escénico es normal', 'El corazón a mil no es pánico. Es tu cuerpo preparándose. El mío también lo hace.', 'Di en voz alta «esto es energía, no miedo» antes de hablar en público.'),
      L('volcan-2', 'Empezar fuerte en los primeros 10 segundos', '«Hola, me llamo…» y ya han dejado de escuchar. Empieza con algo que importe.', 'Escribe tres posibles primeras frases para una presentación.'),
      L('volcan-3', 'Estructura: una idea, tres apoyos', 'Si dices diez cosas, recordarán cero. Lo dice la ciencia y mi memoria.', 'Resume una presentación en una idea y tres apoyos.'),
      L('volcan-4', 'La voz: volumen, ritmo y pausas', 'Hablar rápido es como correr con lava: nadie te sigue.', 'Lee un texto en voz alta con tres pausas a propósito.'),
      L('volcan-5', 'Qué hacer con las manos', 'Bolsillos no. Brazos cruzados tampoco. Yo no tengo ese problema.', 'Practica una explicación usando gestos abiertos.'),
      L('volcan-6', 'Mirar al público sin morir', 'Mira a una persona por frase. No a todos a la vez. Nadie puede.', 'Habla delante de 2 o 3 personas mirando a cada una.'),
      L('volcan-7', 'Cuando te quedas en blanco', 'Te quedas en blanco, respiras, miras tus notas. Nadie se ha dado cuenta. De verdad.', 'Ensaya qué dirás si te quedas en blanco.'),
      L('volcan-8', 'Responder preguntas difíciles', '«Buena pregunta» compra tiempo. Úsalo con moderación.', 'Pide a alguien que te haga una pregunta difícil sobre tu tema.'),
      L('volcan-9', 'Contar historias que se recuerdan', 'Los datos informan, las historias se quedan. Como yo.', 'Añade una historia corta a una presentación.'),
      L('volcan-10', 'El cráter: presenta 3 minutos', 'Jefe final. Tres minutos en el cráter. Yo traigo palomitas.', 'Presenta algo durante 3 minutos delante de alguien.', true),
    ],
  },
  {
    id: 'montana',
    name: 'La montaña de la persuasión',
    skill: 'Convencer sin manipular (mucho)',
    colour: 'purple',
    look: { ground: '#B9A8F0', groundSide: '#8C78D6', terrace: ['#CFC2F7', '#A893EA', '#F1EEFF'], path: '#FFFFFF', prop: 'pine', propColours: ['#4E6FB8', '#5A3F7A'], boss: 'peak', sky: '#C7B8FF' },
    lessons: [
      L('montana-1', 'Entender antes de convencer', 'Nadie cambia de opinión porque le grites. Ni siquiera yo, y soy muy razonable.', 'Pregunta a alguien por qué piensa lo que piensa, sin rebatir.'),
      L('montana-2', 'Encontrar lo que el otro quiere de verdad', 'Lo que piden y lo que quieren no siempre coincide. Yo pido hormigas, quiero cariño.', 'Descubre la necesidad real detrás de una petición.'),
      L('montana-3', 'Argumentos con historias y datos', 'Un dato sin historia aburre. Una historia sin dato no convence. Junta los dos.', 'Defiende una idea con un dato y una historia.'),
      L('montana-4', 'Pedir lo que quieres con claridad', 'Las indirectas no funcionan. Te lo digo directamente.', 'Pide algo que quieras de forma clara y concreta.'),
      L('montana-5', 'Decir que no sin culpa', '«No» es una frase completa. Yo la digo mucho.', 'Di que no a algo pequeño sin justificarte de más.'),
      L('montana-6', 'Negociar sin pelear', 'Negociar no es ganar. Es que los dos salgáis contentos. Bueno, contentos-ish.', 'Negocia algo pequeño: un plan, un precio, un turno.'),
      L('montana-7', 'Manejar objeciones', 'Una objeción es una pregunta disfrazada. Contéstala, no la ataques.', 'Ensaya respuestas a dos objeciones típicas.'),
      L('montana-8', 'Persuadir por escrito', 'Un mensaje largo no se lee. Uno corto con petición clara, sí.', 'Escribe un mensaje de 3 frases pidiendo algo.'),
      L('montana-9', 'Ética: convencer sin manipular', 'Si tienes que esconderlo, es manipulación. Yo no escondo nada. Salvo la cara.', 'Revisa un argumento tuyo: ¿lo dirías delante de todos?'),
      L('montana-10', 'La cima: convence a alguien de algo real', 'Jefe final en la cima. Hace frío. Convénceme de bajar.', 'Convence a alguien de algo que te importe, con respeto.', true),
    ],
  },
  {
    id: 'ciudad',
    name: 'La ciudad del networking',
    skill: 'Hacer contactos sin repartir tarjetas como loco',
    colour: 'okio',
    look: { ground: '#F7C6D9', groundSide: '#D894B2', terrace: ['#FBD9E6', '#EFA9C6', '#FFF1F6'], path: '#FFFFFF', prop: 'building', propColours: ['#7C5CFF', '#FF8FC4'], boss: 'tower', sky: '#FFC9DE' },
    lessons: [
      L('ciudad-1', 'Qué es el networking (y qué no)', 'No es pedir trabajo a desconocidos. Es hacer amigos con intereses en común.', 'Escribe a alguien con quien hace tiempo que no hablas.'),
      L('ciudad-2', 'Entrar en un evento sin conocer a nadie', 'Busca a la persona sola junto a la comida. Somos los más majos.', 'Ve a un evento y habla con una persona sola.'),
      L('ciudad-3', 'Unirte a un grupo que ya está hablando', 'Acércate, escucha, espera un hueco. No interrumpas como yo.', 'Únete a un grupo que ya está hablando.'),
      L('ciudad-4', 'Tu presentación en 15 segundos', 'Nombre, qué haces y una cosa interesante. Ya está. Más corto que mi cola.', 'Preséntate en 15 segundos a alguien nuevo.'),
      L('ciudad-5', 'Dar antes de pedir', 'Ayuda primero. Las termitas también funcionan así.', 'Comparte algo útil con alguien de tu sector.'),
      L('ciudad-6', 'LinkedIn sin ser cringe', 'Nadie quiere tu post de «lo que mi perro me enseñó sobre liderazgo».', 'Envía una invitación con un mensaje personal.'),
      L('ciudad-7', 'Hacer seguimiento sin agobiar', 'Un mensaje a los dos días. No cinco a las dos horas.', 'Haz seguimiento a alguien que conociste.'),
      L('ciudad-8', 'Pedir un café a alguien que admiras', 'Lo peor que puede pasar es un «no». Yo sobrevivo a muchos.', 'Pide un café o una llamada corta a alguien que admiras.'),
      L('ciudad-9', 'Mantener tu red viva', 'Las relaciones son como las plantas: si no las riegas, se secan. Yo soy un cactus.', 'Escribe a tres contactos solo para saber cómo están.'),
      L('ciudad-10', 'La torre: un evento entero', 'Jefe final. Un evento entero. Yo te espero en la azotea.', 'Ve a un evento y habla con tres personas nuevas.', true),
    ],
  },
];

/** A lesson is done once finished; the next one in order is current; the rest wait. */
export function lessonState(id: string, done: string[]): LessonState {
  if (done.includes(id)) return 'done';
  const all = worlds.flatMap((w) => w.lessons);
  const next = all.find((l) => !done.includes(l.id));
  return next?.id === id ? 'current' : 'locked';
}

/** Every lesson before this one, in path order (used to skip ahead with a test). */
export function lessonsBefore(id: string): Lesson[] {
  const all = worlds.flatMap((w) => w.lessons);
  return all.slice(0, Math.max(0, all.findIndex((l) => l.id === id)));
}

export function findLesson(id: string): { world: World; lesson: Lesson; index: number; worldIndex: number } | undefined {
  for (let w = 0; w < worlds.length; w++) {
    const index = worlds[w].lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { world: worlds[w], lesson: worlds[w].lessons[index], index, worldIndex: w };
  }
  return undefined;
}

/** Only world 1 has its full lessons written; the others show their path and open soon. */
export const playable = (id: string) => id.startsWith('sabana-');
