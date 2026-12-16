import type { Restaurant } from '@/domain/types';

export const priceLabel = (level: Restaurant['priceLevel']) => '$'.repeat(level);

export const restaurantSubtitle = (r: Restaurant) => `${r.cuisine} · ${r.neighborhood}`;

/** Link de busca do Google Maps para "como chegar". */
export const mapsUrl = (r: Restaurant) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.name} ${r.city}`)}`;

export const instagramUrl = (handle: string) => `https://www.instagram.com/${handle}/`;
