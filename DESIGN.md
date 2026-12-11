# Okio design system

Okio is a sarcastic, gamified app to practise social skills, with a pangolin that curls into a ball
under pressure. This file is the single source of truth for how it looks. Tokens live in
`src/theme.ts`; never write a literal colour, radius or font size in a screen.

## Voice

Sarcastic and kind, a parody of serious learning apps. Lesson names are awkward real moments
("Saludar sin morir en el intento", "Salir de una conversación sin fingir una llamada"). Okio never
threatens or guilts: it curls into a ball instead. Hearts are a **social battery**, the streak is
**days without hiding**.

## Look

- **Cream base** (`colors.cream`) with **vivid candy colours** (`candy`): purple, pink, lime, blue,
  yellow. Orange belongs to Okio only.
- **Chunky 3D**: every button, banner, pill and lesson has a darker edge under its face
  (superseded: see "Look: soft premium" below).
- **No corners**: pills and large radii only (`radius`).
- **Black pill nav** with soft, filled icons; Okio's tab is its face.
- **Type**: see "Look: soft premium" below.

## Worlds

Each skill is a world drawn behind the lessons, like a game map. World 1 is the savanna (where
pangolins live): stacked 3D terraces (lit top, darker side), acacias, rocks, clouds, a winding road
and a termite mound as the boss. Lessons are scale domes: pink with a tick (done), big yellow
and bobbing (next), lavender with a lock (locked).

| World | Skill | Boss |
| --- | --- | --- |
| La sabana del small talk | Starting conversations | 5 minutes with someone new |
| La selva de los silencios incómodos | Keeping a conversation going | Dinner with your partner's friends |
| El bosque de bambú de las entrevistas | Job interviews | "Tell me about yourself" |
| El volcán de las presentaciones | Public speaking | Presenting to the whole class |
| La montaña de la persuasión | Persuading and negotiating | Asking for a raise |
| La ciudad del networking | Meeting new people | An event where you know nobody |


## Sarcasm everywhere

Every line a user can read has Okio's voice: the benchmark is "Saludar sin morir en el intento".
Name the real thing, then undercut it with a short aside. Never mean about the user; Okio laughs *with* them.

- Titles: "Mirar a los ojos sin parecer un asesino", "Salir de una conversación sin fingir una llamada".
- Buttons: "Vale, vamos. Qué remedio." / "Otra vez, por si acaso" / "Todavía no. Paciencia."
- Labels and kickers: "Hablar con humanos sin sudar", "Misión en la vida real (sí, fuera del móvil)".
- Missions end with a cheeky rule: "Esconderte en el baño no cuenta."
- Exceptions: tab names, accessibility labels and errors that block the user stay plain and clear.

## Look: soft premium (current direction)

Calm and premium, never "gamey": think a modern companion app, not an arcade.

- **No outlines, no hard 3D edges, no shine stripes.** Depth comes from diffuse shadows tinted with the surface colour (`shadow.sm/md/lg(candy[x].glow)`).
- **Floating** (`Floating`): the counters and the tab bar are white pills with a soft shadow.
- **Buttons** (`Button`, `Surface`): flat pill, sans label, soft coloured shadow, they ease to 97 % when pressed.
- **Lessons** (`LessonNode`): small soft orbs lit from the top left, like tiny planets. The next one is bigger, glows and floats slowly.
- **Type**: sans serif only. Sora for titles and numbers, Figtree for everything else (`fonts`). No serif fonts.
- **World map**: steps seen from below (cliff face, contact shadow, top surface), round sand platforms under the lessons, no outlines.
- **Map direction:** lesson 1 at the top, the boss at the bottom of each world.
- **Mascot**: soft illustrated Okio, a chubby pangolin with pink, purple and lime scales, a cream belly, a thin warm-brown line and half-closed, unimpressed eyes. Poses in `assets/okio/` (wave, ball, mic, head).

## Voice, revised: natural sarcasm

Okio's humour is dry and occasional, never a punchline in every line.
- Most lines are short and plain ("Saludar da miedo. Luego no tanto."). One wry touch per screen at most.
- Reactions after answers are one or two words ("Eso es.", "Casi."); the learning sits in the one-line why.
- Okio speaks in the first person, from his own bubble, and is never mean.

## Lessons: questions, not reading

Lessons work like Duolingo or Ziggy: answer first, learn from the one-line explanation.
Types: true or myth, what would you do, complete the sentence, and one line to say out loud. No paragraphs.

## Rules from Laura (Dec 10)

- Buttons are flat: solid colour, no shadow, no gradient, 52 px tall, 17 px label. Cards are flat too.
- Nothing that looks AI-made: no gradients behind cards, no tinted glows, no decorative bands.
- Every back / close icon uses the same chunky rounded stroke as the nav icons (`BackIcon`, `CloseIcon`).
- Nav: compact white pill; the current tab sits on a pale pill in its own colour (no dot).
- Speech bubbles have a real pointed tail toward Okio's mouth.
- Okio moves by parts (blink, breathing), not whole-body bouncing. Hands and mouth need layered art.
- Okio's name can't be changed.
- Lessons unlock strictly in order. A locked lesson only says to finish the earlier ones. No skipping.
- Voice: Okio is a scared pangolin who curls into a ball; dry, Gen Z, natural sarcasm, tells his own story.
- Hierarchy first (Hick's law): one main action per screen, fewer choices visible at once.
- Worlds: toon shading and a warm brown outline (#6E4637) on trees, rocks, clouds and landmarks, the same line as Okio's drawing. Tufts, flowers and pebbles give each world life.
- Lessons teach one technique each: technique card (3 steps + example chat), chat-style scenes to apply it, why it works, say it out loud, recap.

## Okio orange (Dec 2026)

- **Mascot:** flat vector pangolin in `src/components/okioArt.ts` (body) + face drawn in `Okio.tsx`. Colours: body #FF7A3D, scales #EC5F22 / #D94E15, cream #FFE9D6, ink #2A2140. Curled ball = scalloped ball with a spiral.
- **Colour:** Okio orange is the only action colour (buttons, progress, current lesson). Text on orange is ink. Screens are white; surfaces are belly cream #FFF4EC. Lime = right, pink = wrong, yellow = coins.
- **Buttons:** orange pill with a solid ink shadow set down-right (3, 4); pressing pushes it onto the shadow. No blur shadows anywhere.
- **Okio's four signatures:**
  1. Scales: lessons on the map are scales, progress fills scale by scale, the world number sits on a scale.
  2. Chat bubbles: cards and answers have one small "message" corner; Okio's questions are his messages, your answers are your replies.
  3. Okio peeks: `OkioPeek` sits on the top edge of a card; he ducks when you fail and pops up happy when you get it right.
  4. Handwritten notes: `Note` (Gochi Hand), slightly tilted sarcastic asides with a scribbled arrow.
