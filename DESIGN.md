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
  (`Block3D`, `depth`). Pressing drops the face onto the edge. No shine stripes or glossy highlights: colour blocks stay flat.
- **No corners**: pills and large radii only (`radius`).
- **Black pill nav** with soft, filled icons; Okio's tab is its face.
- **Type**: Bricolage Grotesque (display, 700–800), Bricolage Grotesque (body, 500–700)).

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

## Signature: Okio's scales

Everything that would be a plain disc or rectangle in other apps borrows the layered scales on Okio's back:

- **Lesson nodes** are scale domes (`LessonNode`): a half-dome with two growth rings, sitting on a darker copy of itself. Pressing drops the face onto the body.
- **Buttons and banners** hang a row of half-scales under their edge (`ScaleSkirt`, `Block3D scales`).
- **World badge** (`ScaleBadge`): cream medallion with nested scale rings and the world number.
- **Map direction:** lesson 1 is at the top and the route goes down; the boss waits at the bottom of each world.

## Sarcasm everywhere

Every line a user can read has Okio's voice: the benchmark is "Saludar sin morir en el intento".
Name the real thing, then undercut it with a short aside. Never mean about the user; Okio laughs *with* them.

- Titles: "Mirar a los ojos sin parecer un asesino", "Salir de una conversación sin fingir una llamada".
- Buttons: "Vale, vamos. Qué remedio." / "Otra vez, por si acaso" / "Todavía no. Paciencia."
- Labels and kickers: "Hablar con humanos sin sudar", "Misión en la vida real (sí, fuera del móvil)".
- Missions end with a cheeky rule: "Esconderte en el baño no cuenta."
- Exceptions: tab names, accessibility labels and errors that block the user stay plain and clear.

## Illustration style (mascot and UI)

Thick black outlines (`outline` token, 3 px) and flat vivid colours: pink, purple, lime and cream. No white sticker border, no gradients, no glossy highlights.
Okio is a chubby pangolin with pink, purple and lime scales, a cream face and belly, and half-closed, unimpressed eyes. The poses live in `assets/okio/` (wave, ball, mic, head).
The same outline goes on blocks, lesson nodes, bubbles and every drawing in the world maps.
