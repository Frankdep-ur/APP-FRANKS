import { countAccepted, hasStarted, isUpcoming } from '@/domain/rules';
import type { DateEvent, InterestRequest, Restaurant, User } from '@/domain/types';
import type { ServerState } from '@/services/api';
import { dayDiff } from '@/utils/date';

/** Encontro "montado" com tudo que as telas precisam exibir. */
export interface EventView {
  event: DateEvent;
  host: User;
  restaurant: Restaurant;
  acceptedCount: number;
  pendingCount: number;
  slotsLeft: number;
  isFull: boolean;
  started: boolean;
  isHost: boolean;
  /** Solicitação do usuário atual para este encontro (se houver). */
  myRequest?: InterestRequest;
}

export function buildEventView(
  state: ServerState,
  event: DateEvent,
  viewerId: string | null,
  now: Date = new Date(),
): EventView | null {
  const host = state.users[event.hostId];
  const restaurant = state.restaurants[event.restaurantId];
  if (!host || !restaurant) return null;

  const requests = Object.values(state.requests).filter((r) => r.eventId === event.id);
  const acceptedCount = countAccepted(event.id, requests);
  const slotsLeft = Math.max(0, event.slots - acceptedCount);
  return {
    event,
    host,
    restaurant,
    acceptedCount,
    pendingCount: requests.filter((r) => r.status === 'pending').length,
    slotsLeft,
    isFull: slotsLeft === 0,
    started: hasStarted(event, now),
    isHost: viewerId === event.hostId,
    myRequest: viewerId ? requests.find((r) => r.requesterId === viewerId) : undefined,
  };
}

export type FeedFilter = 'all' | 'today' | 'tomorrow' | 'week';

export const FEED_FILTERS: { value: FeedFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'today', label: 'Hoje' },
  { value: 'tomorrow', label: 'Amanhã' },
  { value: 'week', label: 'Próximos 7 dias' },
];

export function matchesFilter(event: DateEvent, filter: FeedFilter, now: Date = new Date()): boolean {
  if (filter === 'all') return true;
  const diff = dayDiff(now, new Date(event.startsAt));
  if (filter === 'today') return diff === 0;
  if (filter === 'tomorrow') return diff === 1;
  return diff >= 0 && diff < 7;
}

export function selectFeed(
  state: ServerState,
  viewerId: string | null,
  filter: FeedFilter,
  now: Date = new Date(),
): EventView[] {
  return Object.values(state.events)
    .filter((e) => isUpcoming(e, now) && matchesFilter(e, filter, now))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((e) => buildEventView(state, e, viewerId, now))
    .filter((v): v is EventView => v !== null);
}

export function selectRestaurantEvents(
  state: ServerState,
  restaurantId: string,
  viewerId: string | null,
  now: Date = new Date(),
): EventView[] {
  return Object.values(state.events)
    .filter((e) => e.restaurantId === restaurantId && isUpcoming(e, now))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((e) => buildEventView(state, e, viewerId, now))
    .filter((v): v is EventView => v !== null);
}

export function selectHostedEvents(state: ServerState, hostId: string, now: Date = new Date()): EventView[] {
  return Object.values(state.events)
    .filter((e) => e.hostId === hostId)
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt))
    .map((e) => buildEventView(state, e, hostId, now))
    .filter((v): v is EventView => v !== null);
}
