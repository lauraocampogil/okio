/** How you feel today (the daily check-in that cares for you, and for Okio). */
export const moods = [
  { n: 1, face: '😣', label: 'Fatal', okio: 'Gracias por decírmelo. Hoy vamos despacio.' },
  { n: 2, face: '😕', label: 'Regular', okio: 'Regular también vale. No hace falta brillar todos los días.' },
  { n: 3, face: '😐', label: 'Normal', okio: 'Normal. Mi estado favorito.' },
  { n: 4, face: '🙂', label: 'Bien', okio: 'Me alegro.' },
  { n: 5, face: '😄', label: 'Genial', okio: '¿Genial? Apúntalo.' },
];

/** What Okio brings back from an adventure. */
export const stories = [
  'He conocido a un suricato que hablaba muy alto. Le he dicho «hola» y he huido. Progreso.',
  'He encontrado un hormiguero con wifi. No me ha dado la contraseña. Ni las hormigas.',
  'Un elefante me ha preguntado la hora. Le he contestado con una pregunta abierta. Ahora somos amigos.',
  'Me he perdido. He pedido indicaciones con un solo «perdona». Estoy orgulloso.',
  'He visto una puesta de sol preciosa. No se lo he contado a nadie. Hasta ahora.',
  'He aguantado un silencio incómodo con una jirafa durante 4 segundos. Ella también lo pasó mal.',
  'He vuelto con monedas. No preguntes de dónde. Vale, de debajo de una piedra.',
  'Un pangolín de otra sabana me ha dicho que soy muy majo. Me he enrollado en bola. Pero sonriendo.',
];

/** What Okio says depending on his mood. */
export function moodLine(mood: number) {
  if (mood >= 80) return 'Estoy de buen humor.';
  if (mood >= 50) return 'Estoy bien. Unas hormigas no me vendrían mal.';
  if (mood >= 25) return 'Me siento un poco solo.';
  return 'Estoy hecho una bola. Cuéntame cómo estás.';
}
