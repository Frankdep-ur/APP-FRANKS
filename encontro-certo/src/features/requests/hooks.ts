import { useMemo } from 'react';

import type { InterestRequest, User } from '@/domain/types';
import { buildEventView, type EventView } from '@/features/events/selectors';
import { useServerState, type ServerState } from '@/services/api';
import { useSession } from '@/store/session';

export interface RequestView {
  request: InterestRequest;
  requester: User;
  host: User;
  eventView: EventView;
  chatId?: string;
}

function buildRequestView(state: ServerState, request: InterestRequest, viewerId: string | null): RequestView | null {
  const requester = state.users[request.requesterId];
  const host = state.users[request.hostId];
  const event = state.events[request.eventId];
  if (!requester || !host || !event) return null;
  const eventView = buildEventView(state, event, viewerId);
  if (!eventView) return null;
  const chat = Object.values(state.chats).find((c) => c.requestId === request.id);
  return { request, requester, host, eventView, chatId: chat?.id };
}

const STATUS_ORDER = { pending: 0, accepted: 1, declined: 2 } as const;

export interface ReceivedGroup {
  eventView: EventView;
  requests: RequestView[];
}

/** Solicitações recebidas (anfitrião), agrupadas por encontro. */
export function useReceivedRequests(): ReceivedGroup[] {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    if (!currentUserId) return [];
    const groups = new Map<string, ReceivedGroup>();
    for (const request of Object.values(state.requests)) {
      if (request.hostId !== currentUserId) continue;
      const view = buildRequestView(state, request, currentUserId);
      if (!view) continue;
      const group = groups.get(request.eventId) ?? { eventView: view.eventView, requests: [] };
      group.requests.push(view);
      groups.set(request.eventId, group);
    }
    return [...groups.values()]
      .map((g) => ({
        ...g,
        requests: g.requests.sort(
          (a, b) =>
            STATUS_ORDER[a.request.status] - STATUS_ORDER[b.request.status] ||
            b.request.createdAt.localeCompare(a.request.createdAt),
        ),
      }))
      .sort((a, b) => a.eventView.event.startsAt.localeCompare(b.eventView.event.startsAt));
  }, [state, currentUserId]);
}

/** Interesses enviados (convidada). */
export function useSentRequests(): RequestView[] {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    if (!currentUserId) return [];
    return Object.values(state.requests)
      .filter((r) => r.requesterId === currentUserId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((r) => buildRequestView(state, r, currentUserId))
      .filter((v): v is RequestView => v !== null);
  }, [state, currentUserId]);
}

export function useRequestView(requestId: string | undefined): RequestView | null {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    const request = requestId ? state.requests[requestId] : undefined;
    return request ? buildRequestView(state, request, currentUserId) : null;
  }, [state, currentUserId, requestId]);
}

export function usePendingReceivedCount(): number {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(
    () =>
      currentUserId
        ? Object.values(state.requests).filter((r) => r.hostId === currentUserId && r.status === 'pending').length
        : 0,
    [state, currentUserId],
  );
}

/** Solicitações de um encontro específico (visão do anfitrião). */
export function useEventRequests(eventId: string | undefined): RequestView[] {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    if (!eventId) return [];
    return Object.values(state.requests)
      .filter((r) => r.eventId === eventId)
      .sort(
        (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || b.createdAt.localeCompare(a.createdAt),
      )
      .map((r) => buildRequestView(state, r, currentUserId))
      .filter((v): v is RequestView => v !== null);
  }, [state, currentUserId, eventId]);
}
