import { useMemo } from 'react';

import { isUpcoming } from '@/domain/rules';
import type { Restaurant } from '@/domain/types';
import { useServerState } from '@/services/api';

export interface RestaurantListItem {
  restaurant: Restaurant;
  upcomingCount: number;
}

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

export function useRestaurants(query = ''): RestaurantListItem[] {
  const state = useServerState();
  return useMemo(() => {
    const now = new Date();
    const counts = new Map<string, number>();
    for (const e of Object.values(state.events)) {
      if (isUpcoming(e, now)) counts.set(e.restaurantId, (counts.get(e.restaurantId) ?? 0) + 1);
    }
    const q = normalize(query.trim());
    return Object.values(state.restaurants)
      .filter((r) => !q || normalize(`${r.name} ${r.cuisine} ${r.neighborhood}`).includes(q))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((restaurant) => ({ restaurant, upcomingCount: counts.get(restaurant.id) ?? 0 }));
  }, [state, query]);
}

export function useRestaurant(id: string | undefined): Restaurant | null {
  const state = useServerState();
  return id ? (state.restaurants[id] ?? null) : null;
}
