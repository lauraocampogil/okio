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

## Look: Glow, pastel (current direction)

Relaxing, dreamy and premium: the whole app floats on a soft pastel gradient where colour behaves like light. Okio stays sarcastic: the calm is in the look, never in the voice.

- **Base**: one pastel gradient behind every screen (`backdrop`: sky, lilac, pink, peach), soft haze blobs, faint sparkles. Dark ink text.
- **Mascot**: soft Tolan-like volume with gentle gradients and a simple face, not glowing or translucent.
- **Colour as light** (`glow`, `aura`): coral, peach, pink, lilac, sky and mint, always blended in gradients, never flat blocks.
- **Surfaces**: frosted white glass (white veil, bright hairline edge). Main buttons are pills of blended light (`aura.dawn`) with dark text.
- **Lessons**: small orbs of light with an aura. Done = warm, next = brightest and breathes slowly (`breath`), locked = white glass, boss = mint and sky.
- **Motion**: slow, breathing rhythm (about 5 s a cycle). Nothing snaps or bounces.
- **Type**: sans serif only. Sora for titles and numbers, Figtree for text.
- **Map direction**: lesson 1 at the top, the boss at the bottom of each world.
