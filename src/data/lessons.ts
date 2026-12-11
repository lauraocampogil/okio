/**
 * Lessons for world 1, La sabana del small talk.
 *
 * Every lesson teaches ONE concrete technique you can use today, then makes you use it:
 *  1. okio   – one dry line from Okio to set the scene.
 *  2. learn  – the technique: a name, three short steps and a tiny example conversation.
 *  3. scene  – real situations as a chat: someone says something, you pick your reply.
 *              This is where you apply the technique (2–3 per lesson).
 *  4. tf / choice / fill – why it works (with the study behind it) and recall of the steps.
 *  5. say    – say the line out loud with the microphone.
 *  6. recap  – what you take away, in three lines.
 *
 * Answering before being told, getting instant feedback and recalling the steps at the end
 * is what makes it stick (retrieval practice + worked examples). Little reading, lots of doing.
 * `why` is the one-line takeaway shown after answering (right or wrong).
 */

/** One line of a mini chat: theirs or yours. */
export type Line = { them: string; you?: undefined } | { you: string; them?: undefined };

export type Step =
  | { kind: 'okio'; text: string }
  | { kind: 'idea'; title: string; text: string; source?: string }
  | { kind: 'learn'; name: string; intro?: string; steps: string[]; example: Line[]; source?: string }
  | { kind: 'scene'; where: string; them: string; options: string[]; correct: number; why: string; reactions?: string[] }
  | { kind: 'compare'; bad: Line[]; good: Line[]; point: string }
  | { kind: 'build'; prompt: string; pieces: string[]; order: number[]; why: string }
  | { kind: 'tf'; statement: string; answer: boolean; why: string; source?: string }
  | { kind: 'choice'; prompt: string; options: string[]; correct: number; why: string; right?: string; wrong?: string }
  | { kind: 'fill'; before: string; after: string; options: string[]; correct: number; why: string }
  | { kind: 'say'; prompt: string; line: string; tip: string }
  | { kind: 'recap'; technique: string; points: string[] };

/** Steps that are answered (and can be wrong). */
export const isQuestion = (s: Step) => s.kind === 'tf' || s.kind === 'choice' || s.kind === 'fill' || s.kind === 'scene' || s.kind === 'build';

