import type { Step } from './lessons';

/** Social style cards, revealed after the short reading in onboarding. */
export const styles = {
  chispa: {
    name: 'La chispa',
    colour: 'yellow',
    line: 'Llenas la sala de energía. Hablas con quien sea y haces reír.',
    strength: 'Romper el hielo y animar cualquier conversación.',
    challenge: 'Dejar hueco a los demás y escuchar hasta el final.',
  },
  puente: {
    name: 'El puente',
    colour: 'pink',
    line: 'Conectas a la gente. Te acuerdas de todo y haces que nadie se quede fuera.',
    strength: 'La empatía: la gente se siente cómoda contigo.',
    challenge: 'Hablar de ti y pedir lo que necesitas.',
  },
  radar: {
    name: 'El radar',
    colour: 'blue',
    line: 'Lo captas todo: lo que se dice y lo que no. Prefieres observar antes de entrar.',
    strength: 'Leer a las personas y elegir bien las palabras.',
    challenge: 'Dar el primer paso sin esperar el momento perfecto.',
  },
  brujula: {
    name: 'La brújula',
    colour: 'purple',
    line: 'Vas al grano. Sabes lo que quieres y lo explicas claro.',
    strength: 'Convencer con argumentos y llegar a acuerdos.',
    challenge: 'Ir más despacio y cuidar el lado emocional.',
  },
} as const;
export type StyleId = keyof typeof styles;

/** The short "reading": four questions, each answer leaning to one style. */
export const reading: { q: string; a: { text: string; style: StyleId }[] }[] = [
  {
    q: 'En una fiesta, normalmente…',
    a: [
      { text: 'Acabo hablando con medio mundo', style: 'chispa' },
      { text: 'Presento a gente que no se conoce', style: 'puente' },
      { text: 'Me quedo observando un rato', style: 'radar' },
      { text: 'Busco a quien me interesa conocer', style: 'brujula' },
    ],
  },
  {
    q: 'Alguien te cuenta un problema. Tú…',
    a: [
      { text: 'Intento hacerle reír', style: 'chispa' },
      { text: 'Le escucho y me pongo en su lugar', style: 'puente' },
      { text: 'Noto lo que no está diciendo', style: 'radar' },
      { text: 'Le ayudo a buscar una solución', style: 'brujula' },
    ],
  },
  {
    q: 'Antes de una conversación importante…',
    a: [
      { text: 'Improviso, ya saldrá', style: 'chispa' },
      { text: 'Pienso en cómo se sentirá la otra persona', style: 'puente' },
      { text: 'Imagino todos los escenarios posibles', style: 'radar' },
      { text: 'Preparo mis puntos clave', style: 'brujula' },
    ],
  },
  {
    q: 'Tu superpoder social es…',
    a: [
      { text: 'La energía', style: 'chispa' },
      { text: 'La empatía', style: 'puente' },
      { text: 'La intuición', style: 'radar' },
      { text: 'La claridad', style: 'brujula' },
    ],
  },
];

export const whyOptions = ['Trabajo y entrevistas', 'Hacer amigos', 'Clase o universidad', 'Citas', 'Confianza en general'];

export const comfortOptions = [
  'Facilísimo, soy un loro',
  'Bien, si el otro pone de su parte',
  'Depende del día',
  'Me cuesta bastante',
  'Prefiero enrollarme en bola',
];

export const hardOptions = ['Saludar a alguien nuevo', 'Mantener la conversación', 'Hablar en grupo', 'Hablar en público', 'Decir que no', 'Entrevistas de trabajo'];

export const minuteOptions = [
  { m: 3, label: '3 min al día', okio: 'Lo justo para no sentirte culpable.' },
  { m: 5, label: '5 min al día', okio: 'Lo que tardas en elegir serie.' },
  { m: 10, label: '10 min al día', okio: 'Ahora sí nos entendemos.' },
  { m: 15, label: '15 min al día', okio: '¿Quién eres? ¿Una persona productiva?' },
];

/** A taste of a real lesson before the paywall (from "Saludar sin morir en el intento"). */
export const taste: Step[] = [
  {
    kind: 'idea',
    title: 'Empieza por lo que compartís',
    text: 'La forma más fácil de abrir una conversación es comentar algo que los dos estáis viviendo: el sitio, la cola, el tiempo. No necesitas una frase brillante, solo una puerta.',
  },
  {
    kind: 'choice',
    prompt: 'Estás en la cola de un café que no avanza. ¿Cómo abres?',
    options: ['«¿Siempre va tan lento o hoy es especial?»', '«Hola. ¿Cuál es tu mayor miedo?»', 'No decir nada nunca jamás'],
    correct: 0,
    right: 'Eso es. Algo del momento, con una pregunta fácil. Ya has empezado.',
    wrong: 'Demasiado profundo o demasiado silencio. Comenta algo de la cola.',
  },
  {
    kind: 'say',
    prompt: 'Sonríe y dilo en voz alta:',
    line: 'Qué cola, ¿eh? ¿Vienes mucho por aquí?',
    tip: 'Dilo un poco más despacio de lo que te sale. Los nervios aceleran.',
  },
];
