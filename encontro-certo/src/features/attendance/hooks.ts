import { useMemo } from 'react';

import type { AttendanceRecord, User } from '@/domain/types';
import { useServerState } from '@/services/api';
import { useSession } from '@/store/session';

export interface AttendanceTarget {
  person: User;
  record?: AttendanceRecord;
}

/**
 * Quem o usuário atual pode avaliar neste encontro:
 * anfitrião → convidadas aceitas; convidada aceita → anfitrião.
 */
export function useAttendanceTargets(eventId: string | undefined): AttendanceTarget[] {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    const event = eventId ? state.events[eventId] : undefined;
    if (!event || !currentUserId) return [];
    const accepted = Object.values(state.requests).filter((r) => r.eventId === event.id && r.status === 'accepted');
    let subjectIds: string[] = [];
    if (event.hostId === currentUserId) subjectIds = accepted.map((r) => r.requesterId);
    else if (accepted.some((r) => r.requesterId === currentUserId)) subjectIds = [event.hostId];
    return subjectIds
      .map((id) => state.users[id])
      .filter((u): u is User => Boolean(u))
      .map((person) => ({ person, record: state.attendance[`${event.id}:${currentUserId}:${person.id}`] }));
  }, [state, currentUserId, eventId]);
}

/** Resumo interno (ferramenta de demonstração). */
export function useAttendanceStats() {
  const state = useServerState();
  return useMemo(() => {
    const records = Object.values(state.attendance);
    return { total: records.length, noShows: records.filter((r) => r.status === 'no_show').length };
  }, [state]);
}
