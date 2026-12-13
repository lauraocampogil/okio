import { supabase } from './supabase';
import { SKILL_NAMES, type Scenario, type Skill } from '@/data/practice';

/**
 * The brain of a practice conversation.
 * With Supabase configured, the character and Okio's coaching come from the `practice` edge function
 * (an AI model with the scenario and the skills as its brief). Without it, or if the call fails,
 * a local simulator answers, so the feature always works.
 */

export type Msg = { from: 'them' | 'you'; text: string };
export type Turn = { reply: string; tip: string; done: boolean };

/** How many of your messages a practice lasts: start, middle, the wrap-up signal and the goodbye. */
export const ROUNDS = 6;
export type Review = {
  /** 0–100 */
  score: number;
  skills: { skill: Skill; name: string; level: 0 | 1 | 2 | 3 }[];
  good: string;
  tryNext: string;
  okio: string;
  /** chess.com-style review: one entry per message you sent (i starts at 1) */
  moves?: Move[];
};

export type Mark = 'brillante' | 'bien' | 'mejorable';
export type Move = { i: number; mark: Mark; note: string; better?: string };

const OPEN = /(^|[^\p{L}])(qu[eé]|c[oó]mo|por qu[eé]|cu[aá]l(es)?|d[oó]nde|cu[aá]ndo|qui[eé]n)(?=[^\p{L}]|$)/iu;
const BYE = /(te dejo|me voy|me tengo que ir|hablamos|luego seguimos|nos vemos|hasta luego|adi[oó]s|que (te )?vaya|suerte con|que tengas (un )?buen)/i;
const FAKE = /(me llaman|me est[aá]n llamando|tengo una llamada)/i;
const SELF = /(^|[^\p{L}])(yo|me|mi|mis|conmigo)(?=[^\p{L}]|$)/iu;

/** What a message does, in simple signals. */
export function analyse(text: string, lastThem: string) {
  const t = text.trim();
  const words = t.split(/\s+/).filter(Boolean);
  const question = t.includes('?');
  const open = question && OPEN.test(t);
  const theirWords = new Set(
    lastThem
      .toLowerCase()
      .replace(/[^\p{L}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 4),
  );
  const echo = words.some((w) => theirWords.has(w.toLowerCase().replace(/[^\p{L}]/gu, '')));
  return {
    question,
    open,
    closed: question && !open,
    echo,
    self: SELF.test(t) && words.length >= 5,
    short: words.length < 3,
    long: words.length > 45,
    bye: BYE.test(t),
    fake: FAKE.test(t),
  };
}

function coachTip(a: ReturnType<typeof analyse>, sc: Scenario, turn: number): string {
  if (a.fake) return 'Fingir una llamada se nota. Prueba: «Bueno, te dejo», algo de lo que te ha contado y una despedida.';
  if (a.bye) return 'Buena salida. Si añades algo de lo que te contó, la despedida queda todavía mejor.';
  if (a.short && !a.question) return 'Tu mensaje es muy corto y no le das nada de lo que tirar. Añade un detalle o una pregunta.';
  if (a.closed) return 'Esa pregunta se responde con un «sí» o un «no». Prueba a empezar con «qué» o «cómo».';
  if (a.open && a.echo) return '¡Muy bien! Has cogido sus palabras y le has hecho una pregunta que abre.';
  if (a.open) return 'Buena pregunta que abre. Ahora escucha la palabra más interesante de su respuesta.';
  if (a.long) return 'Has contado mucho de golpe. En una primera charla, mejor un detalle y devolver la pregunta.';
  if (a.self && !a.question) return 'Bien contado. Ahora devuélvele la pelota con una pregunta.';
  if (turn === 0 && sc.skills.includes('abrir')) return 'Para empezar, comenta algo que estáis viviendo y termina con una pregunta.';
  return 'Intenta terminar con una pregunta sobre algo que te haya dicho.';
}

/**
 * Offline character. Every conversation has a start, a middle and an end:
 * good messages move the story through `beats`, flat ones get a short answer, and either way the
 * character gives a wrap-up signal near the end and says goodbye, so you are never left hanging.
 */
function simulate(sc: Scenario, history: Msg[]): Turn {
  const you = history.filter((m) => m.from === 'you');
  const n = you.length;
  const last = you[n - 1]?.text ?? '';
  const lastThem = [...history].reverse().find((m) => m.from === 'them')?.text ?? '';
  const a = analyse(last, lastThem);
  const tip = coachTip(a, sc, n - 1);
  const wrapped = history.some((m) => m.from === 'them' && m.text === wrapLine(sc));

  // you say goodbye (after at least two messages), or the character already gave the wrap-up signal: goodbye, the end
  if ((a.bye && !a.fake && n >= 2) || wrapped) return { reply: sc.bye, tip, done: true };
  if (a.fake) return { reply: '¿Ah, sí? Yo no he oído nada… bueno, vale. ¡Hasta luego!', tip, done: true };
  // the wrap-up moment: the character signals they have to go, so you can say goodbye
  if (n >= ROUNDS - 1) return { reply: wrapLine(sc), tip, done: false };

  const goodSoFar = you.filter((m) => {
    const before = history.slice(0, history.indexOf(m)).reverse().find((x) => x.from === 'them')?.text ?? '';
    const x = analyse(m.text, before);
    return !x.short || x.question;
  }).length;
  // a real person only goes cold when you give them almost nothing; a yes/no question still gets a friendly answer
  const good = !a.short || a.question;
  if (!good) return { reply: sc.flat[(n - 1) % sc.flat.length], tip, done: false };
  // the story's beats, without the last one (that is the wrap-up)
  const story = sc.beats.slice(0, -1);
  return { reply: story[Math.min(goodSoFar - 1, story.length - 1)] ?? story[0], tip, done: false };
}

/** The character's "I have to go" line: the last beat of the story. */
export function wrapLine(sc: Scenario) {
  return sc.beats[sc.beats.length - 1];
}

/** One turn: the character's answer to your last message, plus Okio's tip. */
export async function talk(sc: Scenario, history: Msg[]): Promise<Turn> {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('practice', { body: { mode: 'turn', scenario: sc, history } });
      if (!error && data && typeof data.reply === 'string') return { reply: data.reply, tip: data.tip ?? '', done: !!data.done };
    } catch {
      // fall through to the simulator
    }
  }
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 700)); // typing time
  return simulate(sc, history);
}

