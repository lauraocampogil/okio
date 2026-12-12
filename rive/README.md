# Okio in Rive

- `rive/okio-mesh`: **the one to use.** Okio's six original poses, each one image on a skinned mesh (spine, head, tail bones), mouths as overlays so he talks in any mood. Same inputs as below.

- `rive/okio`: **the rigged Okio**, built from the Gemini parts sheet (`source/parts-sheet.jpg`, cut into `parts/`).
  Tail, crest, arms, head, eyes, brows and mouth move on their own.
- `rive/okio-poses`: fallback built from the six original poses (one image per mood).

State machine **Okio** (inputs, same in both files):
- `mood` (number): 0 bored · 1 happy · 2 sad · 3 scared · 4 wow · 5 sarcastic
- `talking` (bool): the mouth cycles through 4 talking shapes
- `pet` (trigger): happy head tilt and tail swish
- `tap` (trigger): a small flinch of the head

Layers: Idle (breathing, head bob, tail wag, crest sway, arms sway), Blink, Mood (face + body pose), Talk, Touch.

Edit `okio.rml` directly. Build: `rive rive/okio --verify` · preview: `rive rive/okio` · export for the app:
`rive login`, then `rive rive/okio --publish`, and copy the `.riv` to `assets/okio/okio.riv`.
