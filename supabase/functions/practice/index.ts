// Supabase Edge Function: conversation practice with an AI model.
// The app sends the scenario and the conversation; this function plays the character and Okio the coach.
// Secret needed: ANTHROPIC_API_KEY (supabase secrets set ANTHROPIC_API_KEY=...). Optional: PRACTICE_MODEL.
// The key never reaches the phone. Requests must come from a signed-in (anonymous is fine) user.

const MODEL = Deno.env.get('PRACTICE_MODEL') ?? 'claude-haiku-5-5';
const KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };

type Msg = { from: 'them' | 'you'; text: string };
type Scenario = { name: string; who: string; where: string; goal: string; skills: string[]; opener: string };

const SKILLS: Record<string, string> = {
  abrir: 'empezar la conversación comentando algo compartido y terminando con una pregunta fácil',
  preguntas: 'hacer preguntas que abren (qué, cómo, por qué) en vez de preguntas de sí o no',
  escuchar: 'escuchar y tirar del hilo: repetir o retomar palabras de la otra persona y preguntar por ellas',
  contar: 'contar algo de uno mismo con un detalle concreto y devolver la pregunta',
  silencio: 'salir de un silencio volviendo a algo que la otra persona dijo antes',
  pedir: 'pedir algo con claridad, con un solo «perdona» y dando las gracias',
  salir: 'despedirse en tres tiempos: señal («bueno…»), cierre con algo de la charla y deseo o plan; sin fingir llamadas',
};

async function ask(system: string, user: string, maxTokens = 400) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }),
  });
  if (!r.ok) throw new Error(`model ${r.status}`);
  const j = await r.json();
  const text: string = j.content?.[0]?.text ?? '';
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  return JSON.parse(json);
}

const transcript = (sc: Scenario, h: Msg[]) => h.map((m) => `${m.from === 'you' ? 'USUARIO' : sc.name.toUpperCase()}: ${m.text}`).join('\n');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!KEY) return new Response(JSON.stringify({ error: 'no key' }), { status: 503, headers: cors });
    if (!req.headers.get('authorization')) return new Response('unauthorized', { status: 401, headers: cors });
    const { mode, scenario: sc, history } = (await req.json()) as { mode: 'turn' | 'review'; scenario: Scenario; history: Msg[] };
    if (!sc || !Array.isArray(history) || history.length > 40) return new Response('bad request', { status: 400, headers: cors });
    const skills = sc.skills.map((s) => `- ${SKILLS[s] ?? s}`).join('\n');

    if (mode === 'turn') {
      const system = `Eres ${sc.name}, ${sc.who}. Lugar: ${sc.where}. Hablas en español de España, natural, frases cortas (1-3), como una persona real por chat.
Eres una persona normal y amable: contestas siempre a lo que te dicen de verdad (si te preguntan «¿tienes hambre?», respondes a eso). Si el usuario te hace una pregunta abierta o retoma lo que dijiste, te animas y cuentas más; si te da poco (un «sí», una pregunta de sí/no), contestas con naturalidad pero más breve, sin ser borde ni cortante, y dejas que sea el usuario quien mantenga la charla. Si se despide bien, te despides con amabilidad. Nunca rompas el personaje ni des consejos.
Además, Okio (un pangolín tímido y cariñoso que hace de coach) da UNA pista breve (máx. 25 palabras, en segunda persona, cálida, frase completa) sobre el último mensaje del usuario, según estas habilidades:
${skills}
Objetivo del usuario: ${sc.goal}
La conversación tiene un principio, un desarrollo y un final, y dura unos 6 mensajes del usuario. Este es el mensaje número ${history.filter((m) => m.from === 'you').length} del usuario.
- Mensajes 1-2: presentaos, la situación arranca.
- Mensajes 3-4: cuentas algo más tuyo si el usuario lo ha ganado.
- Mensaje 5: das una señal clara de que te tienes que ir (te toca, llega alguien, tienes clase…), para que el usuario pueda despedirse.
- Mensaje 6 o en cuanto el usuario se despida: te despides tú con una frase corta y done=true.
Nunca dejes la conversación abierta después del mensaje 7: despídete y done=true.
Responde SOLO con JSON: {"reply": "...", "tip": "...", "done": true|false}.`;
      const out = await ask(system, `Conversación hasta ahora:\n${transcript(sc, history)}\n\nResponde como ${sc.name} al último mensaje del USUARIO.`);
      return new Response(JSON.stringify(out), { headers: { ...cors, 'content-type': 'application/json' } });
    }

    const system = `Eres Okio, un pangolín tímido y cariñoso que enseña habilidades sociales. Evalúa con honestidad y amabilidad la conversación del USUARIO (no la del personaje) en estas habilidades:
${sc.skills.map((s) => `${s}: ${SKILLS[s] ?? s}`).join('\n')}
Responde SOLO con JSON: {"score": 0-100, "skills": [{"skill": "<id>", "name": "<nombre corto en español>", "level": 0-3}], "good": "<su mejor momento, citando su frase, 1-2 frases>", "tryNext": "<una sola cosa concreta para la próxima vez, 1-2 frases>", "okio": "<una frase cálida y con algo de humor de Okio>", "moves": [{"i": <número del mensaje del usuario, empezando en 1>, "mark": "brillante|bien|mejorable", "note": "<por qué, máx. 20 palabras, en tono amable>", "better": "<solo si es mejorable: cómo lo habrías dicho, en una frase natural>"}]}. Incluye un elemento en "moves" por cada mensaje del USUARIO, como el análisis de una partida de ajedrez.`;
    const out = await ask(system, transcript(sc, history), 1200);
    return new Response(JSON.stringify(out), { headers: { ...cors, 'content-type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: cors });
  }
});
