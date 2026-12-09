/** Okio's wardrobe: bought with coins, worn in his house and on the map. */
export type Item = { id: string; name: string; price: number; okio: string; slot: 'head' | 'eyes' | 'neck' };

export const outfits: Item[] = [
  { id: 'gorro', name: 'Gorro de fiesta', price: 40, okio: 'Para fiestas a las que no pienso ir.', slot: 'head' },
  { id: 'gafas', name: 'Gafas de «no te veo»', price: 60, okio: 'Si yo no te veo, tú no me ves. Ciencia.', slot: 'eyes' },
  { id: 'lazo', name: 'Lazo de primera cita', price: 70, okio: 'Elegante. Nervioso. Pero elegante.', slot: 'neck' },
  { id: 'bufanda', name: 'Bufanda de «no estoy nervioso»', price: 90, okio: 'Lo estoy. Pero abrigado.', slot: 'neck' },
  { id: 'corona', name: 'Corona del small talk', price: 150, okio: 'Me la he ganado. Bueno, me la has comprado.', slot: 'head' },
];

/** Coin packs (real payments switch on with the App Store release). */
export const coinPacks = [
  { id: 'pack-s', coins: 500, price: '1,99 €', okio: 'Un capricho.' },
  { id: 'pack-m', coins: 1200, price: '4,99 €', okio: 'El favorito de los indecisos.' },
  { id: 'pack-l', coins: 3000, price: '9,99 €', okio: 'Vas a vestirme como a una estrella.' },
];
