/**
 * Lessons for world 1, La sabana del small talk.
 *
 * Written the way a social-skills trainer teaches: ONE skill per lesson, little reading, lots of doing.
 *  1. okio    – a dry hook that names the fear.
 *  2. learn   – why it matters (one line, backed by a study) + three tiny steps + a model conversation.
 *  3. compare – the same moment done badly and well (modelling by contrast).
 *  4. scene   – guided practice in real situations, with instant feedback (x2).
 *  5. tf      – the myth that keeps people stuck, busted (cognitive restructuring).
 *  6. build   – put the steps in order from memory (retrieval practice).
 *  7. say     – rehearse the line out loud (behavioural rehearsal).
 *  8. recap   – what you take away; the lesson's real-life mission is the graded exposure.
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
    { kind: 'okio', text: 'Crees que todos te miran. Yo también. Spoiler: no.' },
    { kind: 'learn', name: 'Foco fuera', intro: 'Los nervios te hacen mirar hacia dentro, y eso los empeora.', steps: ['Pilla el pensamiento: «me miran».', 'Compruébalo: ¿qué ve de verdad la gente?', 'Pon la atención en algo de fuera.'], example: [{ you: '(pienso) Se me nota.' }, { you: '(miro) Todos están con el móvil.' }, { you: '(me fijo) Qué buena canción suena.' }], source: 'Clark y Wells, 1995' },
    { kind: 'compare', bad: [{ you: '(pienso) Me miran. Me miran. Me miran.' }], good: [{ you: '(pienso) Me miran.' }, { you: '(miro) No. Cada uno a lo suyo.' }], point: 'El mismo momento. Solo cambia dónde pones la atención.' },
    { kind: 'scene', where: 'Entras tarde a clase', them: '(algunos levantan la vista un segundo)', options: ['Repaso lo ridícula que he quedado', 'Me siento y escucho al profe'], correct: 1, why: 'Atención fuera: el momento pasa en dos segundos.', reactions: ['Repetir tu ridículo en bucle. Mi deporte favorito.', 'Eso. Al profe le importa más su PowerPoint.'] },
    { kind: 'tf', statement: 'Si haces algo raro, casi todos lo notan.', answer: false, why: 'Lo notan la mitad de los que crees. Efecto foco.', source: 'Gilovich y otros, 2000' },
    { kind: 'scene', where: 'Acabas de hablar con alguien nuevo', them: '¡Encantada! Nos vemos.', options: ['Repaso todo lo que dije mal', 'Me quedo con algo que me contó'], correct: 1, why: 'Le caíste mejor de lo que crees. Siempre pasa.', reactions: ['Tu crítico interno, en horas extra.', 'Bien. Lo real, no tu película.'] },
    { kind: 'build', prompt: 'Ordena el foco fuera', pieces: ['Atención a algo de fuera', 'Pillo el pensamiento', 'Compruebo qué ven de verdad'], order: [1, 2, 0], why: 'Pillar, comprobar, mirar fuera.' },
    { kind: 'say', prompt: 'Dilo en voz alta:', line: 'Nadie me mira tanto como creo.', tip: 'En voz alta convence más que en tu cabeza.' },
    { kind: 'recap', technique: 'Foco fuera', points: ['Te miran mucho menos de lo que crees.', 'Le caes mejor de lo que piensas.', 'Con nervios: pilla, comprueba, mira fuera.'] },
  ],

  'sabana-2': [
    { kind: 'okio', text: 'Ojos. Los tienes. Vamos a usarlos sin dar miedo.' },
    { kind: 'learn', name: 'La regla 50/70', intro: 'Mirar dice «te escucho». Mirar fijo dice «socorro».', steps: ['Hablando: mira la mitad del tiempo.', 'Escuchando: mira un poco más.', 'Sostén 3 segundos, aparta a un lado, vuelve.'], example: [{ them: 'Y se me cayó el café encima.' }, { you: '(miro, aparto un segundo, vuelvo) ¡No! ¿En la oficina?' }], source: 'Argyle y Cook, 1976' },
    { kind: 'compare', bad: [{ them: 'Y se me cayó el café.' }, { you: '(mirada fija, sin pestañear) Vaya.' }], good: [{ them: 'Y se me cayó el café.' }, { you: '(miro, descanso, vuelvo) ¡No! ¿Dónde?' }], point: 'Fijo es un interrogatorio. Con pausas, una conversación.' },
    { kind: 'scene', where: 'Pagas en una tienda', them: 'Son 4,50.', options: ['Miro al datáfono y me voy', 'Le miro dos segundos: «Gracias, buen día»'], correct: 1, why: 'Dos segundos y un gracias. La práctica más fácil.', reactions: ['El datáfono no te va a juzgar. Ni él.', 'Dos segundos. Sobreviviste. Aplausos.'] },
    { kind: 'tf', statement: 'Apartar la mirada a ratos es de mala educación.', answer: false, why: 'Al revés: las pausas relajan a los dos.' },
    { kind: 'scene', where: 'Un compañero te cuenta su finde', them: 'Fuimos a la montaña y llovió todo el día.', options: ['Le miro fijo para que vea que escucho', 'Le miro y a ratos aparto un momento'], correct: 1, why: 'Escuchando se mira más, pero con pausas.', reactions: ['Modo asesino en serie. Pestañea, porfa.', 'Perfecto. Pareces alguien que escucha.'] },
    { kind: 'build', prompt: 'Ordena una mirada cómoda', pieces: ['Aparto a un lado', 'Sostengo 3 segundos', 'Miro a los ojos', 'Vuelvo'], order: [2, 1, 0, 3], why: 'Mirar, sostener, descansar, volver.' },
    { kind: 'say', prompt: 'Mira a la cámara y dilo:', line: 'Gracias, que tengas buen día.', tip: 'Mira al decirlo. Aparta al terminar.' },
    { kind: 'recap', technique: 'La regla 50/70', points: ['Hablando, mitad; escuchando, algo más.', 'Sostén, descansa a un lado, vuelve.', 'Si cuesta, mira al entrecejo.'] },
  ],

  'sabana-3': [
    { kind: 'okio', text: 'Hoy toca saludar. Yo me haría bola. Tú no.' },
    { kind: 'learn', name: 'Observa, comenta, pregunta', intro: 'La primera frase no tiene que ser ingeniosa. Tiene que ser fácil de responder.', steps: ['Observa algo que compartís.', 'Coméntalo en voz alta.', 'Termina con una pregunta fácil.'], example: [{ you: 'Qué cola, ¿eh? ¿Siempre va así?' }, { them: 'Siempre. Es un drama diario.' }], source: 'Epley y Schroeder, 2014' },
    { kind: 'compare', bad: [{ you: 'Hola. ¿Cuál es tu mayor miedo?' }, { them: '…¿perdona?' }], good: [{ you: 'Qué cola, ¿eh? ¿Siempre va así?' }, { them: 'Siempre. Es un drama.' }], point: 'Empieza por lo que compartís, no por un interrogatorio.' },
    { kind: 'scene', where: 'Cola de un café que no avanza', them: '(suspira mirando el móvil)', options: ['«¿Siempre va tan lento o hoy es especial?»', '«¿Cuál es tu mayor miedo?»', 'Me quedo callada'], correct: 0, why: 'Algo compartido + pregunta fácil.', reactions: ['De libro.', 'Directo a terapia. Un pelín intenso.', 'La de siempre. Y así nos va.'] },
    { kind: 'tf', statement: 'A casi todos les molesta que un desconocido les hable.', answer: false, why: 'Lo disfrutan más de lo que crees. Y tú también.', source: 'Epley y Schroeder, 2014' },
    { kind: 'scene', where: 'Esperando el bus bajo la lluvia', them: '…', options: ['«Llueve.»', '«Vaya día. ¿Tú también sin paraguas?»'], correct: 1, why: 'Sin pregunta, la charla muere ahí.', reactions: ['Dato meteorológico. Cero conversación.', 'Bien. Le das algo fácil que responder.'] },
    { kind: 'build', prompt: 'Monta la frase', pieces: ['¿Siempre está así de lleno?', 'Qué lleno está esto,', '(ves el bar a reventar)'], order: [2, 1, 0], why: 'Lo ves, lo comentas, preguntas.' },
    { kind: 'say', prompt: 'Sonríe y dilo:', line: 'Qué cola, ¿eh? ¿Vienes mucho por aquí?', tip: 'Más despacio de lo que te sale.' },
    { kind: 'recap', technique: 'Observa, comenta, pregunta', points: ['Usa lo que estáis viviendo los dos.', 'Fácil gana a brillante.', 'Acaba siempre en pregunta.'] },
  ],

  'sabana-4': [
    { kind: 'okio', text: '«¿Bien?» «Bien.» Y ahí murió todo.' },
    { kind: 'learn', name: 'Pregunta que abre', intro: 'Un «sí» cierra la charla. Un «qué» o un «cómo» la abre.', steps: ['Empieza por qué o cómo.', 'Escucha la palabra que brilla.', 'Pregunta por esa palabra.'], example: [{ you: '¿Qué tal el finde?' }, { them: 'Fui a un concierto.' }, { you: '¿Un concierto? ¿De quién?' }], source: 'Huang y otros, 2017' },
    { kind: 'compare', bad: [{ you: '¿Te gustó la peli?' }, { them: 'Sí.' }, { you: '…' }], good: [{ you: '¿Qué te gustó de la peli?' }, { them: 'El final. No me lo esperaba.' }], point: 'Una muere en un «sí». La otra sigue sola.' },
    { kind: 'scene', where: 'Alguien nuevo en el trabajo', them: 'Me acabo de mudar a Bruselas.', options: ['«¿Te gusta?»', '«¿Qué te ha traído aquí?»'], correct: 1, why: 'Le das pie a contar su historia.', reactions: ['Respuesta: «sí». Fin. Felicidades.', 'Eso. Ahora te cuenta una historia.'] },
    { kind: 'tf', statement: 'Quien hace preguntas de seguimiento cae mejor.', answer: true, why: 'Seguir lo que te cuentan demuestra interés real.', source: 'Huang y otros, 2017' },
    { kind: 'scene', where: 'Sigue la conversación', them: 'Vine por un máster de diseño.', options: ['«Ah, guay.»', '«¿Diseño de qué?»', '«Yo prefiero el té.»'], correct: 1, why: 'Coges su palabra y tiras de ella.', reactions: ['El sonido de una charla muriendo.', 'Bien. Tiras del hilo.', 'Valiente cambio de tema.'] },
    { kind: 'build', prompt: 'Ordena la cadena', pieces: ['¿De qué grupo?', 'Fui a un concierto.', '¿Qué hiciste el finde?'], order: [2, 1, 0], why: 'Abres, escuchas, tiras del hilo.' },
    { kind: 'say', prompt: 'Practica la cadena:', line: '¿Qué te trae por aquí? ¿Y cómo empezaste?', tip: 'Que suene a curiosidad. Porque lo es.' },
    { kind: 'recap', technique: 'Pregunta que abre', points: ['Qué y cómo invitan a contar.', 'Escucha la palabra que brilla.', 'Tu siguiente pregunta sale de ahí.'] },
  ],

  'sabana-5': [
    { kind: 'okio', text: 'Escuchar no es esperar tu turno con cara de escuchar.' },
    { kind: 'learn', name: 'Eco, resumen, pregunta', intro: 'Escuchar es demostrar que has entendido.', steps: ['Eco: repite su palabra clave.', 'Resumen: lo que entendiste, en una frase.', 'Pregunta sobre lo mismo.'], example: [{ them: 'Llevo una semana horrible.' }, { you: '¿Horrible? ¿Qué ha pasado?' }], source: 'Weger y otros, 2014' },
    { kind: 'compare', bad: [{ them: 'Llevo una semana horrible.' }, { you: 'Pues yo peor, mira…' }], good: [{ them: 'Llevo una semana horrible.' }, { you: '¿Horrible? ¿Qué ha pasado?' }], point: 'Una roba el turno. La otra lo regala.' },
    { kind: 'scene', where: 'Una amiga te cuenta algo', them: 'Creo que la entrevista ha ido fatal.', options: ['«A mí una vez me pasó…»', '«¿Fatal? ¿Qué ha pasado?»'], correct: 1, why: 'Eco y pregunta. Lo tuyo, después.', reactions: ['El clásico «a mí una vez».', 'Se siente escuchada. Bien.'] },
    { kind: 'tf', statement: 'Dar un consejo rápido es la mejor forma de ayudar.', answer: false, why: 'Primero sentirse entendido. El consejo, si lo piden.' },
    { kind: 'scene', where: 'Sigue contando', them: 'Me preguntaron algo técnico y me quedé en blanco.', options: ['«Justo en lo técnico, qué rabia. ¿Y el resto?»', '«Bueno, ya saldrá otra.»'], correct: 0, why: 'Resumen + pregunta. Escuchada, no despachada.', reactions: ['De manual.', 'Consejo que nadie ha pedido.'] },
    { kind: 'build', prompt: 'Ordena la escucha', pieces: ['¿Qué ha sido lo peor?', 'O sea, todo a la vez.', '¿Agotado?'], order: [2, 1, 0], why: 'Eco, resumen, pregunta.' },
    { kind: 'say', prompt: 'Practica un resumen:', line: 'O sea, una semana de locos. ¿Qué ha sido lo peor?', tip: 'Tranquila. Sin prisa por llegar a lo tuyo.' },
    { kind: 'recap', technique: 'Eco, resumen, pregunta', points: ['Repite su palabra clave.', 'Resume en una frase.', 'Pregunta antes de contar lo tuyo.'] },
  ],

  'sabana-6': [
    { kind: 'okio', text: 'Un poco de ti. No tu biografía completa.' },
    { kind: 'learn', name: 'La pelota', intro: 'Si solo dices «bien», la otra persona tiene que inventar.', steps: ['Responde.', 'Añade un detalle concreto.', 'Devuelve la pregunta.'], example: [{ them: '¿Qué tal el finde?' }, { you: 'Bien, aprendí a hacer croquetas. ¿Y tú?' }], source: 'Collins y Miller, 1994' },
    { kind: 'compare', bad: [{ them: '¿Qué tal el finde?' }, { you: 'Bien.' }, { them: '…' }], good: [{ them: '¿Qué tal el finde?' }, { you: 'Bien, fui al mar. ¿Tú?' }], point: 'Un detalle le da de qué tirar. Y la pregunta, el turno.' },
    { kind: 'scene', where: 'Un compañero en la máquina de café', them: '¿Qué tal el finde?', options: ['«Bien.»', '«Bien, por fin vi la serie que todos comentan. ¿Tú?»'], correct: 1, why: 'Respuesta, detalle, pregunta. Pelota devuelta.', reactions: ['«Bien.» Y la pelota se cae.', 'Pelota devuelta con efecto.'] },
    { kind: 'tf', statement: 'Contar cosas de ti hace que caigas peor.', answer: false, why: 'Abrirte un poco, poco a poco, crea confianza.', source: 'Collins y Miller, 1994' },
    { kind: 'scene', where: 'Alguien te pregunta a qué te dedicas', them: '¿Y tú qué haces?', options: ['«Nada interesante.»', '«Diseño webs. Lo mejor es cuando el cliente la ve. ¿Y tú?»', 'Cuento mi carrera desde el colegio'], correct: 1, why: 'Corto, con un detalle y de vuelta.', reactions: ['Mentira. Y se nota.', 'Perfecto.', 'Biografía no autorizada.'] },
    { kind: 'build', prompt: 'Ordena la pelota', pieces: ['¿Y tú?', 'Bien,', 'aprendí a hacer croquetas.'], order: [1, 2, 0], why: 'Respuesta, detalle, pregunta.' },
    { kind: 'say', prompt: 'Practica la pelota:', line: 'Bien, fui al mar con unos amigos. ¿Y tú qué hiciste?', tip: 'Un detalle. Solo uno.' },
    { kind: 'recap', technique: 'La pelota', points: ['Responde con algo más que «bien».', 'Un detalle concreto, no tu vida.', 'Devuelve siempre la pregunta.'] },
  ],

  'sabana-7': [
    { kind: 'okio', text: 'Los silencios no muerden. Bueno, un poco. Pero poco.' },
    { kind: 'learn', name: 'Cuatro segundos y un hilo', intro: 'Un silencio corto es normal. Lo incómodo es entrar en pánico.', steps: ['Respira y cuenta hasta cuatro.', 'Busca un hilo: algo que dijo antes.', 'Pregunta por ese hilo.'], example: [{ them: '…' }, { you: '(1, 2, 3, 4) Oye, ¿y al final fuiste a Lisboa?' }], source: 'Koudenburg y otros, 2011' },
    { kind: 'compare', bad: [{ them: '…' }, { you: 'Bueno… qué silencio, ¿no? Jaja.' }], good: [{ them: '…' }, { you: 'Oye, ¿y lo del curso de cocina?' }], point: 'Señalar el silencio lo agranda. Un hilo lo arregla.' },
    { kind: 'scene', where: 'Se hace un silencio tomando algo', them: '…', options: ['«Qué silencio, ¿eh?»', '(cuento cuatro) «¿Y qué tal el piso nuevo?»'], correct: 1, why: 'Calma y un hilo de antes.', reactions: ['Gasolina al fuego.', 'Bravo. Ni se ha notado.'] },
    { kind: 'tf', statement: 'Un silencio de 4 segundos ya suena raro a casi todos.', answer: true, why: 'Por eso sirve tener un hilo preparado.', source: 'Koudenburg y otros, 2011' },
    { kind: 'scene', where: 'Silencio con alguien que conoces poco', them: '…', options: ['Saco el móvil', '«Antes dijiste que escalas. ¿Desde cuándo?»'], correct: 1, why: 'Vuelve a algo suyo. Siempre hay un hilo.', reactions: ['El móvil, escudo oficial. No.', 'Hilo encontrado. Bien.'] },
    { kind: 'build', prompt: 'Ordena qué hacer', pieces: ['Pregunto por ese hilo', 'Cuento hasta cuatro', 'Busco algo que dijo antes'], order: [1, 2, 0], why: 'Calma, hilo, pregunta.' },
    { kind: 'say', prompt: 'Practica un hilo:', line: 'Oye, antes dijiste que te mudas. ¿Cuándo es?', tip: 'Tono tranquilo. No es una emergencia.' },
    { kind: 'recap', technique: 'Cuatro segundos y un hilo', points: ['Un silencio corto es normal.', 'Cuenta hasta cuatro antes de rellenar.', 'Vuelve a algo que dijo antes.'] },
  ],

  'sabana-8': [
    { kind: 'okio', text: 'Con un «perdona» basta. Cinco son demasiados.' },
    { kind: 'learn', name: 'Pedir claro', intro: 'La gente ayuda mucho más de lo que crees.', steps: ['Un solo «perdona».', 'Pide en una frase.', 'Da las gracias, sin excusas.'], example: [{ you: 'Perdona, ¿me recomiendas un libro para regalar?' }, { them: '¡Claro! ¿Para quién?' }], source: 'Flynn y Lake, 2008' },
    { kind: 'compare', bad: [{ you: 'Perdona, perdona, siento molestar, igual no puedes, pero…' }], good: [{ you: 'Perdona, ¿sabes dónde está la parada del 71?' }], point: 'Disculparte cinco veces asusta más que la pregunta.' },
    { kind: 'scene', where: 'Buscas algo en una tienda', them: '(un dependiente ordena estanterías)', options: ['Doy vueltas media hora', '«Perdona, ¿dónde están las pilas?»'], correct: 1, why: 'Una frase. Para eso está.', reactions: ['Media hora de turismo por los pasillos.', 'Claro y amable. Ya está.'] },
    { kind: 'tf', statement: 'Si pides ayuda, la mayoría dirá que no.', answer: false, why: 'Subestimamos cuánta gente dice que sí.', source: 'Flynn y Lake, 2008' },
    { kind: 'scene', where: 'Te ayudan a encontrar algo', them: 'Aquí lo tienes.', options: ['«¡Gracias!»', '«Uy, perdona, qué vergüenza, siento haberte molestado…»'], correct: 0, why: 'Gracias, no perdón. Te ayudaron, no les atacaste.', reactions: ['Simple y perfecto.', 'Nadie ha muerto. Respira.'] },
    { kind: 'build', prompt: 'Ordena la petición', pieces: ['¡Gracias!', 'Perdona,', '¿me recomiendas algo?'], order: [1, 2, 0], why: 'Un perdona, la petición, las gracias.' },
    { kind: 'say', prompt: 'Pídelo en voz alta:', line: 'Perdona, ¿me recomiendas algo? Es la primera vez que vengo.', tip: 'Un solo «perdona». Cuéntalos.' },
    { kind: 'recap', technique: 'Pedir claro', points: ['Un «perdona» basta.', 'Pide en una sola frase.', 'Termina con gracias, no con disculpas.'] },
  ],

  'sabana-9': [
    { kind: 'okio', text: 'Tu móvil no ha sonado. Lo sabemos todos.' },
    { kind: 'learn', name: 'Salida en tres tiempos', intro: 'Salir bien también es saber hablar.', steps: ['Señal: «Bueno…».', 'Cierra con algo que te contó.', 'Despídete con un deseo o un plan.'], example: [{ you: 'Bueno, me voy yendo.' }, { you: 'Me ha encantado lo de Lisboa. ¡Disfruta!' }], source: 'Mastroianni y otros, 2021' },
    { kind: 'compare', bad: [{ them: 'Y mi primo…' }, { you: '¡Uy! Me llaman. (no suena nada)' }], good: [{ them: 'Y mi primo…' }, { you: 'Bueno, te dejo. Me ha encantado lo de tu primo. ¡Hablamos!' }], point: 'Fingir una llamada se nota. Un cierre amable, no.' },
    { kind: 'scene', where: 'Quieres irte de una charla', them: 'Y entonces mi primo, que es un crack…', options: ['«Uy, me llaman.»', '«Bueno, te dejo. Me ha gustado lo de tu primo. ¡Hablamos!»'], correct: 1, why: 'Señal, cierre, despedida. Nadie se siente plantado.', reactions: ['Tu móvil no ha sonado.', 'Te vas con estilo.'] },
    { kind: 'tf', statement: 'Las conversaciones casi nunca acaban cuando los dos quieren.', answer: true, why: 'Salir con elegancia es un favor para los dos.', source: 'Mastroianni y otros, 2021' },
    { kind: 'scene', where: 'En una fiesta, quieres ver a más gente', them: 'Pues eso, que me encanta este sitio.', options: ['«Igual. Voy a por algo de beber, ¡luego seguimos!»', 'Me quedo una hora más por no saber irme'], correct: 0, why: 'Razón real y «luego seguimos».', reactions: ['Limpio.', 'Rehén por educación. Así no.'] },
    { kind: 'build', prompt: 'Ordena la salida', pieces: ['¡Que te vaya genial!', 'Bueno, me voy yendo.', 'Me ha gustado lo de tu viaje.'], order: [1, 2, 0], why: 'Señal, cierre, despedida.' },
    { kind: 'say', prompt: 'Practica la salida:', line: 'Bueno, te dejo. Me ha encantado charlar. ¡Que vaya genial!', tip: 'Sonrisa al final.' },
    { kind: 'recap', technique: 'Salida en tres tiempos', points: ['Señal: «Bueno…».', 'Cierra con algo suyo.', 'Despídete con un deseo o un plan.'] },
  ],

  'sabana-10': [
    { kind: 'okio', text: 'Jefe final. Cinco minutos con alguien nuevo. Yo miro desde aquí, hecho bola.' },
    { kind: 'scene', where: 'Llegas a una quedada y no conoces a nadie', them: '(alguien sirve patatas a tu lado)', options: ['«Estas patatas vuelan, ¿eh? ¿De qué conoces a la anfitriona?»', 'Miro el móvil hasta que alguien me hable'], correct: 0, why: 'Observa, comenta, pregunta.', reactions: ['Lección 3, aprobada.', 'El móvil otra vez.'] },
    { kind: 'scene', where: 'Te responde', them: 'Escalamos juntas.', options: ['«Ah, vale.»', '«¿Escalada? ¿Cómo empezaste?»'], correct: 1, why: 'Pregunta que abre con su palabra.', reactions: ['Conversación en coma.', 'Bien.'] },
    { kind: 'scene', where: 'Te cuenta más', them: 'Empecé porque estaba muy estresada y me ayudó.', options: ['«O sea, te sirvió para desconectar. ¿Qué es lo que más te gusta?»', '«Yo también estoy estresada, mira…»'], correct: 0, why: 'Resumen y pregunta antes de lo tuyo.', reactions: ['Me emociono.', 'Robo de turno detectado.'] },
    { kind: 'scene', where: 'Te pregunta a ti', them: '¿Y tú qué haces?', options: ['«Nada especial.»', '«Diseño apps, ahora una de un pangolín. ¿Tú?»'], correct: 1, why: 'La pelota: respuesta, detalle, pregunta.', reactions: ['Mentira. Y se nota.', 'Perfecta.'] },
    { kind: 'scene', where: 'Se hace un silencio', them: '…', options: ['(cuento cuatro) «¿Y dónde escaláis?»', '«Bueno… qué silencio.»'], correct: 0, why: 'Cuatro segundos y un hilo.', reactions: ['Bravo.', 'Gasolina al fuego.'] },
    { kind: 'scene', where: 'Quieres ir a por algo de beber', them: 'Pues eso, deberías probar.', options: ['«¡Me lo apunto! Voy a por agua, luego me cuentas.»', 'Me escabullo sin decir nada'], correct: 0, why: 'Salida en tres tiempos.', reactions: ['Te vas con estilo.', 'Muy yo. Pero no.'] },
    { kind: 'say', prompt: 'El combo completo:', line: '¿Escalada? ¿Cómo empezaste? Yo siempre he querido probar.', tip: 'Pregunta, detalle tuyo, curiosidad.' },
    { kind: 'recap', technique: 'Todo junto', points: ['Abre con observa, comenta, pregunta.', 'Sigue con preguntas que abren y la pelota.', 'Silencio: cuatro y un hilo. Salida: tres tiempos.'] },
  ],
};
