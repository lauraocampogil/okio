# Okio in Rive

`rive/okio` is a Rive CLI project: Okio built from his original Gemini poses (`poses/`), in `okio.rml`.
Each mood shows the original pose; the `*_closed.png` files are the blink frames.

State machine **Okio** (inputs):
- `mood` (number): 0 bored · 1 happy · 2 sad · 3 scared · 4 wow · 5 sarcastic
- `talking` (bool): chatty bob while he talks
- `pet` (trigger): happy hop
- `tap` (trigger): startle squash

Layers: Idle (breathing, gentle sway), Blink, Mood (pose swap with a pop), Talk, Touch.

Build: `rive rive/okio --verify` · preview: `rive rive/okio` · export the app file:
`rive login` then `rive rive/okio --publish`, and copy the `.riv` to `assets/okio/okio.riv`.
