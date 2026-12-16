import { useMemo } from 'react';

import { useServerState } from '@/services/api';
import { useSession } from '@/store/session';

import {
  buildEventView,
  selectFeed,
  selectHostedEvents,
  selectRestaurantEvents,
  type EventView,
  type FeedFilter,
} from './selectors';

export function useFeedEvents(filter: FeedFilter): EventView[] {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => selectFeed(state, currentUserId, filter), [state, currentUserId, filter]);
}

export function useEventView(eventId: string | undefined): EventView | null {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    const event = eventId ? state.events[eventId] : undefined;
    return event ? buildEventView(state, event, currentUserId) : null;
  }, [state, currentUserId, eventId]);
}

export function useRestaurantEvents(restaurantId: string | undefined): EventView[] {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(
    () => (restaurantId ? selectRestaurantEvents(state, restaurantId, currentUserId) : []),
    [state, currentUserId, restaurantId],
  );
}

export function useHostedEvents(): EventView[] {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => (currentUserId ? selectHostedEvents(state, currentUserId) : []), [state, currentUserId]);
}
