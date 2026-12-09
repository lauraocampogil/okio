# Okio

**Saludar sin morir en el intento.** A sarcastic, gamified app to practise social skills: short
lessons, speaking practice with AI feedback and real-life missions, guided by Okio, a pangolin that
curls into a ball under pressure.

## Status

Phase 1: design system and the savanna route map.

| Route | What it is |
| --- | --- |
| `(tabs)/index` | Route: world 1 (the savanna) with 10 lessons on a winding road |
| `lesson/[id]` | Lesson sheet: what you'll learn and the real mission it unlocks |
| `(tabs)/misiones`, `okio`, `perfil` | Placeholders for the next phases |

Content lives in `src/data/worlds.ts`; progress is mocked until Supabase is wired.

## Stack

Expo SDK 58 · Expo Router · react-native-svg · Sora + Figtree (Google Fonts).

## Run

```bash
npm install
npx expo start
```

Checks: `npx tsc --noEmit`. Design rules: see `DESIGN.md`.

Okio helps with everyday shyness and nerves. It is not a treatment for social anxiety.

## Web preview as a Claude artifact

```bash
CI=1 EXPO_OFFLINE=1 npx expo export --platform web
python3 scripts/web_artifact.py dist ../okio-web   # base-relative paths, phone-width column
```
