/**
 * Okio's Rive file. Until it is exported (`rive login`, then `rive rive/okio-mesh --publish`,
 * copied to assets/okio/okio.riv), this stays null and Okio is drawn from his PNG poses.
 * When the file exists, replace the line below with:
 *   export const OKIO_RIV: number | null = require('../../assets/okio/okio.riv');
 */
export const OKIO_RIV: number | null = null;

/** The state machine's `mood` input: 0 bored, 1 happy, 2 sad, 3 scared, 4 wow, 5 sarcastic. */
export const MOOD_INDEX = { bored: 0, happy: 1, sad: 2, scared: 3, wow: 4, sarcastic: 5 } as const;