export const lessonSteps: Record<string, Step[]> = {
  'sabana-1': [
    { kind: 'okio', text: 'Empezamos por el miedo. El tuyo y el mío. El mío es más grande, pero vale.' },
    {
      kind: 'learn',
      name: 'Foco fuera',
      intro: 'Cuando nos ponemos nerviosos, la atención se gira hacia dentro: cómo me ven, qué estoy haciendo mal, si se me nota. Eso hace que todo parezca más grave y que actuemos peor. Sacar la atención hacia fuera corta ese bucle.',
      steps: ['Pilla el pensamiento: «todos me miran».', 'Pregúntate qué ve de verdad un desconocido.', 'Pon la atención en la otra persona: una cosa que veas en ella.'],
      example: [{ you: '(pienso) «Se me nota que estoy nerviosa.»' }, { you: '(me pregunto) ¿Qué ve? Alguien esperando, como él.' }, { you: '(me fijo) Lleva una camiseta de un grupo que me gusta.' }],
      source: 'Clark y Wells, 1995',
    },
    { kind: 'compare', bad: [{ you: "(pienso) Me miran todos. Se me nota. Qué horror. Qué horror." }], good: [{ you: "(pienso) Me miran todos." }, { you: "(me pregunto) ¿Seguro? Están con el móvil." }, { you: "(me fijo) La de al lado lee un libro que me gusta." }], point: "Mismo momento, otra película. Con la primera te haces bola. Lo sé por experiencia." },
    { kind: 'scene', where: 'Entras tarde a clase y todos levantan la vista', them: '…', options: ['Pienso «qué ridícula» todo el rato', 'Me siento y me fijo en lo que explica el profe'], correct: 1, why: 'Foco fuera. Mirar hacia dentro hace que todo parezca peor de lo que es.', reactions: ["Repasar tu ridículo en bucle. Mi deporte favorito. No lo recomiendo.", "Eso. Al profe le importa más su PowerPoint que tu entrada."] },
    { kind: 'tf', statement: 'Cuando haces algo raro, casi todo el mundo se da cuenta.', answer: false, why: 'La gente nota bastante menos de lo que crees. Cada uno va con su película.', source: 'Gilovich, 2000' },
    { kind: 'tf', statement: 'Después de hablar con alguien nuevo, solemos pensar que le hemos caído peor de lo que le hemos caído.', answer: true, why: 'Se llama brecha de simpatía. Le caíste mejor de lo que crees.', source: 'Boothby, 2018' },
    { kind: 'scene', where: 'Sales de una charla con alguien nuevo', them: '¡Encantada! Nos vemos.', options: ['Repaso todo lo que dije mal', 'Me quedo con algo que me contó'], correct: 1, why: 'Tu crítico interno exagera. Quédate con lo que pasó fuera, no dentro.', reactions: ["Tu crítico interno gana otra vez. Ese tío no descansa.", "Bien. Te quedas con lo real, no con tu drama."] },
    { kind: 'fill', before: 'Pillo el pensamiento, me pregunto qué ve de verdad y pongo el foco en', after: '.', options: ['la otra persona', 'mis manos', 'mis fallos'], correct: 0, why: 'Eso es «foco fuera». Tres pasos, cinco segundos.' },
    { kind: 'build', prompt: "Ordena los pasos del foco fuera", pieces: ["Pongo la atención en otra persona", "Pillo el pensamiento", "Me pregunto qué ve de verdad"], order: [1, 2, 0], why: "Pillar, preguntar, mirar fuera. En ese orden." },
    { kind: 'say', prompt: 'Dilo en voz alta:', line: 'Nadie me mira tanto como creo.', tip: 'Decirlo en voz alta convence más que pensarlo.' },
    { kind: 'recap', technique: 'Foco fuera', points: ['La gente se fija en ti mucho menos de lo que crees.', 'Le caes mejor de lo que piensas.', 'Si te agobias: pilla el pensamiento y mira hacia fuera.'] },
  ],

  'sabana-2': [
    { kind: 'okio', text: 'Ojos. Los tienes. Vamos a usarlos sin dar miedo. Ni a ti ni a nadie.' },
    {
      kind: 'learn',
      name: 'La regla 50/70',
      intro: 'Mirar a los ojos le dice a la otra persona «te escucho» y «estoy tranquila». Pero mirar fijo todo el rato incomoda tanto como no mirar nunca. El truco es repartir la mirada: un poco más cuando escuchas, un poco menos cuando hablas, y pequeños descansos.',
      steps: ['Cuando hablas, mira a los ojos más o menos la mitad del tiempo. Apartar la vista para pensar es normal.', 'Cuando escuchas, mira un poco más (unas dos terceras partes del tiempo): así ve que te importa lo que cuenta.', 'Sostén la mirada unos 3 segundos, apártala un momento hacia un lado (no al suelo) y vuelve. Si te cuesta mucho, mira al entrecejo: desde fuera no se nota.'],
      example: [{ them: 'Y entonces se me cayó el café encima.' }, { you: '(le miro, aparto la vista un segundo y vuelvo) ¡No! ¿En la oficina?' }],
    },
    { kind: 'compare', bad: [{ them: 'Y se me cayó el café encima.' }, { you: '(mirada fija tres minutos, sin pestañear) Vaya.' }], good: [{ them: 'Y se me cayó el café encima.' }, { you: '(le miro, aparto un momento, vuelvo) ¡No! ¿En la oficina?' }], point: 'Mirar fijo sin parar se siente como un interrogatorio. Mirar, descansar y volver se siente como una conversación. Yo miro al suelo, pero no me copies.' },
    { kind: 'scene', where: 'Pagas en una tienda', them: 'Son 4,50.', options: ['Miro al datáfono y me voy', 'Le miro a los ojos un par de segundos: «Gracias, buen día»'], correct: 1, why: 'Dos segundos de mirada y un gracias ya cuentan como práctica. Es la forma más fácil de empezar: el contacto es corto y la otra persona lo espera.', reactions: ['El datáfono no te va a juzgar. El dependiente tampoco, prometido.', 'Dos segundos. Has sobrevivido. Aplausos.'] },
    { kind: 'choice', prompt: '¿Cuándo es normal mirar más a los ojos?', options: ['Cuando escuchas', 'Cuando hablas'], correct: 0, why: 'Cuando escuchas. Mirar a quien habla le dice que te interesa lo que cuenta. Cuando hablas tú, es normal apartar la vista para pensar, y nadie lo ve como falta de interés.' },
    { kind: 'scene', where: 'Un compañero te cuenta su finde', them: 'Fuimos a la montaña y llovió todo el día.', options: ['Le miro fijo sin pestañear para demostrar que escucho', 'Le miro mientras habla y de vez en cuando aparto la vista un momento a un lado'], correct: 1, why: 'Escuchando se mira bastante, pero con pausas. Sin pausas, la mirada pasa de interés a presión.', reactions: ['Modo asesino en serie activado. Pestañea, porfa.', 'Perfecto. Pareces alguien que escucha. Porque lo eres.'] },
    { kind: 'tf', statement: 'Apartar la mirada de vez en cuando es de mala educación.', answer: false, why: 'Al revés: los descansos hacen la conversación más cómoda para los dos. Lo raro es no apartarla nunca.' },
    { kind: 'fill', before: 'Si mirar a los ojos me cuesta mucho, miro', after: 'y desde fuera no se nota.', options: ['al entrecejo', 'al suelo', 'al móvil'], correct: 0, why: 'El entrecejo está tan cerca de los ojos que la otra persona siente que la miras. Es un buen paso intermedio mientras te acostumbras.' },
    { kind: 'build', prompt: 'Ordena cómo mirar sin incomodar', pieces: ['Aparto la vista un momento a un lado', 'Sostengo unos 3 segundos', 'Miro a los ojos', 'Vuelvo a mirar'], order: [2, 1, 0, 3], why: 'Mirar, sostener, descansar y volver. Ese ciclo es lo que hace que una mirada sea cómoda.' },
    { kind: 'say', prompt: 'Mírate en la pantalla y dilo:', line: 'Gracias, que tengas buen día.', tip: 'Mira a la cámara mientras lo dices y aparta la vista al terminar.' },
    { kind: 'recap', technique: 'La regla 50/70', points: ['Hablando, mira más o menos la mitad del tiempo; escuchando, un poco más.', 'Sostén unos 3 segundos, descansa mirando a un lado (no al suelo) y vuelve.', 'Si te cuesta, mira al entrecejo mientras te acostumbras.'] },
  ],

  'sabana-3': [
    { kind: 'okio', text: 'Hoy toca saludar. Yo me haría bola. Tú no.' },
    {
      kind: 'learn',
      name: 'Observa, comenta, pregunta',
      intro: 'Lo que más cuesta es la primera frase, porque creemos que tiene que ser ingeniosa. No hace falta: lo más fácil es hablar de algo que estáis viviendo los dos en ese momento y terminar con una pregunta sencilla, para que la otra persona tenga algo fácil que responder.',
      steps: ['Observa algo que estáis viviendo los dos.', 'Coméntalo en voz alta, sin pensarlo mucho.', 'Termina con una pregunta fácil.'],
      example: [{ you: '(observo) La cola no avanza.' }, { you: 'Qué cola, ¿eh? ¿Siempre va así de lenta?' }, { them: 'Siempre. Vengo cada día y es un drama.' }],
    },
    { kind: 'compare', bad: [{ you: "Hola. ¿Cuál es tu mayor miedo?" }, { them: "…¿perdona?" }], good: [{ you: "Qué cola, ¿eh? ¿Siempre va así?" }, { them: "Siempre. Es un drama diario." }], point: "Empieza por lo que compartís, no por un interrogatorio. Los interrogatorios, para las pelis." },
    { kind: 'scene', where: 'Cola de un café que no avanza', them: '(suspira mirando el móvil)', options: ['«¿Siempre va tan lento o hoy es especial?»', '«¿Cuál es tu mayor miedo?»', 'Me quedo callada'], correct: 0, why: 'Algo que estáis viviendo los dos, más una pregunta. La puerta más fácil.', reactions: ["Algo compartido más una pregunta fácil. De libro.", "¿En una cola? Directo a terapia. Un pelín intenso.", "La de siempre. Y así nos va."] },
    { kind: 'scene', where: 'Esperando el bus bajo la lluvia', them: '…', options: ['«Llueve.»', '«Vaya día, ¿eh? ¿Tú también sin paraguas?»'], correct: 1, why: 'Sin pregunta, la conversación muere. Con pregunta, tiene algo fácil que responder.', reactions: ["Dato meteorológico, cero conversación. Solo puede decir «sí».", "Bien. Le has dado algo fácil que responder."] },
    { kind: 'tf', statement: 'A la mayoría de la gente le molesta que un desconocido le hable.', answer: false, why: 'Solemos subestimar cuánto disfrutan los demás una charla corta. Y tú también.', source: 'Epley y Schroeder, 2014' },
    { kind: 'tf', statement: 'Para empezar una conversación necesitas una frase brillante.', answer: false, why: 'Basta con algo del momento. Nadie espera un TED Talk.' },
    { kind: 'fill', before: 'Observo, comento y', after: '.', options: ['pregunto', 'me voy', 'hablo del tiempo diez minutos'], correct: 0, why: 'Observa, comenta, pregunta. Casi nunca falla.' },
    { kind: 'build', prompt: "Monta una frase: observa, comenta, pregunta", pieces: ["¿Siempre está así de lleno?", "Qué lleno está esto,", "(miras el bar a reventar)"], order: [2, 1, 0], why: "Lo que ves, lo comentas y preguntas. Tres piezas, cero genialidad." },
    { kind: 'say', prompt: 'Sonríe y dilo:', line: 'Qué cola, ¿eh? ¿Vienes mucho por aquí?', tip: 'Un poco más despacio de lo que te sale. Los nervios aceleran.' },
    { kind: 'recap', technique: 'Observa, comenta, pregunta', points: ['Usa lo que estáis viviendo los dos.', 'No hace falta ser brillante.', 'Termina siempre con una pregunta fácil.'] },
  ],

  'sabana-4': [
    { kind: 'okio', text: 'Preguntas. Las buenas. No las que mueren en un «sí».' },
    {
      kind: 'learn',
      name: 'Pregunta que abre',
      intro: 'Hay preguntas que se responden con «sí» o «no» y cortan la conversación, y preguntas que invitan a contar algo. Las segundas empiezan por qué, cómo o por qué. Y la mejor siguiente pregunta casi siempre sale de una palabra de lo que te acaban de responder.',
      steps: ['Empieza con qué, cómo o por qué.', 'Escucha la palabra que más brilla de su respuesta.', 'Haz la siguiente pregunta con esa palabra.'],
      example: [{ you: '¿Qué tal el finde?' }, { them: 'Bien, fui a un concierto.' }, { you: '¿Un concierto? ¿De quién?' }],
      source: 'Huang y otros, 2017',
    },
    { kind: 'compare', bad: [{ you: "¿Te gustó la peli?" }, { them: "Sí." }, { you: "…" }], good: [{ you: "¿Qué te gustó de la peli?" }, { them: "El final. No me lo esperaba nada." }, { you: "¿El final? ¿Qué pasaba?" }], point: "La primera muere en un «sí». La segunda tiene vida propia. Como yo, pero con menos escamas." },
    { kind: 'choice', prompt: '¿Cuál es una pregunta que abre?', options: ['«¿Te gustó la peli?»', '«¿Qué te gustó de la peli?»'], correct: 1, why: 'Con qué o cómo hay que contar algo, no solo decir sí.' },
    { kind: 'scene', where: 'Alguien nuevo en el trabajo', them: 'Me acabo de mudar a Bruselas.', options: ['«¿Te gusta?»', '«¿Qué te ha traído aquí?»'], correct: 1, why: 'Le das pie a contar su historia, no a decir «sí».', reactions: ["«¿Te gusta?» Respuesta: «sí». Fin. Felicidades.", "Eso. Ahora te tiene que contar una historia."] },
    { kind: 'scene', where: 'Sigue la conversación', them: 'Por un máster de diseño. Y por el chocolate, la verdad.', options: ['«Ah, guay.»', '«¿Diseño de qué?»', '«Yo prefiero el té.»'], correct: 1, why: 'Coges su palabra («diseño») y tiras de ella. Eso es escuchar con preguntas.', reactions: ["«Ah, guay.» El sonido de una conversación muriendo.", "Bien. Has cogido su palabra y has tirado de ella.", "Te cuenta su vida y respondes con tu bebida. Valiente."] },
    { kind: 'tf', statement: 'La gente que hace más preguntas de seguimiento suele caer mejor.', answer: true, why: 'Sobre todo si siguen lo que te acaban de contar.', source: 'Huang y otros, 2017' },
    { kind: 'fill', before: 'Pregunto con qué o cómo, escucho la palabra que brilla y', after: '.', options: ['pregunto con esa palabra', 'cambio de tema', 'hablo de mí'], correct: 0, why: 'Así una pregunta se convierte en conversación.' },
    { kind: 'build', prompt: "Ordena la cadena de preguntas", pieces: ["¿De qué grupo?", "Fui a un concierto.", "¿Qué hiciste el finde?"], order: [2, 1, 0], why: "Pregunta que abre, escuchas la palabra que brilla y tiras de ella." },
    { kind: 'say', prompt: 'Practica la cadena:', line: '¿Qué te trae por aquí? ¿Y cómo empezaste con eso?', tip: 'Suena a curiosidad de verdad. Porque lo es.' },
    { kind: 'recap', technique: 'Pregunta que abre', points: ['Qué, cómo, por qué: invitan a contar.', 'Escucha la palabra que brilla.', 'Tu siguiente pregunta sale de ahí.'] },
  ],

  'sabana-5': [
    { kind: 'okio', text: 'Escuchar. No esperar tu turno con cara de escuchar. Hay diferencia.' },
    {
      kind: 'learn',
      name: 'Eco, resumen, pregunta',
      intro: 'Escuchar no es estar en silencio esperando tu turno. Es demostrar que has entendido. Repetir una palabra clave, resumir en una frase y hacer una pregunta sobre lo mismo hace que la otra persona se sienta escuchada de verdad.',
      steps: ['Eco: repite su última palabra clave.', 'Resumen: di en una frase lo que has entendido.', 'Pregunta: una de seguimiento, no un cambio de tema.'],
      example: [{ them: 'Estoy agotado, llevo una semana horrible.' }, { you: '¿Horrible? (eco)' }, { them: 'Tres exámenes y encima me mudo.' }, { you: 'Vaya, todo a la vez. ¿Cuándo es la mudanza?' }],
      source: 'Weger y otros, 2014',
    },
    { kind: 'compare', bad: [{ them: "Llevo una semana horrible." }, { you: "Uf, pues yo peor, mira…" }], good: [{ them: "Llevo una semana horrible." }, { you: "¿Horrible? ¿Qué ha pasado?" }], point: "La primera roba el turno. La segunda lo regala. Regala más, roba menos." },
    { kind: 'scene', where: 'Una amiga te cuenta algo', them: 'Hoy he tenido una entrevista y creo que ha ido fatal.', options: ['«A mí una vez me pasó…»', '«¿Fatal? ¿Qué ha pasado?»'], correct: 1, why: 'Eco y pregunta. Contar lo tuyo enseguida es robarle el turno.', reactions: ["El clásico «a mí una vez». Acabas de robarle el protagonismo.", "Eco y pregunta. Se siente escuchada. Bien."] },
    { kind: 'scene', where: 'Sigue contando', them: 'Me han preguntado algo técnico y me he quedado en blanco.', options: ['«Te has quedado en blanco justo en la técnica, qué rabia. ¿Y el resto?»', '«Bueno, ya saldrá otra.»'], correct: 0, why: 'Resumen más pregunta. Se siente escuchada, no despachada.', reactions: ["Resumen y pregunta. De manual.", "«Ya saldrá otra.» Consejo que nadie ha pedido. Clásico."] },
    { kind: 'tf', statement: 'Resumir lo que te dicen hace que la otra persona se sienta más comprendida.', answer: true, why: 'Parafrasear funciona mejor que un simple «ya, ya».', source: 'Weger y otros, 2014' },
    { kind: 'choice', prompt: '¿Qué señal dice que solo esperas tu turno?', options: ['Haces preguntas sobre lo que cuenta', 'Piensas tu respuesta mientras habla'], correct: 1, why: 'Si estás preparando lo tuyo, no estás escuchando lo suyo.' },
    { kind: 'fill', before: 'Escuchar de verdad: eco, resumen y', after: '.', options: ['pregunta', 'consejo', 'anécdota mía'], correct: 0, why: 'Los consejos, solo si te los piden.' },
    { kind: 'build', prompt: "Ordena la escucha activa", pieces: ["¿Qué ha sido lo peor?", "O sea, que todo a la vez.", "¿Agotado?"], order: [2, 1, 0], why: "Eco, resumen, pregunta. Y lo tuyo, después." },
    { kind: 'say', prompt: 'Practica un resumen:', line: 'O sea, que ha sido una semana de locos. ¿Qué ha sido lo peor?', tip: 'Tono tranquilo. Sin prisa por llegar a lo tuyo.' },
    { kind: 'recap', technique: 'Eco, resumen, pregunta', points: ['Repite su palabra clave.', 'Resume en una frase.', 'Pregunta antes de contar lo tuyo o dar consejos.'] },
  ],

  'sabana-6': [
    { kind: 'okio', text: 'Hablar de ti. Un poco. No tu biografía en tres temporadas.' },
    {
      kind: 'learn',
      name: 'La pelota',
      intro: 'Si respondes solo «bien», la otra persona tiene que inventarse la siguiente pregunta. Si hablas diez minutos seguidos, la dejas fuera. La conversación funciona como un intercambio: das algo tuyo y devuelves la pregunta.',
      steps: ['Responde a lo que te preguntan.', 'Añade un detalle tuyo, corto y concreto.', 'Devuelve la pelota con una pregunta.'],
      example: [{ them: '¿Qué tal el finde?' }, { you: 'Bien, probé a hacer pan por primera vez. Salió una piedra. ¿Y el tuyo?' }],
      source: 'Collins y Miller, 1994',
    },
    { kind: 'compare', bad: [{ them: "¿Qué tal el finde?" }, { you: "Bien." }, { them: "…vale." }], good: [{ them: "¿Qué tal el finde?" }, { you: "Bien, intenté hacer pan. Salió una piedra. ¿Y tú?" }, { them: "¡Jaja! Yo también lo intenté una vez…" }], point: "«Bien» es un muro. Un detalle es una puerta. Las puertas son mejores. Salvo las de las fiestas." },
    { kind: 'scene', where: 'Un compañero en la máquina de café', them: '¿Qué tal el finde?', options: ['«Bien.»', '«Bien, fui a ver a mi abuela y me enseñó a hacer croquetas. ¿Tú qué hiciste?»', '«Pues el viernes empecé…» (diez minutos)'], correct: 1, why: 'Respuesta, detalle, pelota. Ni muro ni monólogo.', reactions: ["«Bien.» Respuesta de cajero automático.", "Respuesta, detalle, pelota. Impecable.", "Diez minutos sin respirar. Eso es un pódcast, no una charla."] },
    { kind: 'scene', where: 'Alguien nuevo te pregunta', them: '¿Y tú a qué te dedicas?', options: ['«Diseño webs. Lo que más me gusta es cuando un cliente ve su web por primera vez. ¿Y tú?»', '«Nada interesante, de verdad.»'], correct: 0, why: 'Un detalle concreto da de qué hablar. «Nada interesante» cierra la puerta.', reactions: ["Concreto y con ganas. Ya tiene mil cosas que preguntarte.", "«Nada interesante.» Autosabotaje nivel experto."] },
    { kind: 'tf', statement: 'Contar cosas de ti hace que le caigas mejor a la otra persona.', answer: true, why: 'Abrirse un poco genera confianza, sobre todo si es recíproco y poco a poco.', source: 'Collins y Miller, 1994' },
    { kind: 'choice', prompt: '¿Qué detalle funciona mejor?', options: ['«Me gusta la música.»', '«Llevo un mes aprendiendo a tocar el ukelele y mis vecinos me odian.»'], correct: 1, why: 'Concreto y con un poco de humor. Da mil cosas que preguntar.' },
    { kind: 'fill', before: 'Respondo, añado un detalle mío y', after: '.', options: ['devuelvo la pregunta', 'sigo hablando', 'me callo'], correct: 0, why: 'Así la conversación va y viene, como una pelota.' },
    { kind: 'build', prompt: "Monta tu pelota", pieces: ["¿Y el tuyo?", "Bien,", "fui al cine a ver una de miedo."], order: [1, 2, 0], why: "Respuesta, detalle, pregunta. La pelota vuelve a su campo." },
    { kind: 'say', prompt: 'Tu versión de la pelota:', line: 'Bien, este finde por fin descansé. ¿Y tú, hiciste algo?', tip: 'Cambia el detalle por uno tuyo de verdad.' },
    { kind: 'recap', technique: 'La pelota', points: ['Responde, no esquives.', 'Un detalle concreto vale más que una lista.', 'Devuelve siempre la pregunta.'] },
  ],

  'sabana-7': [
    { kind: 'okio', text: 'Silencios incómodos. Spoiler: se sobreviven. Yo sigo aquí.' },
    {
      kind: 'learn',
      name: 'Cuatro segundos y un hilo',
      intro: 'Los silencios dan más miedo de lo que duran. Pasados unos segundos parecen eternos, pero son normales incluso entre amigos. Tener preparado qué hacer cuando llegan quita la presión.',
      steps: ['Respira y aguanta unos cuatro segundos.', 'Tira de un hilo de antes: «Antes dijiste que…».', 'Si no hay hilo, comenta el entorno.'],
      example: [{ them: '…' }, { you: '(cuento hasta cuatro)' }, { you: 'Oye, antes dijiste que te mudabas. ¿Ya tienes piso?' }],
      source: 'Koudenburg y otros, 2011',
    },
    { kind: 'compare', bad: [{ them: "…" }, { you: "Bueno… qué silencio, ¿eh? Jaja. Ja." }], good: [{ them: "…" }, { you: "(cuento hasta cuatro)" }, { you: "Oye, ¿al final adoptaste el gato?" }], point: "Señalar el silencio lo hace más grande. Un hilo lo hace desaparecer." },
    { kind: 'scene', where: 'Se hace un silencio en la conversación', them: '…', options: ['Me pongo a mirar el móvil', 'Respiro, cuento hasta cuatro y vuelvo a algo que dijo'], correct: 1, why: 'El móvil cierra la puerta. Un hilo de antes la vuelve a abrir.', reactions: ["El móvil: el escondite oficial de la gente con miedo. Y mío.", "Cuatro segundos y un hilo. Elegante."] },
    { kind: 'scene', where: 'No te acuerdas de nada de lo que habéis hablado', them: '…', options: ['«Qué incómodo esto, ¿no?»', '«Qué buena pinta tiene lo que estás comiendo. ¿Qué es?»'], correct: 1, why: 'Sin hilo, el entorno siempre da algo. Señalar la incomodidad la hace más grande.', reactions: ["Decir «qué incómodo» es echarle gasolina al fuego.", "El entorno siempre da tema. Y la comida, más."] },
    { kind: 'tf', statement: 'Un silencio de cuatro segundos ya se siente incómodo.', answer: true, why: 'Unos cuatro segundos bastan para notarlo. Saberlo te ayuda a no entrar en pánico antes.', source: 'Koudenburg y otros, 2011' },
    { kind: 'tf', statement: 'Si hay un silencio, es que la conversación va mal.', answer: false, why: 'Los silencios son normales, incluso entre amigos. No son un examen.' },
    { kind: 'fill', before: 'Aguanto cuatro segundos y tiro de', after: '.', options: ['un hilo de antes', 'mi móvil', 'una excusa'], correct: 0, why: '«Antes dijiste que…» es tu comodín.' },
    { kind: 'build', prompt: "Ordena qué hacer en un silencio", pieces: ["Si no hay hilo, comento el entorno", "Respiro y cuento hasta cuatro", "Vuelvo a algo de antes"], order: [1, 2, 0], why: "Aguantar, hilo y, si no hay hilo, entorno." },
    { kind: 'say', prompt: 'Tu comodín:', line: 'Oye, antes dijiste algo que me dejó con curiosidad…', tip: 'Dilo tranquila. El silencio no te persigue.' },
    { kind: 'recap', technique: 'Cuatro segundos y un hilo', points: ['Los silencios son normales.', 'Aguanta cuatro segundos antes de rellenar.', 'Vuelve a algo de antes o comenta el entorno.'] },
  ],

  'sabana-8': [
    { kind: 'okio', text: 'Pedir cosas. Con un «perdona». Uno solo. Yo pido perdón al aire.' },
    {
      kind: 'learn',
      name: 'Pide en una frase',
      intro: 'Pedir algo da corte porque imaginamos que molestamos o que nos dirán que no. En realidad, la gente dice que sí mucho más de lo que creemos, y una petición clara y corta se entiende mejor que una llena de disculpas.',
      steps: ['Un solo «perdona» para empezar.', 'Di qué necesitas, claro y corto.', 'Añade un «porque» breve y da las gracias.'],
      example: [{ you: 'Perdona, ¿me recomiendas un libro de diseño? Es que empiezo un curso. ¡Gracias!' }],
      source: 'Flynn y Lake, 2008',
    },
    { kind: 'compare', bad: [{ you: "Perdona, perdona, siento molestar, perdona, es que, bueno…" }], good: [{ you: "Perdona, ¿me recomiendas un libro? Es para un regalo. ¡Gracias!" }], point: "Cinco perdones suenan a miedo. Uno suena a educación." },
    { kind: 'scene', where: 'En una librería, quieres ayuda', them: '(la librera ordena una estantería)', options: ['«Perdona, perdona, siento molestar, perdona, es que…»', '«Perdona, busco un libro para regalar a mi hermano, ¿me recomiendas alguno?»'], correct: 1, why: 'Un «perdona», lo que necesitas y el motivo. Clara y amable.', reactions: ["Más perdones que palabras. Récord personal.", "Clara y amable. Así se pide."] },
    { kind: 'scene', where: 'Necesitas que alguien te deje pasar en el tren', them: '(lleva cascos)', options: ['Espero en silencio hasta mi parada siguiente', '«Perdona, me bajo aquí. ¡Gracias!»'], correct: 1, why: 'Pedir es normal. Nadie espera que leas mentes, ni tú las suyas.', reactions: ["Una parada de más por no decir una frase. Muy pangolín. No.", "Directa. Nadie se ofende por eso."] },
    { kind: 'tf', statement: 'Solemos creer que la gente nos dirá que no más de lo que realmente lo hace.', answer: true, why: 'Subestimamos cuánta gente dice que sí. Bastante.', source: 'Flynn y Lake, 2008' },
    { kind: 'tf', statement: 'Pedir perdón muchas veces hace que la petición suene más educada.', answer: false, why: 'Suena insegura y alarga todo. Con uno basta.' },
    { kind: 'fill', before: 'Un «perdona», lo que necesito, un breve', after: 'y gracias.', options: ['«porque»', '«lo siento»', 'silencio'], correct: 0, why: 'Dar un motivo, aunque sea corto, hace que digan que sí más a menudo.' },
    { kind: 'build', prompt: "Pide en una frase", pieces: ["¡Gracias!", "Perdona, ¿me dejas pasar?", "Es que me bajo aquí."], order: [1, 2, 0], why: "Un perdona, lo que necesitas, el porque y las gracias." },
    { kind: 'say', prompt: 'Pídelo en una frase:', line: 'Perdona, ¿me recomiendas algo? Es la primera vez que vengo. ¡Gracias!', tip: 'Termina con una sonrisa, no con otro perdón.' },
    { kind: 'recap', technique: 'Pide en una frase', points: ['Un solo «perdona».', 'Qué necesitas, claro y corto.', 'Un porque breve y las gracias.'] },
  ],

  'sabana-9': [
    { kind: 'okio', text: 'Salir de una conversación. Sin fingir una llamada. Tu móvil no ha sonado, lo sabemos.' },
    {
      kind: 'learn',
      name: 'Salida en tres tiempos',
      intro: 'Muchas veces seguimos en una conversación solo porque no sabemos cómo salir. Terminar bien es parte de una buena conversación: la otra persona se queda con un buen recuerdo y nadie se siente plantado.',
      steps: ['Señal: «Bueno…» o un cambio de postura.', 'Cierra con algo de lo que habéis hablado.', 'Despídete con un deseo o un plan.'],
      example: [{ you: 'Bueno, me voy yendo.' }, { you: 'Me ha encantado lo de tu viaje a Lisboa.' }, { you: '¡Que te vaya genial la mudanza!' }],
      source: 'Mastroianni y otros, 2021',
    },
    { kind: 'compare', bad: [{ them: "Y mi primo…" }, { you: "¡Uy! Me llaman. (no suena nada)" }], good: [{ them: "Y mi primo…" }, { you: "Bueno, te dejo. Me ha encantado lo de tu primo. ¡Hablamos!" }], point: "Fingir una llamada se nota. Mucho. Salir con un cierre amable, no." },
    { kind: 'scene', where: 'Llevas un rato hablando y quieres irte', them: 'Y entonces mi primo, que es un crack…', options: ['«Uy, me llaman» (no te llama nadie)', '«Bueno, te dejo, que tengo que irme. Me ha gustado lo de tu primo. ¡Hablamos!»'], correct: 1, why: 'Señal, cierre y despedida. Honesto y nadie se siente plantado.', reactions: ["Tu móvil no ha sonado. Lo sabemos todos.", "Señal, cierre, despedida. Te vas con estilo."] },
    { kind: 'scene', where: 'En una fiesta, quieres hablar con otra gente', them: 'Pues eso, que me encanta este sitio.', options: ['«Igual. Voy a por algo de beber, ¡luego seguimos!»', 'Me quedo una hora más por no saber cómo irme'], correct: 0, why: 'Una razón real y un «luego seguimos». Salida limpia.', reactions: ["Razón real y «luego seguimos». Limpio.", "Una hora de rehén por educación. Así no."] },
    { kind: 'tf', statement: 'Las conversaciones casi nunca terminan cuando los dos quieren.', answer: true, why: 'Casi siempre uno quiere irse antes. Salir con elegancia es un favor para los dos.', source: 'Mastroianni y otros, 2021' },
    { kind: 'choice', prompt: '¿Cuál es una buena señal de salida?', options: ['«Bueno…» y un pequeño paso atrás', 'Mirar el reloj cada diez segundos'], correct: 0, why: 'Clara y amable. El reloj grita «sálvame».' },
    { kind: 'fill', before: 'Doy una señal, cierro con algo de lo que hablamos y', after: '.', options: ['me despido con un deseo', 'finjo una llamada', 'desaparezco'], correct: 0, why: 'Salida en tres tiempos. Se van con buen sabor de boca.' },
    { kind: 'build', prompt: "Ordena la salida en tres tiempos", pieces: ["¡Que te vaya genial!", "Bueno, me voy yendo.", "Me ha gustado lo de tu viaje."], order: [1, 2, 0], why: "Señal, cierre con algo suyo, despedida." },
    { kind: 'say', prompt: 'Practica la salida:', line: 'Bueno, te dejo. Me ha encantado charlar. ¡Que vaya genial!', tip: 'Sonrisa al final. Te vas como alguien que volverá.' },
    { kind: 'recap', technique: 'Salida en tres tiempos', points: ['Señal: «Bueno…».', 'Cierra con algo de lo que hablasteis.', 'Despídete con un deseo o un plan.'] },
  ],

  'sabana-10': [
    { kind: 'okio', text: 'El jefe final. Cinco minutos con alguien nuevo. Junta todo lo que sabes. Yo te miro desde aquí, hecho bola.' },
    { kind: 'scene', where: 'Llegas a una quedada y no conoces a nadie', them: '(alguien sirve patatas a tu lado)', options: ['«Estas patatas desaparecen rápido, ¿eh? ¿Conoces a la anfitriona?»', 'Miro el móvil hasta que alguien me hable'], correct: 0, why: 'Observa, comenta, pregunta. Lección 3.', reactions: ["Observa, comenta, pregunta. Lección 3, aprobada.", "El móvil otra vez. Ya hablamos de esto."] },
    { kind: 'scene', where: 'Te responde', them: 'Sí, somos compañeras de escalada.', options: ['«Ah, vale.»', '«¿Escalada? ¿Cómo empezaste?»'], correct: 1, why: 'Pregunta que abre con su palabra que brilla. Lección 4.', reactions: ["«Ah, vale.» Conversación en coma.", "Pregunta que abre. Bien."] },
    { kind: 'scene', where: 'Te cuenta mucho', them: 'Empecé hace un año porque estaba estresada con el trabajo y me ayudó un montón.', options: ['«O sea, que te sirvió para desconectar. ¿Qué es lo que más te gusta?»', '«Yo también estoy estresada, mira…»'], correct: 0, why: 'Resumen y pregunta antes de lo tuyo. Lección 5.', reactions: ["Resumen y pregunta. Me emociono.", "Robo de protagonismo detectado."] },
    { kind: 'scene', where: 'Te pregunta a ti', them: '¿Y tú qué haces?', options: ['«Nada especial.»', '«Diseño apps. Ahora estoy con una de un pangolín. ¿Tú a qué te dedicas?»'], correct: 1, why: 'La pelota: respuesta, detalle, pregunta. Lección 6.', reactions: ["«Nada especial.» Mentira. Y se nota.", "La pelota. Perfecta."] },
    { kind: 'scene', where: 'Se hace un silencio', them: '…', options: ['Cuento cuatro y: «Oye, ¿y dónde escaláis?»', '«Bueno… qué silencio.»'], correct: 0, why: 'Cuatro segundos y un hilo. Lección 7.', reactions: ["Cuatro segundos y un hilo. Bravo.", "Señalar el silencio. Gasolina al fuego."] },
    { kind: 'scene', where: 'Quieres irte a por algo de beber', them: 'Pues eso, que deberías probar.', options: ['«¡Me lo apunto! Voy a por agua, luego me cuentas más.»', 'Me escabullo sin decir nada'], correct: 0, why: 'Salida en tres tiempos. Lección 9.', reactions: ["Salida limpia. Te vas con estilo.", "Huir sin decir nada. Muy yo. Pero no."] },
    { kind: 'say', prompt: 'El combo completo:', line: '¿Escalada? ¿Cómo empezaste? Yo siempre he querido probar.', tip: 'Pregunta, detalle tuyo, curiosidad. Lo tienes.' },
    { kind: 'recap', technique: 'Todo junto', points: ['Abre con observa, comenta, pregunta.', 'Sigue con preguntas que abren y la pelota.', 'Silencios: cuatro segundos y un hilo. Salida: tres tiempos.'] },
  ],
};