/** A simple better version for the offline review. */
function betterLine(a: ReturnType<typeof analyse>, lastThem: string): string {
  const word = lastThem
    .replace(/[()¡!¿?.,…]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 5)
    .slice(-1)[0];
  if (a.fake) return 'Bueno, te dejo, que se me hace tarde. ¡Me ha encantado hablar contigo!';
  if (lastThem.includes('?')) return 'Contesta con un detalle tuyo y devuélvele la pregunta: «Yo… ¿y a ti qué es lo que más te gusta?»';
  if (word) return `¿${word[0].toUpperCase()}${word.slice(1).toLowerCase()}? Cuéntame más, ¿cómo fue?`;
  if (a.closed) return '¿Qué es lo que más te gusta de eso?';
  return 'Añade un detalle tuyo y termina con una pregunta: «Yo… ¿y tú?»';
}

/** Feedback at the end, skill by skill. */
export async function review(sc: Scenario, history: Msg[]): Promise<Review> {
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('practice', { body: { mode: 'review', scenario: sc, history } });
      if (!error && data && typeof data.score === 'number') return data as Review;
    } catch {
      // fall through
    }
  }
  const you = history.filter((m) => m.from === 'you');
  const stats = you.map((m) => analyse(m.text, [...history.slice(0, history.indexOf(m))].reverse().find((x) => x.from === 'them')?.text ?? ''));
  const count = (f: (a: ReturnType<typeof analyse>, i: number) => boolean) => stats.filter(f).length;
  const level = (n: number, max: number): 0 | 1 | 2 | 3 => (n <= 0 ? 0 : n >= max ? 3 : n >= Math.ceil(max / 2) ? 2 : 1);
  const per: Record<Skill, 0 | 1 | 2 | 3> = {
    abrir: stats[0] ? (stats[0].question ? (stats[0].open ? 3 : 2) : 1) : 0,
    preguntas: level(count((a) => a.open), 3),
    escuchar: level(count((a) => a.echo), 2),
    contar: level(count((a) => a.self && !a.long), 2),
    silencio: level(count((a, i) => i > 0 && (a.echo || a.open)), 2),
    pedir: level(count((a) => a.question && !a.short), 1),
    salir: stats.some((a) => a.fake) ? 0 : stats.some((a) => a.bye) ? (stats.some((a) => a.bye && a.echo) ? 3 : 2) : 0,
  };
  const skills = sc.skills.map((sk) => ({ skill: sk, name: SKILL_NAMES[sk], level: per[sk] }));
  const score = Math.round((skills.reduce((s, x) => s + x.level, 0) / (skills.length * 3)) * 100);
  const best = you.find((m, i) => stats[i].open && stats[i].echo) ?? you.find((m, i) => stats[i].open);
  const weakest = [...skills].sort((a, b) => a.level - b.level)[0];
  const tips: Record<Skill, string> = {
    abrir: 'Empieza comentando algo que compartís y termina con una pregunta fácil.',
    preguntas: 'Haz más preguntas con «qué» o «cómo»: invitan a contar en vez de responder «sí».',
    escuchar: 'Coge una palabra de lo que te dicen y pregunta por ella. Así demuestras que escuchas.',
    contar: 'Cuando te pregunten, añade un detalle tuyo y devuelve la pregunta.',
    silencio: 'Ante un silencio, vuelve a algo que la otra persona dijo antes.',
    pedir: 'Pide en una sola frase, con un único «perdona».',
    salir: 'Despídete en tres tiempos: «Bueno…», algo de lo que te contó y un deseo.',
  };
  const moves: Move[] = you.map((m, k) => {
    const a = stats[k];
    const lastThem = [...history.slice(0, history.indexOf(m))].reverse().find((x) => x.from === 'them')?.text ?? '';
    if (a.open && a.echo) return { i: k + 1, mark: 'brillante', note: 'Retomaste sus palabras y le hiciste una pregunta que abre. Así se nota que escuchas.' };
    if (a.open || (a.self && !a.long) || a.bye) return { i: k + 1, mark: 'bien', note: a.bye ? 'Buena despedida, clara y amable.' : a.open ? 'Pregunta que invita a contar.' : 'Contaste algo tuyo con un detalle.' };
    return { i: k + 1, mark: 'mejorable', note: coachTip(a, sc, k), better: betterLine(a, lastThem) };
  });
  return {
    moves,
    score,
    skills,
    good: best ? `Tu mejor momento: «${best.text}». Ahí se notó que tenías curiosidad de verdad.` : 'Te has lanzado a hablar, y eso ya es lo más difícil.',
    tryNext: tips[weakest.skill],
    okio: score >= 75 ? '¡Lo has hecho genial! Yo me habría hecho bola en la segunda frase.' : score >= 40 ? 'Bien hecho. Cada conversación te sale un poco mejor, de verdad.' : 'Lo importante es que lo has intentado. La próxima sale mejor, te lo prometo.',
  };
}
