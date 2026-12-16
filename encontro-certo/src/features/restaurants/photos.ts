import type { ImageSource } from 'expo-image';

import type { Restaurant } from '@/domain/types';

/**
 * Fotos embutidas no app para o piloto (vindas do Instagram de cada casa).
 * As chaves batem com `Restaurant.photos`; qualquer outro valor é tratado como URL,
 * então a troca para fotos vindas da API não exige mudar as telas.
 */
const BUNDLED: Record<string, number> = {
  'cabana-argentina/1': require('@/assets/restaurants/cabana-argentina/1.jpg'),
  'cabana-argentina/2': require('@/assets/restaurants/cabana-argentina/2.jpg'),
  'cabana-argentina/3': require('@/assets/restaurants/cabana-argentina/3.jpg'),
  'cabana-argentina/4': require('@/assets/restaurants/cabana-argentina/4.jpg'),
  'cabana-argentina/5': require('@/assets/restaurants/cabana-argentina/5.jpg'),
  'giardino/1': require('@/assets/restaurants/giardino/1.jpg'),
  'giardino/2': require('@/assets/restaurants/giardino/2.jpg'),
  'giardino/3': require('@/assets/restaurants/giardino/3.jpg'),
  'giardino/4': require('@/assets/restaurants/giardino/4.jpg'),
  'giardino/5': require('@/assets/restaurants/giardino/5.jpg'),
  'salsa-rooftop/1': require('@/assets/restaurants/salsa-rooftop/1.jpg'),
  'salsa-rooftop/2': require('@/assets/restaurants/salsa-rooftop/2.jpg'),
  'salsa-rooftop/3': require('@/assets/restaurants/salsa-rooftop/3.jpg'),
  'salsa-rooftop/4': require('@/assets/restaurants/salsa-rooftop/4.jpg'),
  'salsa-rooftop/5': require('@/assets/restaurants/salsa-rooftop/5.jpg'),
};

export type PhotoSource = number | ImageSource;

/** Converte uma referência de foto (chave embutida ou URL) em fonte de imagem. */
export function photoSource(ref: string): PhotoSource {
  return BUNDLED[ref] ?? { uri: ref };
}

export function restaurantPhotos(restaurant: Restaurant): PhotoSource[] {
  return (restaurant.photos ?? []).map(photoSource);
}

export function restaurantCoverPhoto(restaurant: Restaurant): PhotoSource | null {
  const first = restaurant.photos?.[0];
  return first ? photoSource(first) : null;
}
