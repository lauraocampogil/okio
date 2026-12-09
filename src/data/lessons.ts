/**
 * Lessons for world 1, La sabana del small talk.
 *
 * Built like Duolingo or Ziggy: almost no reading. You answer first, then get one short line explaining why.
 * Questioning yourself and getting instant feedback is what makes it stick (retrieval practice).
 * Every lesson: a short line from Okio, 5–6 quick questions of mixed kinds, then one line to say out loud.
 *
 * Kinds:
 * - tf: true or myth. One statement, tap Verdad or Mito.
 * - choice: what would you do / which sounds better. 2–3 short options.
 * - fill: complete the sentence with one of the chips.
 * - say: one line to say out loud.
 * `why` is the one-line takeaway shown after answering (right or wrong).
 */

export type Step =
  | { kind: 'okio'; text: string }
  | { kind: 'idea'; title: string; text: string; source?: string }
  | { kind: 'tf'; statement: string; answer: boolean; why: string; source?: string }
  | { kind: 'choice'; prompt: string; options: string[]; correct: number; why: string; right?: string; wrong?: string }
  | { kind: 'fill'; before: string; after: string; options: string[]; correct: number; why: string }
  | { kind: 'say'; prompt: string; line: string; tip: string };

export const lessonSteps: Record<string, Step[]> = {
  'sabana-1': [
    { kind: 'okio', text: 'Empezamos por el miedo. El tuyo y el mío.' },
    { kind: 'tf', statement: 'Cuando haces algo raro, casi todo el mundo se da cuenta.', answer: false, why: 'La gente nota mucho menos de lo que crees. Están pensando en sí mismos.', source: 'Gilovich, 2000' },
    { kind: 'choice', prompt: 'Tienes una mancha en la camiseta. ¿Cuántos se fijan?', options: ['Todos', 'Bastantes menos de los que crees', 'Nadie nunca'], correct: 1, why: 'Ni todos ni nadie: menos de los que tu cabeza imagina.' },
    { kind: 'tf', statement: 'Después de hablar con alguien nuevo, solemos pensar que le hemos caído peor de lo que le hemos caído.', answer: true, why: 'Se llama brecha de simpatía. Le caíste mejor de lo que crees.', source: 'Boothby, 2018' },
    { kind: 'fill', before: 'Los demás están más pendientes de', after: 'que de ti.', options: ['sí mismos', 'tu ropa', 'tus fallos'], correct: 0, why: 'Exacto. Cada uno va con su propia película.' },
    { kind: 'choice', prompt: 'Sales de una charla pensando «he sido rarísima». ¿Qué es lo más probable?', options: ['Que caíste bien', 'Que te odian'], correct: 0, why: 'Tu crítico interno exagera. Bastante.' },
    { kind: 'say', prompt: 'Dilo en voz alta:', line: 'Nadie me mira tanto como creo.', tip: 'Decirlo en voz alta convence más que pensarlo.' },
  ],
  'sabana-2': [
    { kind: 'okio', text: 'Ojos. Los tienes. Vamos a usarlos.' },
    { kind: 'tf', statement: 'Para mostrar interés, hay que mirar fijamente sin parar.', answer: false, why: 'Mirar sin parar incomoda. Mira, aparta un momento y vuelve.' },
    { kind: 'choice', prompt: '¿Cuándo miras más a los ojos?', options: ['Cuando escuchas', 'Cuando hablas'], correct: 0, why: 'Escuchando se mira más. Hablando, un poco menos es natural.' },
    { kind: 'fill', before: 'Si mirar a los ojos te cuesta, alterna entre los ojos y', after: '.', options: ['la boca', 'el techo', 'el móvil'], correct: 0, why: 'Ojo, ojo, boca. Desde fuera parece contacto visual normal.' },
    { kind: 'choice', prompt: 'Pagas en una tienda. ¿Qué haces?', options: ['Miro al datáfono', 'Miro a los ojos y digo gracias'], correct: 1, why: 'Dos segundos de mirada y un gracias. Ya está.' },
    { kind: 'tf', statement: 'Apartar la mirada de vez en cuando es de mala educación.', answer: false, why: 'Al contrario: hace la conversación más cómoda para los dos.' },
    { kind: 'say', prompt: 'Mírate en la pantalla y dilo:', line: 'Gracias, que tengas buen día.', tip: 'Sostén la mirada mientras lo dices. Suelta al terminar.' },
  ],
  'sabana-3': [
    { kind: 'okio', text: 'Hoy toca saludar. Yo me enrollaría. Tú no.' },
    { kind: 'choice', prompt: 'Cola de un café que no avanza. ¿Cómo abres?', options: ['«¿Siempre va tan lento?»', '«¿Cuál es tu mayor miedo?»', 'Silencio'], correct: 0, why: 'Comenta algo que estáis viviendo los dos. Es la puerta más fácil.' },
    { kind: 'tf', statement: 'Para empezar una conversación necesitas una frase brillante.', answer: false, why: 'Basta con algo del momento. Nadie espera un monólogo.' },
    { kind: 'choice', prompt: '¿Cuál deja la conversación más fácil de seguir?', options: ['«Hace frío.»', '«Hace frío, ¿eh? ¿Tú también sin chaqueta?»'], correct: 1, why: 'La pregunta al final le da algo fácil que responder.' },
    { kind: 'fill', before: 'Sonríe, comenta algo del momento y', after: '.', options: ['haz una pregunta', 'vete', 'habla del tiempo diez minutos'], correct: 0, why: 'Sonrisa, comentario, pregunta. La fórmula que casi nunca falla.' },
    { kind: 'tf', statement: 'A la mayoría de la gente le molesta que un desconocido le hable.', answer: false, why: 'Solemos subestimar cuánto disfrutan los demás una charla corta.', source: 'Epley y Schroeder, 2014' },
    { kind: 'say', prompt: 'Sonríe y dilo:', line: 'Qué cola, ¿eh? ¿Vienes mucho por aquí?', tip: 'Un poco más despacio de lo que te sale. Los nervios aceleran.' },
  ],
  'sabana-4': [
    { kind: 'okio', text: 'Preguntas. Las buenas. No las que mueren en un «sí».' },
    { kind: 'choice', prompt: '¿Cuál es una pregunta abierta?', options: ['«¿Te gustó la peli?»', '«¿Qué te gustó de la peli?»'], correct: 1, why: 'Con «qué» o «cómo» hay que contar algo, no solo decir sí.' },
    { kind: 'tf', statement: 'La gente que hace más preguntas suele caer mejor.', answer: true, why: 'Sobre todo si son preguntas de verdad, no de trámite.', source: 'Huang, 2017' },
    { kind: 'fill', before: 'Las preguntas abiertas suelen empezar por', after: '.', options: ['qué o cómo', '¿verdad que…?', 'sí o no'], correct: 0, why: 'Qué, cómo, cuál, por qué. Invitan a contar.' },
    { kind: 'choice', prompt: 'Te dice que se acaba de mudar. ¿Qué preguntas?', options: ['«¿Te gusta?»', '«¿Qué te ha traído aquí?»'], correct: 1, why: 'Le das pie a contar su historia.' },
    { kind: 'choice', prompt: '¿Cuál de estos temas suele funcionar con alguien nuevo?', options: ['Su sueldo', 'Qué hace en su tiempo libre', 'Su ex'], correct: 1, why: 'De dónde es, a qué se dedica, qué le gusta hacer, qué planes tiene. Seguros.' },
    { kind: 'say', prompt: 'Tres preguntas abiertas seguidas:', line: '¿Qué te trae por aquí? ¿Cómo empezaste? ¿Qué es lo que más te gusta?', tip: 'Fíjate en cómo suena a curiosidad de verdad.' },
  ],
  'sabana-5': [
    { kind: 'okio', text: 'Escuchar. No esperar tu turno. Hay diferencia.' },
    { kind: 'choice', prompt: '«He empezado a hacer cerámica.» ¿Qué respondes?', options: ['«Yo dormí todo el finde.»', '«¿Qué fue lo primero que hiciste?»'], correct: 1, why: 'Eso es una pregunta de seguimiento: demuestra que escuchaste.' },
    { kind: 'tf', statement: 'Asentir mucho es la mejor prueba de que escuchas.', answer: false, why: 'Asentir lo hace cualquiera. Preguntar sobre lo que te dicen, solo quien escucha.' },
    { kind: 'fill', before: 'Resume lo que te han dicho y', after: '.', options: ['haz una pregunta', 'cambia de tema', 'cuenta lo tuyo'], correct: 0, why: '«O sea que cambiaste de carrera. ¿Cómo lo decidiste?»' },
    { kind: 'tf', statement: 'Las preguntas de seguimiento son las que más hacen que caigas bien.', answer: true, why: 'Más que cualquier otro tipo de pregunta.', source: 'Huang, 2017' },
    { kind: 'choice', prompt: '«Me voy a Japón en verano.» ¿Mejor respuesta?', options: ['«Qué bien. ¿Qué es lo que más ganas tienes de ver?»', '«Yo fui a Italia.»'], correct: 0, why: 'Usa algo de lo que te dicen y pregunta más.' },
    { kind: 'say', prompt: 'Responde en voz alta:', line: 'Qué bien. ¿Y qué es lo que más ganas tienes de ver?', tip: 'Las mejores preguntas repiten una palabra de lo que te han dicho.' },
  ],
  'sabana-6': [
    { kind: 'okio', text: 'Hablar de ti. Sin contar tu vida entera.' },
    { kind: 'choice', prompt: '«¿Qué tal el finde?»', options: ['«Bien.»', '«Bien, fui a un concierto pequeño. ¿Y tú?»', 'El finde entero, hora a hora'], correct: 1, why: 'Un detalle tuyo y la pelota de vuelta.' },
    { kind: 'tf', statement: 'Contar algo personal hace que la otra persona también se abra.', answer: true, why: 'Es recíproco: tú cuentas un poco, la otra persona también.', source: 'Collins y Miller, 1994' },
    { kind: 'fill', before: 'Un detalle, cómo te sentiste y', after: '.', options: ['una pregunta', 'tu currículum', 'un silencio'], correct: 0, why: 'Corto, personal y le das algo con lo que seguir.' },
    { kind: 'choice', prompt: '¿Cuál suena más cercano?', options: ['«Trabajo en marketing.»', '«Trabajo en marketing, me encanta cuando una idea rara funciona.»'], correct: 1, why: 'Ahora sabe algo de ti, no solo tu puesto.' },
    { kind: 'tf', statement: 'Cuanto más cuentes de golpe, más cercano pareces.', answer: false, why: 'Poco a poco funciona mejor. De golpe, abruma.' },
    { kind: 'say', prompt: 'Cuenta tu día en tres frases:', line: 'Hoy he probado un café nuevo. Me ha alegrado la mañana. ¿Tú tienes un sitio favorito?', tip: 'Cámbialo por algo tuyo. Funciona mejor con tu vida.' },
  ],
  'sabana-7': [
    { kind: 'okio', text: 'Silencios incómodos. Spoiler: se sobreviven.' },
    { kind: 'tf', statement: 'Un silencio de unos cuatro segundos ya empieza a sentirse incómodo.', answer: true, why: 'Pero lo sienten los dos. Y es normal.', source: 'Koudenburg, 2011' },
    { kind: 'choice', prompt: 'Se hace un silencio. ¿Qué es lo más natural?', options: ['Volver a algo que se dijo antes', 'Mirar el móvil'], correct: 0, why: 'Retomar un tema anterior es la salida más fácil.' },
    { kind: 'fill', before: 'Durante la charla, guárdate', after: 'que diga la otra persona.', options: ['dos o tres cosas', 'nada', 'todos los datos'], correct: 0, why: 'Son tu salvavidas para cuando llegue el silencio.' },
    { kind: 'choice', prompt: 'Antes te contó que entrena para un medio maratón. Silencio. ¿Qué dices?', options: ['«¿Y el tiempo?»', '«¿Cómo va el entrenamiento?»'], correct: 1, why: 'Le demuestras que te acordabas.' },
    { kind: 'tf', statement: 'Si hay un silencio, la conversación ha fracasado.', answer: false, why: 'Las pausas son parte de cualquier conversación normal.' },
    { kind: 'say', prompt: 'Tu frase salvavidas:', line: 'Oye, antes me decías que… ¿cómo acabó?', tip: 'Tenerla preparada hace que el silencio dé menos miedo.' },
  ],
  'sabana-8': [
    { kind: 'okio', text: 'Pedir cosas. Con un «perdona». Uno.' },
    { kind: 'tf', statement: 'Cuando pedimos ayuda, solemos acertar cuánta gente dirá que sí.', answer: false, why: 'Subestimamos mucho cuántos dirán que sí.', source: 'Flynn y Lake, 2008' },
    { kind: 'choice', prompt: '¿Cómo preguntas por una calle?', options: ['«Perdona, perdona, siento molestar…»', '«Perdona, ¿sabes dónde está la calle Mayor?»'], correct: 1, why: 'Un «perdona» y al grano. Más fácil de ayudar.' },
    { kind: 'fill', before: 'Al terminar, mejor', after: 'que «perdón por molestar».', options: ['«gracias»', '«lo siento»', 'nada'], correct: 0, why: 'Agradecer deja mejor sabor que disculparse.' },
    { kind: 'choice', prompt: '¿Qué hace que la gente quiera ayudarte más?', options: ['Decir que es tu primera vez', 'Pedirlo muy rápido'], correct: 0, why: 'A casi todos les gusta ayudar a quien empieza.' },
    { kind: 'tf', statement: 'Una petición concreta es más fácil de aceptar que una vaga.', answer: true, why: 'Cuanto más claro, más fácil decir que sí.' },
    { kind: 'say', prompt: 'Pide una recomendación:', line: 'Perdona, ¿me recomiendas algo? Es mi primera vez aquí.', tip: 'Un solo «perdona». Ya.' },
  ],
  'sabana-9': [
    { kind: 'okio', text: 'Salir de una conversación. Sin fingir una llamada.' },
    { kind: 'tf', statement: 'Las conversaciones suelen terminar justo cuando los dos quieren.', answer: false, why: 'Casi nunca. Muchas veces los dos querían terminar antes.', source: 'Mastroianni, 2021' },
    { kind: 'choice', prompt: '¿La salida más elegante?', options: ['Fingir una llamada', 'Resumir algo bonito y despedirte'], correct: 1, why: 'Terminar bien hace que te recuerden bien.' },
    { kind: 'fill', before: 'Agradece la charla, menciona algo suyo y', after: '.', options: ['despídete', 'pide su número', 'empieza otro tema'], correct: 0, why: '«Me ha encantado lo de tu viaje. ¡Disfruta de la fiesta!»' },
    { kind: 'choice', prompt: '¿Cuál es una buena salida?', options: ['«Bueno… pues… eso.»', '«Me ha gustado charlar, suerte con la entrevista. ¡Nos vemos!»'], correct: 1, why: 'Y además te acordabas de su entrevista.' },
    { kind: 'tf', statement: 'Despedirse primero es de mala educación.', answer: false, why: 'Suele ser un alivio para los dos.' },
    { kind: 'say', prompt: 'Tu frase de salida:', line: 'Me ha encantado hablar contigo. Te dejo seguir, ¡que vaya genial!', tip: 'Sin excusas. No hacen falta.' },
  ],
  'sabana-10': [
    { kind: 'okio', text: 'El jefe final. Junta todo lo que sabes.' },
    { kind: 'choice', prompt: 'Primer paso con alguien nuevo en un evento:', options: ['Esperar a que te hable', 'Comentar algo del evento y preguntar'], correct: 1, why: 'Algo del momento y una pregunta.' },
    { kind: 'choice', prompt: '«Es mi primera vez en algo así.» ¿Y ahora?', options: ['«Yo vengo mucho.»', '«¿Qué te ha animado a venir?»'], correct: 1, why: 'Pregunta abierta y de seguimiento a la vez.' },
    { kind: 'fill', before: 'Si llega un silencio,', after: '.', options: ['retoma algo de antes', 'mira el móvil', 'vete al baño'], correct: 0, why: 'Para eso guardaste dos o tres cosas.' },
    { kind: 'tf', statement: 'Contar algo tuyo ayuda a que la otra persona se abra.', answer: true, why: 'Un detalle tuyo, y la pelota de vuelta.' },
    { kind: 'choice', prompt: 'Quieres seguir circulando. ¿Cómo sales?', options: ['«Bueno, adiós.»', '«Me ha gustado conocerte, suerte en tu primer evento.»'], correct: 1, why: 'Agradece, menciona algo suyo y despídete.' },
    { kind: 'say', prompt: 'Ensaya la conversación entera:', line: 'Qué buen sitio, ¿eh? ¿Qué te ha traído hoy? … Me ha encantado conocerte, ¡hasta luego!', tip: 'Cuanto más lo ensayes, menos te costará en la vida real.' },
  ],
};
