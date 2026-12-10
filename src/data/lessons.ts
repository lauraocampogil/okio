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

export type Step =
  | { kind: 'okio'; text: string }
  | { kind: 'idea'; title: string; text: string; source?: string }
  | { kind: 'learn'; name: string; steps: string[]; example: ({ them: string; you?: undefined } | { you: string; them?: undefined })[]; source?: string }
  | { kind: 'scene'; where: string; them: string; options: string[]; correct: number; why: string }
  | { kind: 'tf'; statement: string; answer: boolean; why: string; source?: string }
  | { kind: 'choice'; prompt: string; options: string[]; correct: number; why: string; right?: string; wrong?: string }
  | { kind: 'fill'; before: string; after: string; options: string[]; correct: number; why: string }
  | { kind: 'say'; prompt: string; line: string; tip: string }
  | { kind: 'recap'; technique: string; points: string[] };

/** Steps that are answered (and can be wrong). */
export const isQuestion = (s: Step) => s.kind === 'tf' || s.kind === 'choice' || s.kind === 'fill' || s.kind === 'scene';

export const lessonSteps: Record<string, Step[]> = {
  'sabana-1': [
    { kind: 'okio', text: 'Empezamos por el miedo. El tuyo y el mío. El mío es más grande, pero vale.' },
    {
      kind: 'learn',
      name: 'Foco fuera',
      steps: ['Pilla el pensamiento: «todos me miran».', 'Pregúntate qué ve de verdad un desconocido.', 'Pon la atención en la otra persona: una cosa que veas en ella.'],
      example: [{ you: '(pienso) «Se me nota que estoy nerviosa.»' }, { you: '(me pregunto) ¿Qué ve? Alguien esperando, como él.' }, { you: '(me fijo) Lleva una camiseta de un grupo que me gusta.' }],
      source: 'Clark y Wells, 1995',
    },
    { kind: 'scene', where: 'Entras tarde a clase y todos levantan la vista', them: '…', options: ['Pienso «qué ridícula» todo el rato', 'Me siento y me fijo en lo que explica el profe'], correct: 1, why: 'Foco fuera. Mirar hacia dentro hace que todo parezca peor de lo que es.' },
    { kind: 'tf', statement: 'Cuando haces algo raro, casi todo el mundo se da cuenta.', answer: false, why: 'La gente nota bastante menos de lo que crees. Cada uno va con su película.', source: 'Gilovich, 2000' },
    { kind: 'tf', statement: 'Después de hablar con alguien nuevo, solemos pensar que le hemos caído peor de lo que le hemos caído.', answer: true, why: 'Se llama brecha de simpatía. Le caíste mejor de lo que crees.', source: 'Boothby, 2018' },
    { kind: 'scene', where: 'Sales de una charla con alguien nuevo', them: '¡Encantada! Nos vemos.', options: ['Repaso todo lo que dije mal', 'Me quedo con algo que me contó'], correct: 1, why: 'Tu crítico interno exagera. Quédate con lo que pasó fuera, no dentro.' },
    { kind: 'fill', before: 'Pillo el pensamiento, me pregunto qué ve de verdad y pongo el foco en', after: '.', options: ['la otra persona', 'mis manos', 'mis fallos'], correct: 0, why: 'Eso es «foco fuera». Tres pasos, cinco segundos.' },
    { kind: 'say', prompt: 'Dilo en voz alta:', line: 'Nadie me mira tanto como creo.', tip: 'Decirlo en voz alta convence más que pensarlo.' },
    { kind: 'recap', technique: 'Foco fuera', points: ['La gente se fija en ti mucho menos de lo que crees.', 'Le caes mejor de lo que piensas.', 'Si te agobias: pilla el pensamiento y mira hacia fuera.'] },
  ],

  'sabana-2': [
    { kind: 'okio', text: 'Ojos. Los tienes. Vamos a usarlos sin dar miedo.' },
    {
      kind: 'learn',
      name: 'Mirada triángulo',
      steps: ['Escuchando, mira más. Hablando, un poco menos.', 'Si cuesta, alterna ojo, ojo, boca.', 'Para descansar, aparta a un lado (no al suelo) y vuelve.'],
      example: [{ them: 'Y entonces se me cayó el café encima.' }, { you: '(miro sus ojos, su boca, sus ojos) ¡No! ¿En la oficina?' }],
    },
    { kind: 'scene', where: 'Pagas en una tienda', them: 'Son 4,50.', options: ['Miro al datáfono y me voy', 'Miro a los ojos dos segundos: «Gracias, buen día»'], correct: 1, why: 'Dos segundos de mirada y un gracias. Ya cuenta.' },
    { kind: 'choice', prompt: '¿Cuándo es normal mirar más a los ojos?', options: ['Cuando escuchas', 'Cuando hablas'], correct: 0, why: 'Escuchando se mira más. Hablando, apartar un poco es natural.' },
    { kind: 'scene', where: 'Un compañero te cuenta su finde', them: 'Fuimos a la montaña y llovió todo el día.', options: ['Miro fijo sin pestañear', 'Ojo, ojo, boca, y de vez en cuando aparto a un lado'], correct: 1, why: 'Mirar sin parar incomoda. El triángulo parece contacto visual normal.' },
    { kind: 'tf', statement: 'Apartar la mirada de vez en cuando es de mala educación.', answer: false, why: 'Al revés: hace la conversación más cómoda para los dos.' },
    { kind: 'fill', before: 'Si mirar a los ojos me cuesta, alterno ojo, ojo y', after: '.', options: ['boca', 'techo', 'móvil'], correct: 0, why: 'El triángulo. Desde fuera no se nota la diferencia.' },
    { kind: 'say', prompt: 'Mírate en la pantalla y dilo:', line: 'Gracias, que tengas buen día.', tip: 'Sostén la mirada mientras lo dices. Suelta al terminar.' },
    { kind: 'recap', technique: 'Mirada triángulo', points: ['Escuchando, mira más. Hablando, menos.', 'Ojo, ojo, boca cuando cueste.', 'Descansa mirando a un lado, no al suelo.'] },
  ],

  'sabana-3': [
    { kind: 'okio', text: 'Hoy toca saludar. Yo me haría bola. Tú no.' },
    {
      kind: 'learn',
      name: 'Observa, comenta, pregunta',
      steps: ['Observa algo que estáis viviendo los dos.', 'Coméntalo en voz alta, sin pensarlo mucho.', 'Termina con una pregunta fácil.'],
      example: [{ you: '(observo) La cola no avanza.' }, { you: 'Qué cola, ¿eh? ¿Siempre va así de lenta?' }, { them: 'Siempre. Vengo cada día y es un drama.' }],
    },
    { kind: 'scene', where: 'Cola de un café que no avanza', them: '(suspira mirando el móvil)', options: ['«¿Siempre va tan lento o hoy es especial?»', '«¿Cuál es tu mayor miedo?»', 'Me quedo callada'], correct: 0, why: 'Algo que estáis viviendo los dos, más una pregunta. La puerta más fácil.' },
    { kind: 'scene', where: 'Esperando el bus bajo la lluvia', them: '…', options: ['«Llueve.»', '«Vaya día, ¿eh? ¿Tú también sin paraguas?»'], correct: 1, why: 'Sin pregunta, la conversación muere. Con pregunta, tiene algo fácil que responder.' },
    { kind: 'tf', statement: 'A la mayoría de la gente le molesta que un desconocido le hable.', answer: false, why: 'Solemos subestimar cuánto disfrutan los demás una charla corta. Y tú también.', source: 'Epley y Schroeder, 2014' },
    { kind: 'tf', statement: 'Para empezar una conversación necesitas una frase brillante.', answer: false, why: 'Basta con algo del momento. Nadie espera un TED Talk.' },
    { kind: 'fill', before: 'Observo, comento y', after: '.', options: ['pregunto', 'me voy', 'hablo del tiempo diez minutos'], correct: 0, why: 'Observa, comenta, pregunta. Casi nunca falla.' },
    { kind: 'say', prompt: 'Sonríe y dilo:', line: 'Qué cola, ¿eh? ¿Vienes mucho por aquí?', tip: 'Un poco más despacio de lo que te sale. Los nervios aceleran.' },
    { kind: 'recap', technique: 'Observa, comenta, pregunta', points: ['Usa lo que estáis viviendo los dos.', 'No hace falta ser brillante.', 'Termina siempre con una pregunta fácil.'] },
  ],

  'sabana-4': [
    { kind: 'okio', text: 'Preguntas. Las buenas. No las que mueren en un «sí».' },
    {
      kind: 'learn',
      name: 'Pregunta que abre',
      steps: ['Empieza con qué, cómo o por qué.', 'Escucha la palabra que más brilla de su respuesta.', 'Haz la siguiente pregunta con esa palabra.'],
      example: [{ you: '¿Qué tal el finde?' }, { them: 'Bien, fui a un concierto.' }, { you: '¿Un concierto? ¿De quién?' }],
      source: 'Huang y otros, 2017',
    },
    { kind: 'choice', prompt: '¿Cuál es una pregunta que abre?', options: ['«¿Te gustó la peli?»', '«¿Qué te gustó de la peli?»'], correct: 1, why: 'Con qué o cómo hay que contar algo, no solo decir sí.' },
    { kind: 'scene', where: 'Alguien nuevo en el trabajo', them: 'Me acabo de mudar a Bruselas.', options: ['«¿Te gusta?»', '«¿Qué te ha traído aquí?»'], correct: 1, why: 'Le das pie a contar su historia, no a decir «sí».' },
    { kind: 'scene', where: 'Sigue la conversación', them: 'Por un máster de diseño. Y por el chocolate, la verdad.', options: ['«Ah, guay.»', '«¿Diseño de qué?»', '«Yo prefiero el té.»'], correct: 1, why: 'Coges su palabra («diseño») y tiras de ella. Eso es escuchar con preguntas.' },
    { kind: 'tf', statement: 'La gente que hace más preguntas de seguimiento suele caer mejor.', answer: true, why: 'Sobre todo si siguen lo que te acaban de contar.', source: 'Huang y otros, 2017' },
    { kind: 'fill', before: 'Pregunto con qué o cómo, escucho la palabra que brilla y', after: '.', options: ['pregunto con esa palabra', 'cambio de tema', 'hablo de mí'], correct: 0, why: 'Así una pregunta se convierte en conversación.' },
    { kind: 'say', prompt: 'Practica la cadena:', line: '¿Qué te trae por aquí? ¿Y cómo empezaste con eso?', tip: 'Suena a curiosidad de verdad. Porque lo es.' },
    { kind: 'recap', technique: 'Pregunta que abre', points: ['Qué, cómo, por qué: invitan a contar.', 'Escucha la palabra que brilla.', 'Tu siguiente pregunta sale de ahí.'] },
  ],

  'sabana-5': [
    { kind: 'okio', text: 'Escuchar. No esperar tu turno con cara de escuchar. Hay diferencia.' },
    {
      kind: 'learn',
      name: 'Eco, resumen, pregunta',
      steps: ['Eco: repite su última palabra clave.', 'Resumen: di en una frase lo que has entendido.', 'Pregunta: una de seguimiento, no un cambio de tema.'],
      example: [{ them: 'Estoy agotado, llevo una semana horrible.' }, { you: '¿Horrible? (eco)' }, { them: 'Tres exámenes y encima me mudo.' }, { you: 'Vaya, todo a la vez. ¿Cuándo es la mudanza?' }],
      source: 'Weger y otros, 2014',
    },
    { kind: 'scene', where: 'Una amiga te cuenta algo', them: 'Hoy he tenido una entrevista y creo que ha ido fatal.', options: ['«A mí una vez me pasó…»', '«¿Fatal? ¿Qué ha pasado?»'], correct: 1, why: 'Eco y pregunta. Contar lo tuyo enseguida es robarle el turno.' },
    { kind: 'scene', where: 'Sigue contando', them: 'Me han preguntado algo técnico y me he quedado en blanco.', options: ['«Te has quedado en blanco justo en la técnica, qué rabia. ¿Y el resto?»', '«Bueno, ya saldrá otra.»'], correct: 0, why: 'Resumen más pregunta. Se siente escuchada, no despachada.' },
    { kind: 'tf', statement: 'Resumir lo que te dicen hace que la otra persona se sienta más comprendida.', answer: true, why: 'Parafrasear funciona mejor que un simple «ya, ya».', source: 'Weger y otros, 2014' },
    { kind: 'choice', prompt: '¿Qué señal dice que solo esperas tu turno?', options: ['Haces preguntas sobre lo que cuenta', 'Piensas tu respuesta mientras habla'], correct: 1, why: 'Si estás preparando lo tuyo, no estás escuchando lo suyo.' },
    { kind: 'fill', before: 'Escuchar de verdad: eco, resumen y', after: '.', options: ['pregunta', 'consejo', 'anécdota mía'], correct: 0, why: 'Los consejos, solo si te los piden.' },
    { kind: 'say', prompt: 'Practica un resumen:', line: 'O sea, que ha sido una semana de locos. ¿Qué ha sido lo peor?', tip: 'Tono tranquilo. Sin prisa por llegar a lo tuyo.' },
    { kind: 'recap', technique: 'Eco, resumen, pregunta', points: ['Repite su palabra clave.', 'Resume en una frase.', 'Pregunta antes de contar lo tuyo o dar consejos.'] },
  ],

  'sabana-6': [
    { kind: 'okio', text: 'Hablar de ti. Un poco. No tu biografía en tres temporadas.' },
    {
      kind: 'learn',
      name: 'La pelota',
      steps: ['Responde a lo que te preguntan.', 'Añade un detalle tuyo, corto y concreto.', 'Devuelve la pelota con una pregunta.'],
      example: [{ them: '¿Qué tal el finde?' }, { you: 'Bien, probé a hacer pan por primera vez. Salió una piedra. ¿Y el tuyo?' }],
      source: 'Collins y Miller, 1994',
    },
    { kind: 'scene', where: 'Un compañero en la máquina de café', them: '¿Qué tal el finde?', options: ['«Bien.»', '«Bien, fui a ver a mi abuela y me enseñó a hacer croquetas. ¿Tú qué hiciste?»', '«Pues el viernes empecé…» (diez minutos)'], correct: 1, why: 'Respuesta, detalle, pelota. Ni muro ni monólogo.' },
    { kind: 'scene', where: 'Alguien nuevo te pregunta', them: '¿Y tú a qué te dedicas?', options: ['«Diseño webs. Lo que más me gusta es cuando un cliente ve su web por primera vez. ¿Y tú?»', '«Nada interesante, de verdad.»'], correct: 0, why: 'Un detalle concreto da de qué hablar. «Nada interesante» cierra la puerta.' },
    { kind: 'tf', statement: 'Contar cosas de ti hace que le caigas mejor a la otra persona.', answer: true, why: 'Abrirse un poco genera confianza, sobre todo si es recíproco y poco a poco.', source: 'Collins y Miller, 1994' },
    { kind: 'choice', prompt: '¿Qué detalle funciona mejor?', options: ['«Me gusta la música.»', '«Llevo un mes aprendiendo a tocar el ukelele y mis vecinos me odian.»'], correct: 1, why: 'Concreto y con un poco de humor. Da mil cosas que preguntar.' },
    { kind: 'fill', before: 'Respondo, añado un detalle mío y', after: '.', options: ['devuelvo la pregunta', 'sigo hablando', 'me callo'], correct: 0, why: 'Así la conversación va y viene, como una pelota.' },
    { kind: 'say', prompt: 'Tu versión de la pelota:', line: 'Bien, este finde por fin descansé. ¿Y tú, hiciste algo?', tip: 'Cambia el detalle por uno tuyo de verdad.' },
    { kind: 'recap', technique: 'La pelota', points: ['Responde, no esquives.', 'Un detalle concreto vale más que una lista.', 'Devuelve siempre la pregunta.'] },
  ],

  'sabana-7': [
    { kind: 'okio', text: 'Silencios incómodos. Spoiler: se sobreviven. Yo sigo aquí.' },
    {
      kind: 'learn',
      name: 'Cuatro segundos y un hilo',
      steps: ['Respira y aguanta unos cuatro segundos.', 'Tira de un hilo de antes: «Antes dijiste que…».', 'Si no hay hilo, comenta el entorno.'],
      example: [{ them: '…' }, { you: '(cuento hasta cuatro)' }, { you: 'Oye, antes dijiste que te mudabas. ¿Ya tienes piso?' }],
      source: 'Koudenburg y otros, 2011',
    },
    { kind: 'scene', where: 'Se hace un silencio en la conversación', them: '…', options: ['Me pongo a mirar el móvil', 'Respiro, cuento hasta cuatro y vuelvo a algo que dijo'], correct: 1, why: 'El móvil cierra la puerta. Un hilo de antes la vuelve a abrir.' },
    { kind: 'scene', where: 'No te acuerdas de nada de lo que habéis hablado', them: '…', options: ['«Qué incómodo esto, ¿no?»', '«Qué buena pinta tiene lo que estás comiendo. ¿Qué es?»'], correct: 1, why: 'Sin hilo, el entorno siempre da algo. Señalar la incomodidad la hace más grande.' },
    { kind: 'tf', statement: 'Un silencio de cuatro segundos ya se siente incómodo.', answer: true, why: 'Unos cuatro segundos bastan para notarlo. Saberlo te ayuda a no entrar en pánico antes.', source: 'Koudenburg y otros, 2011' },
    { kind: 'tf', statement: 'Si hay un silencio, es que la conversación va mal.', answer: false, why: 'Los silencios son normales, incluso entre amigos. No son un examen.' },
    { kind: 'fill', before: 'Aguanto cuatro segundos y tiro de', after: '.', options: ['un hilo de antes', 'mi móvil', 'una excusa'], correct: 0, why: '«Antes dijiste que…» es tu comodín.' },
    { kind: 'say', prompt: 'Tu comodín:', line: 'Oye, antes dijiste algo que me dejó con curiosidad…', tip: 'Dilo tranquila. El silencio no te persigue.' },
    { kind: 'recap', technique: 'Cuatro segundos y un hilo', points: ['Los silencios son normales.', 'Aguanta cuatro segundos antes de rellenar.', 'Vuelve a algo de antes o comenta el entorno.'] },
  ],

  'sabana-8': [
    { kind: 'okio', text: 'Pedir cosas. Con un «perdona». Uno solo. Yo pido perdón al aire.' },
    {
      kind: 'learn',
      name: 'Pide en una frase',
      steps: ['Un solo «perdona» para empezar.', 'Di qué necesitas, claro y corto.', 'Añade un «porque» breve y da las gracias.'],
      example: [{ you: 'Perdona, ¿me recomiendas un libro de diseño? Es que empiezo un curso. ¡Gracias!' }],
      source: 'Flynn y Lake, 2008',
    },
    { kind: 'scene', where: 'En una librería, quieres ayuda', them: '(la librera ordena una estantería)', options: ['«Perdona, perdona, siento molestar, perdona, es que…»', '«Perdona, busco un libro para regalar a mi hermano, ¿me recomiendas alguno?»'], correct: 1, why: 'Un «perdona», lo que necesitas y el motivo. Clara y amable.' },
    { kind: 'scene', where: 'Necesitas que alguien te deje pasar en el tren', them: '(lleva cascos)', options: ['Espero en silencio hasta mi parada siguiente', '«Perdona, me bajo aquí. ¡Gracias!»'], correct: 1, why: 'Pedir es normal. Nadie espera que leas mentes, ni tú las suyas.' },
    { kind: 'tf', statement: 'Solemos creer que la gente nos dirá que no más de lo que realmente lo hace.', answer: true, why: 'Subestimamos cuánta gente dice que sí. Bastante.', source: 'Flynn y Lake, 2008' },
    { kind: 'tf', statement: 'Pedir perdón muchas veces hace que la petición suene más educada.', answer: false, why: 'Suena insegura y alarga todo. Con uno basta.' },
    { kind: 'fill', before: 'Un «perdona», lo que necesito, un breve', after: 'y gracias.', options: ['«porque»', '«lo siento»', 'silencio'], correct: 0, why: 'Dar un motivo, aunque sea corto, hace que digan que sí más a menudo.' },
    { kind: 'say', prompt: 'Pídelo en una frase:', line: 'Perdona, ¿me recomiendas algo? Es la primera vez que vengo. ¡Gracias!', tip: 'Termina con una sonrisa, no con otro perdón.' },
    { kind: 'recap', technique: 'Pide en una frase', points: ['Un solo «perdona».', 'Qué necesitas, claro y corto.', 'Un porque breve y las gracias.'] },
  ],

  'sabana-9': [
    { kind: 'okio', text: 'Salir de una conversación. Sin fingir una llamada. Tu móvil no ha sonado, lo sabemos.' },
    {
      kind: 'learn',
      name: 'Salida en tres tiempos',
      steps: ['Señal: «Bueno…» o un cambio de postura.', 'Cierra con algo de lo que habéis hablado.', 'Despídete con un deseo o un plan.'],
      example: [{ you: 'Bueno, me voy yendo.' }, { you: 'Me ha encantado lo de tu viaje a Lisboa.' }, { you: '¡Que te vaya genial la mudanza!' }],
      source: 'Mastroianni y otros, 2021',
    },
    { kind: 'scene', where: 'Llevas un rato hablando y quieres irte', them: 'Y entonces mi primo, que es un crack…', options: ['«Uy, me llaman» (no te llama nadie)', '«Bueno, te dejo, que tengo que irme. Me ha gustado lo de tu primo. ¡Hablamos!»'], correct: 1, why: 'Señal, cierre y despedida. Honesto y nadie se siente plantado.' },
    { kind: 'scene', where: 'En una fiesta, quieres hablar con otra gente', them: 'Pues eso, que me encanta este sitio.', options: ['«Igual. Voy a por algo de beber, ¡luego seguimos!»', 'Me quedo una hora más por no saber cómo irme'], correct: 0, why: 'Una razón real y un «luego seguimos». Salida limpia.' },
    { kind: 'tf', statement: 'Las conversaciones casi nunca terminan cuando los dos quieren.', answer: true, why: 'Casi siempre uno quiere irse antes. Salir con elegancia es un favor para los dos.', source: 'Mastroianni y otros, 2021' },
    { kind: 'choice', prompt: '¿Cuál es una buena señal de salida?', options: ['«Bueno…» y un pequeño paso atrás', 'Mirar el reloj cada diez segundos'], correct: 0, why: 'Clara y amable. El reloj grita «sálvame».' },
    { kind: 'fill', before: 'Doy una señal, cierro con algo de lo que hablamos y', after: '.', options: ['me despido con un deseo', 'finjo una llamada', 'desaparezco'], correct: 0, why: 'Salida en tres tiempos. Se van con buen sabor de boca.' },
    { kind: 'say', prompt: 'Practica la salida:', line: 'Bueno, te dejo. Me ha encantado charlar. ¡Que vaya genial!', tip: 'Sonrisa al final. Te vas como alguien que volverá.' },
    { kind: 'recap', technique: 'Salida en tres tiempos', points: ['Señal: «Bueno…».', 'Cierra con algo de lo que hablasteis.', 'Despídete con un deseo o un plan.'] },
  ],

  'sabana-10': [
    { kind: 'okio', text: 'El jefe final. Cinco minutos con alguien nuevo. Junta todo lo que sabes. Yo te miro desde aquí, hecho bola.' },
    { kind: 'scene', where: 'Llegas a una quedada y no conoces a nadie', them: '(alguien sirve patatas a tu lado)', options: ['«Estas patatas desaparecen rápido, ¿eh? ¿Conoces a la anfitriona?»', 'Miro el móvil hasta que alguien me hable'], correct: 0, why: 'Observa, comenta, pregunta. Lección 3.' },
    { kind: 'scene', where: 'Te responde', them: 'Sí, somos compañeras de escalada.', options: ['«Ah, vale.»', '«¿Escalada? ¿Cómo empezaste?»'], correct: 1, why: 'Pregunta que abre con su palabra que brilla. Lección 4.' },
    { kind: 'scene', where: 'Te cuenta mucho', them: 'Empecé hace un año porque estaba estresada con el trabajo y me ayudó un montón.', options: ['«O sea, que te sirvió para desconectar. ¿Qué es lo que más te gusta?»', '«Yo también estoy estresada, mira…»'], correct: 0, why: 'Resumen y pregunta antes de lo tuyo. Lección 5.' },
    { kind: 'scene', where: 'Te pregunta a ti', them: '¿Y tú qué haces?', options: ['«Nada especial.»', '«Diseño apps. Ahora estoy con una de un pangolín. ¿Tú a qué te dedicas?»'], correct: 1, why: 'La pelota: respuesta, detalle, pregunta. Lección 6.' },
    { kind: 'scene', where: 'Se hace un silencio', them: '…', options: ['Cuento cuatro y: «Oye, ¿y dónde escaláis?»', '«Bueno… qué silencio.»'], correct: 0, why: 'Cuatro segundos y un hilo. Lección 7.' },
    { kind: 'scene', where: 'Quieres irte a por algo de beber', them: 'Pues eso, que deberías probar.', options: ['«¡Me lo apunto! Voy a por agua, luego me cuentas más.»', 'Me escabullo sin decir nada'], correct: 0, why: 'Salida en tres tiempos. Lección 9.' },
    { kind: 'say', prompt: 'El combo completo:', line: '¿Escalada? ¿Cómo empezaste? Yo siempre he querido probar.', tip: 'Pregunta, detalle tuyo, curiosidad. Lo tienes.' },
    { kind: 'recap', technique: 'Todo junto', points: ['Abre con observa, comenta, pregunta.', 'Sigue con preguntas que abren y la pelota.', 'Silencios: cuatro segundos y un hilo. Salida: tres tiempos.'] },
  ],
};
