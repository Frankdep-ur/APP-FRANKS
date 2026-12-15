import type { Restaurant } from '@/domain/types';

export const priceLabel = (level: Restaurant['priceLevel']) => '$'.repeat(level);

export const restaurantSubtitle = (r: Restaurant) => `${r.cuisine} · ${r.neighborhood}`;
