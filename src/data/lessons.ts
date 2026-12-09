/**
 * Lesson content for world 1, La sabana del small talk.
 *
 * Every lesson follows the same short loop, built on how skills actually stick:
 * 1. Okio frames the fear (normalising it lowers anxiety).
 * 2. One idea, backed by research, in plain words.
 * 3. Scenario questions: deciding what to do in a real situation (retrieval practice beats rereading).
 * 4. Say it out loud: rehearsal makes the words available when nerves hit.
 * 5. A real-life mission: exposure in small steps is what changes behaviour.
 * Okio speaks in the first person, always a little sarcastic, never mean.
 */

export type Step =
  | { kind: 'okio'; text: string }
  | { kind: 'idea'; title: string; text: string; source?: string }
  | { kind: 'choice'; prompt: string; options: string[]; correct: number; right: string; wrong: string }
  | { kind: 'say'; prompt: string; line: string; tip: string };

export const lessonSteps: Record<string, Step[]> = {
  'sabana-1': [
    { kind: 'okio', text: 'Antes de nada: yo me enrollo en bola cuando alguien me dice «hola». Tú vas mejor de lo que crees.' },
    {
      kind: 'idea',
      title: 'El efecto foco',
      text: 'Creemos que todo el mundo se fija en nosotros: el grano, la frase rara, el silencio. En realidad, los demás notan mucho menos de lo que imaginamos, porque están ocupados pensando en sí mismos.',
      source: 'Gilovich y colegas, 2000, "efecto foco".',
    },
    {
      kind: 'choice',
      prompt: 'Llegas a una clase con una mancha en la camiseta. ¿Cuánta gente crees que se da cuenta de verdad?',
      options: ['Todo el mundo, obviamente', 'Bastante menos de los que crees', 'Nadie, jamás, nunca'],
      correct: 1,
      right: 'Exacto. Algunos quizá. La mayoría está pensando en su propia mancha.',
      wrong: 'Mmm, no. Ni todos, ni nadie: bastante menos de los que tu cerebro te jura.',
    },
    {
      kind: 'idea',
      title: 'Le caes mejor de lo que piensas',
      text: 'Después de hablar con alguien nuevo, solemos creer que le hemos caído peor de lo que realmente le hemos caído. Los investigadores lo llaman la brecha de simpatía.',
      source: 'Boothby y colegas, 2018, "liking gap".',
    },
    {
      kind: 'choice',
      prompt: 'Terminas de hablar con alguien y piensas «he sido rarísima». ¿Qué es lo más probable?',
      options: ['Que le hayas caído mejor de lo que crees', 'Que ahora te odie en secreto', 'Que se lo cuente a todo el mundo'],
      correct: 0,
      right: 'Eso es. Tu crítico interno exagera. Lo dice la ciencia, no yo. Bueno, yo también.',
      wrong: 'Dramático. Lo más probable es que le hayas caído mejor de lo que crees.',
    },
    {
      kind: 'say',
      prompt: 'Dilo en voz alta, aunque te dé vergüenza (nadie te oye, salvo yo):',
      line: 'Nadie me está mirando tanto como creo.',
      tip: 'Decirlo en voz alta lo vuelve más creíble que pensarlo. Raro, pero funciona.',
    },
  ],
  'sabana-2': [
    { kind: 'okio', text: 'Yo tengo ojos de canica. Tú los tienes normales, así que vamos a usarlos.' },
    {
      kind: 'idea',
      title: 'Mirar, sin clavar',
      text: 'El contacto visual transmite interés y confianza, pero sostenerlo sin parar incomoda. Una guía útil: míralo a los ojos unos segundos, aparta un momento la mirada y vuelve. Mientras escuchas, mira más; mientras hablas, puedes mirar algo menos.',
    },
    {
      kind: 'choice',
      prompt: 'Alguien te cuenta algo. ¿Qué haces con la mirada?',
      options: ['Mirarle fijo sin pestañear', 'Mirar al suelo todo el rato', 'Mirarle a los ojos y apartar la vista de vez en cuando'],
      correct: 2,
      right: 'Perfecto. Interés sin modo depredador.',
      wrong: 'Ni asesino ni avestruz. Mírale y aparta la vista de vez en cuando.',
    },
    {
      kind: 'idea',
      title: 'El truco del triángulo',
      text: 'Si mirar a los ojos te cuesta, alterna entre un ojo, el otro y la boca. Desde fuera parece contacto visual normal, y a ti te resulta menos intenso.',
    },
    {
      kind: 'choice',
      prompt: 'Te pones nerviosa mirando a los ojos. ¿Qué pruebas?',
      options: ['Gafas de sol en interior', 'Alternar ojos y boca', 'Cerrar los ojos y esperar'],
      correct: 1,
      right: 'Eso. Las gafas de sol en interior son para estrellas de rock y para mí.',
      wrong: 'Tentador, pero no. Alterna ojo, ojo, boca.',
    },
    {
      kind: 'say',
      prompt: 'Practica con un espejo o con tu reflejo en el móvil. Mírate y di:',
      line: 'Gracias, que tengas un buen día.',
      tip: 'Sostén la mirada mientras lo dices y suelta al terminar. Así es al pagar en una tienda.',
    },
  ],
  'sabana-3': [
    { kind: 'okio', text: 'Saludar da miedo. Lo sé. Yo me enrollo en bola. Pero tú no tienes escamas, así que vamos.' },
    {
      kind: 'idea',
      title: 'Empieza por lo que compartís',
      text: 'La forma más fácil de abrir una conversación es comentar algo que los dos estáis viviendo en ese momento: el sitio, la cola, el tiempo, la música. No necesitas una frase brillante, solo una puerta.',
    },
    {
      kind: 'choice',
      prompt: 'Estás en la cola de un café que no avanza. ¿Cómo abres?',
      options: ['«¿Siempre va tan lento o hoy es especial?»', '«Hola. ¿Cuál es tu mayor miedo?»', 'No decir nada nunca jamás'],
      correct: 0,
      right: 'Eso es. Algo del momento, con una pregunta fácil de contestar.',
      wrong: 'Demasiado profundo o demasiado silencio. Comenta algo de la cola.',
    },
    {
      kind: 'idea',
      title: 'Sonrisa, frase y pregunta',
      text: 'Una apertura que casi siempre funciona tiene tres partes: sonríe, comenta algo del momento y añade una pregunta sencilla. La pregunta le da a la otra persona algo fácil que responder.',
    },
    {
      kind: 'choice',
      prompt: '¿Cuál de estas aperturas deja la conversación más fácil de seguir?',
      options: ['«Hace frío.»', '«Hace frío, ¿eh? ¿Tú también te has olvidado la chaqueta?»', '«Frío.»'],
      correct: 1,
      right: 'Bien. La pregunta deja la puerta abierta.',
      wrong: 'Funciona, pero se queda corta. Añade una pregunta al final.',
    },
    {
      kind: 'say',
      prompt: 'Sonríe y dilo en voz alta, como si tuvieras a alguien delante:',
      line: 'Qué cola, ¿eh? ¿Vienes mucho por aquí?',
      tip: 'Dilo un poco más alto y más despacio de lo que te sale natural. Los nervios aceleran.',
    },
  ],
  'sabana-4': [
    { kind: 'okio', text: 'Si preguntas «¿bien?», te van a contestar «bien». Y ahí muere todo. Yo lo he visto.' },
    {
      kind: 'idea',
      title: 'Preguntas abiertas',
      text: 'Las preguntas que se responden con sí o no cierran la conversación. Las que empiezan por qué, cómo o cuál invitan a contar algo. Además, la gente que hace más preguntas suele caer mejor.',
      source: 'Huang y colegas, 2017, sobre preguntar y agradar.',
    },
    {
      kind: 'choice',
      prompt: '¿Cuál es una pregunta abierta?',
      options: ['«¿Te gustó la peli?»', '«¿Qué es lo que más te gustó de la peli?»', '«¿La viste?»'],
      correct: 1,
      right: 'Eso. Con «qué» o «cómo» hay que contar algo, no solo decir sí.',
      wrong: 'Esa se responde con un sí. Prueba con «qué» o «cómo».',
    },
    {
      kind: 'idea',
      title: 'Abre con algo cotidiano',
      text: 'Cuatro temas que casi siempre funcionan con alguien nuevo: de dónde es, a qué se dedica o qué estudia, qué hace en su tiempo libre y qué planes tiene. Seguros, fáciles y dan para mucho.',
    },
    {
      kind: 'choice',
      prompt: 'Alguien te dice que acaba de mudarse a la ciudad. ¿Qué preguntas?',
      options: ['«Ah, vale.»', '«¿Y qué te ha traído hasta aquí?»', '«¿Te gusta?»'],
      correct: 1,
      right: 'Perfecto. Le das pie a contar su historia.',
      wrong: 'Se queda corto. Pregunta qué le ha traído hasta aquí.',
    },
    {
      kind: 'say',
      prompt: 'Practica tres preguntas abiertas seguidas, en voz alta:',
      line: '¿Qué te trae por aquí? ¿Cómo empezaste con eso? ¿Qué es lo que más te gusta?',
      tip: 'Fíjate en cómo cambia tu tono: las preguntas abiertas suenan a curiosidad de verdad.',
    },
  ],
  'sabana-5': [
    { kind: 'okio', text: 'Asentir mientras piensas en lo que vas a decir no es escuchar. Yo también lo hago, por eso lo sé.' },
    {
      kind: 'idea',
      title: 'Preguntas de seguimiento',
      text: 'La pregunta que más hace que caigas bien es la de seguimiento: la que se basa en lo que la otra persona acaba de decir. Demuestra que la estabas escuchando de verdad.',
      source: 'Huang y colegas, 2017.',
    },
    {
      kind: 'choice',
      prompt: 'Te dicen: «Este finde he empezado a hacer cerámica». ¿Qué respondes?',
      options: ['«Yo este finde dormí mucho.»', '«¿Y qué fue lo primero que hiciste?»', '«Guay.»'],
      correct: 1,
      right: 'Eso es seguimiento. Has escuchado y quieres saber más.',
      wrong: 'Eso es cambiar de tema hacia ti, o cerrarlo. Pregunta por su cerámica.',
    },
    {
      kind: 'idea',
      title: 'Resume y pregunta',
      text: 'Un truco de escucha activa: repite con tus palabras lo que has entendido y añade una pregunta. «O sea, que te cambiaste de carrera a mitad. ¿Cómo lo decidiste?»',
    },
    {
      kind: 'choice',
      prompt: '¿Qué demuestra mejor que estás escuchando?',
      options: ['Asentir mucho', 'Resumir lo que te han dicho y preguntar', 'Decir «ajá» cada dos segundos'],
      correct: 1,
      right: 'Bien. Asentir lo hace cualquiera. Resumir solo quien escucha.',
      wrong: 'Eso lo puede hacer alguien que piensa en la cena. Resume y pregunta.',
    },
    {
      kind: 'say',
      prompt: 'Imagina que te cuentan que van a viajar a Japón. Responde en voz alta:',
      line: 'Qué bien. ¿Y qué es lo que más ganas tienes de ver allí?',
      tip: 'Las mejores preguntas de seguimiento usan una palabra de lo que te han dicho.',
    },
  ],
  'sabana-6': [
    { kind: 'okio', text: 'Nadie ha pedido tu biografía. Pero tampoco quieren hablar con una pared. Equilibrio.' },
    {
      kind: 'idea',
      title: 'Contar algo crea confianza',
      text: 'Compartir algo personal, poco a poco, hace que la otra persona también se abra. Es recíproco: tú cuentas un poco, ella cuenta un poco, y la conversación se vuelve más cercana.',
      source: 'Collins y Miller, 1994, sobre la autorrevelación.',
    },
    {
      kind: 'choice',
      prompt: 'Te preguntan «¿qué tal el finde?». ¿Qué contestas?',
      options: ['«Bien.»', '«Bien, fui a un concierto pequeño y me encantó. ¿Y tú?»', 'Tu finde, hora a hora, durante doce minutos'],
      correct: 1,
      right: 'Eso. Un detalle tuyo y la pelota de vuelta.',
      wrong: 'Muy poco o demasiado. Un detalle y devuelve la pregunta.',
    },
    {
      kind: 'idea',
      title: 'Detalle, sentimiento, pregunta',
      text: 'Una forma sencilla de hablar de ti: cuenta un detalle concreto, di cómo te sentiste y devuelve una pregunta. Corto, personal y le da algo con lo que seguir.',
    },
    {
      kind: 'choice',
      prompt: '¿Cuál suena más cercano?',
      options: ['«Trabajo en marketing.»', '«Trabajo en marketing, y lo que más me gusta es cuando una idea rara funciona. ¿Tú a qué te dedicas?»', '«Marketing. Siguiente pregunta.»'],
      correct: 1,
      right: 'Bien. Ahora sabe algo de ti, no solo tu puesto.',
      wrong: 'Correcto pero frío. Añade algo que sientas y devuelve la pregunta.',
    },
    {
      kind: 'say',
      prompt: 'Cuenta tu día en tres frases, en voz alta: detalle, sentimiento, pregunta.',
      line: 'Hoy he probado un café nuevo cerca de casa. Me ha alegrado la mañana. ¿Tú tienes algún sitio favorito?',
      tip: 'Cámbialo por algo tuyo de verdad. Funciona mejor con tu vida que con la mía.',
    },
  ],
  'sabana-7': [
    { kind: 'okio', text: 'El silencio no muerde. Yo tampoco. Casi nunca.' },
    {
      kind: 'idea',
      title: 'Cuatro segundos',
      text: 'En una conversación, una pausa de unos cuatro segundos ya empieza a sentirse incómoda. Pero esa incomodidad la sienten los dos, y una pausa corta es completamente normal.',
      source: 'Koudenburg y colegas, 2011, sobre los silencios.',
    },
    {
      kind: 'choice',
      prompt: 'Se hace un silencio de unos segundos. ¿Qué es lo mejor?',
      options: ['Huir', 'Volver a algo que se dijo antes', 'Mirar el móvil fijamente'],
      correct: 1,
      right: 'Eso. Volver a un tema anterior es la salida más natural.',
      wrong: 'Tentador, pero no. Retoma algo que se dijo antes.',
    },
    {
      kind: 'idea',
      title: 'El hilo de vuelta',
      text: 'Durante la conversación, guárdate dos o tres cosas que haya dicho la otra persona. Cuando llegue el silencio, tira de una: «Antes me decías que te estás mudando, ¿cómo lo llevas?»',
    },
    {
      kind: 'choice',
      prompt: 'Antes te contó que entrena para un medio maratón. Llega un silencio. ¿Qué dices?',
      options: ['«Bueno… ¿y el tiempo?»', '«Oye, ¿y cómo va el entrenamiento del medio maratón?»', '«Me tengo que ir» (no tienes que irte)'],
      correct: 1,
      right: 'Perfecto. Le demuestras que te acordabas.',
      wrong: 'Se puede, pero tienes algo mejor: su medio maratón.',
    },
    {
      kind: 'say',
      prompt: 'Practica una frase para retomar el hilo, en voz alta:',
      line: 'Oye, antes me decías que… ¿cómo acabó al final?',
      tip: 'Tenerla preparada hace que el silencio dé menos miedo. Es tu salvavidas.',
    },
  ],
  'sabana-8': [
    { kind: 'okio', text: 'Pedir algo con cinco «perdona» seguidos agota a cualquiera. A mí el primero.' },
    {
      kind: 'idea',
      title: 'La gente dice que sí más de lo que crees',
      text: 'Cuando pedimos ayuda a desconocidos, solemos subestimar mucho cuántos van a decir que sí. A la mayoría le gusta ayudar, sobre todo con algo pequeño.',
      source: 'Flynn y Lake, 2008.',
    },
    {
      kind: 'choice',
      prompt: 'Quieres preguntar a alguien por una calle. ¿Cómo lo dices?',
      options: ['«Perdona, perdona, siento molestar, perdona…»', '«Perdona, ¿sabes dónde está la calle Mayor?»', 'Abrir Google Maps y sufrir'],
      correct: 1,
      right: 'Eso. Un «perdona» y al grano. Más claro y más fácil de ayudar.',
      wrong: 'Demasiadas disculpas o ninguna pregunta. Un «perdona» y al grano.',
    },
    {
      kind: 'idea',
      title: 'Claro, corto y con «gracias»',
      text: 'Una buena petición es concreta y breve. Y al final, cambia el «perdón por molestar» por un «gracias». Agradecer deja mejor sabor que disculparse.',
    },
    {
      kind: 'choice',
      prompt: 'Te han ayudado. ¿Cómo cierras?',
      options: ['«Perdón por molestarte tanto.»', '«¡Muchas gracias, me has salvado!»', 'Irte corriendo'],
      correct: 1,
      right: 'Bien. El agradecimiento hace que la otra persona se sienta bien por ayudar.',
      wrong: 'Funciona, pero un «gracias» deja mejor sabor que un «perdón».',
    },
    {
      kind: 'say',
      prompt: 'Pide una recomendación en voz alta, con un solo «perdona»:',
      line: 'Perdona, ¿me recomiendas algo de aquí? Es mi primera vez.',
      tip: 'Decir que es tu primera vez hace que la gente quiera ayudarte aún más.',
    },
  ],
  'sabana-9': [
    { kind: 'okio', text: 'Tu móvil no ha sonado. Lo sabemos todos. Vamos a salir con elegancia.' },
    {
      kind: 'idea',
      title: 'Las conversaciones duran más de lo que queremos',
      text: 'Un estudio encontró que casi nunca terminamos las conversaciones cuando queremos, y que muchas veces la otra persona también quería terminar antes. Despedirse no es de mala educación: suele ser un alivio para los dos.',
      source: 'Mastroianni y colegas, 2021.',
    },
    {
      kind: 'choice',
      prompt: 'Quieres terminar una conversación. ¿Qué es lo más elegante?',
      options: ['Fingir una llamada', 'Resumir algo bonito y despedirte', 'Desaparecer sin decir nada'],
      correct: 1,
      right: 'Exacto. Terminar bien hace que te recuerden bien.',
      wrong: 'Lo hemos hecho todos. Pero mejor resumir algo bonito y despedirte.',
    },
    {
      kind: 'idea',
      title: 'Agradece, resume, despídete',
      text: 'Una salida limpia: agradece la charla, menciona algo que te haya gustado de ella y despídete. «Me ha encantado que me contaras lo de tu viaje. Me voy a por algo de beber, ¡disfruta de la fiesta!»',
    },
    {
      kind: 'choice',
      prompt: '¿Cuál es una buena salida?',
      options: ['«Bueno… pues… eso.»', '«Me ha encantado charlar, suerte con la entrevista del lunes. ¡Nos vemos!»', '«Uy, mi madre me llama» (no te llama)'],
      correct: 1,
      right: 'Perfecto. Y encima te acordabas de su entrevista.',
      wrong: 'Esa no termina bien. Agradece, menciona algo suyo y despídete.',
    },
    {
      kind: 'say',
      prompt: 'Practica tu frase de salida en voz alta:',
      line: 'Me ha encantado hablar contigo. Te dejo seguir, ¡que vaya genial!',
      tip: 'Dila con una sonrisa y sin justificarte. No hace falta excusa.',
    },
  ],
  'sabana-10': [
    { kind: 'okio', text: 'El jefe final: el termitero. Yo llevo las termitas. Tú llevas todo lo que has aprendido.' },
    {
      kind: 'idea',
      title: 'Una conversación completa',
      text: 'Ya tienes las piezas: abrir con algo del momento, hacer preguntas abiertas, seguir lo que te cuentan, contar algo tuyo, rescatar los silencios y despedirte bien. Hoy las juntas en cinco minutos.',
    },
    {
      kind: 'choice',
      prompt: 'Primer paso con alguien nuevo en un evento. ¿Qué haces?',
      options: ['Esperar a que te hable', 'Comentar algo del evento y preguntar', 'Contarle tu vida'],
      correct: 1,
      right: 'Eso. Algo del momento y una pregunta.',
      wrong: 'Empieza por lo que compartís: el evento.',
    },
    {
      kind: 'choice',
      prompt: 'Te cuenta que es su primera vez en este tipo de eventos. ¿Y ahora?',
      options: ['«Yo vengo mucho.»', '«¿Y qué te ha animado a venir hoy?»', '«Ah.»'],
      correct: 1,
      right: 'Pregunta abierta y de seguimiento. De manual.',
      wrong: 'Sigue con lo que te ha dicho: pregúntale qué le ha animado.',
    },
    {
      kind: 'choice',
      prompt: 'Llevas cinco minutos y quieres seguir circulando. ¿Cómo sales?',
      options: ['«Bueno, adiós.»', '«Me ha gustado conocerte, suerte con tu primer evento. ¡Hasta luego!»', 'Ir al baño y no volver'],
      correct: 1,
      right: 'Salida perfecta. Te acaban de recordar con cariño.',
      wrong: 'Agradece, menciona algo suyo y despídete.',
    },
    {
      kind: 'say',
      prompt: 'Ensaya tu conversación entera en voz alta: apertura, pregunta y salida.',
      line: 'Qué buen sitio, ¿eh? ¿Qué te ha traído hoy? … Me ha encantado conocerte, ¡hasta luego!',
      tip: 'Cuanto más lo ensayes, menos te costará hacerlo en la vida real. Y eso es la misión.',
    },
  ],
};
