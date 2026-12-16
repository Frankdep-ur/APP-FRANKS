import { describe, expect, it } from '@jest/globals';

import { PILOT_CITY } from '@/config';
import { photoSource } from '@/features/restaurants/photos';
import { buildMockEvents } from '@/mocks/events';
import { MOCK_RESTAURANTS } from '@/mocks/restaurants';

describe('restaurantes do piloto', () => {
  it('são todos da cidade do piloto e têm fotos embutidas no app', () => {
    expect(MOCK_RESTAURANTS.length).toBeGreaterThan(0);
    for (const r of MOCK_RESTAURANTS) {
      expect(r.city).toBe(PILOT_CITY);
      expect(r.photos.length).toBeGreaterThanOrEqual(3);
      for (const ref of r.photos) {
        const source = photoSource(ref);
        // Uma chave desconhecida viraria { uri: chave } e a foto não carregaria.
        expect(typeof source === 'object' && source !== null && 'uri' in source && source.uri === ref).toBe(false);
      }
    }
  });

  it('os encontros fictícios só usam restaurantes cadastrados', () => {
    const ids = new Set(MOCK_RESTAURANTS.map((r) => r.id));
    for (const e of buildMockEvents()) expect(ids.has(e.restaurantId)).toBe(true);
  });
});
