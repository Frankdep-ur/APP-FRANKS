import type { InterestRequest, User } from '@/domain/types';

import type { ServerEvent } from './bus';
import type { DbState } from './db';

/** Marca uma solicitação de outra pessoa cuja autora não pode ser revelada. */
export const HIDDEN_ID = 'hidden';

/**
 * Recorta o banco para quem está vendo (`viewerId`, `null` = visitante), como
 * uma API real faria. Cada pessoa recebe só o que pode ver:
 * - todos os encontros e restaurantes (o feed é público);
 * - perfis de quem criou encontros, dela mesma e de quem tem solicitação ou
 *   conversa com ela; o telefone só vai no próprio perfil;
 * - as próprias solicitações (enviadas ou recebidas). Das outras, só as aceitas,
 *   sem autora nem foto, para o app contar as vagas restantes;
 * - só as conversas e mensagens de que participa;
 * - só os registros de presença que ela mesma fez.
 */
export function snapshotFor(state: DbState, viewerId: string | null): DbState {
  const isMine = (r: InterestRequest) => viewerId !== null && (r.hostId === viewerId || r.requesterId === viewerId);

  const visibleUsers = new Set<string>();
  if (viewerId) visibleUsers.add(viewerId);
  for (const event of Object.values(state.events)) visibleUsers.add(event.hostId);

  const requests: DbState['requests'] = {};
  for (const request of Object.values(state.requests)) {
    if (isMine(request)) {
      requests[request.id] = request;
      visibleUsers.add(request.hostId);
      visibleUsers.add(request.requesterId);
    } else if (request.status === 'accepted') {
      requests[request.id] = { ...request, requesterId: HIDDEN_ID, photoUri: '' };
    }
  }

  const chats: DbState['chats'] = {};
  const messages: DbState['messages'] = {};
  if (viewerId) {
    for (const chat of Object.values(state.chats)) {
      if (chat.hostId !== viewerId && chat.guestId !== viewerId) continue;
      chats[chat.id] = chat;
      messages[chat.id] = state.messages[chat.id] ?? [];
      visibleUsers.add(chat.hostId);
      visibleUsers.add(chat.guestId);
    }
  }

  const users: DbState['users'] = {};
  for (const id of visibleUsers) {
    const user = state.users[id];
    if (user) users[id] = id === viewerId ? user : publicProfile(user);
  }

  const attendance: DbState['attendance'] = {};
  if (viewerId) {
    for (const [key, record] of Object.entries(state.attendance)) {
      if (record.reporterId === viewerId) attendance[key] = record;
    }
  }

  return {
    users,
    restaurants: state.restaurants,
    events: state.events,
    requests,
    chats,
    messages,
    attendance,
    seededAt: state.seededAt,
  };
}

function publicProfile(user: User): User {
  return { ...user, phone: '' };
}

/** Quem deve receber o aviso de cada evento do servidor (toasts no app). */
export function eventAudience(event: ServerEvent): string[] {
  switch (event.type) {
    case 'request.created':
      return [event.request.hostId];
    case 'request.responded':
      return [event.request.requesterId];
    case 'message.sent':
      return [event.chat.hostId, event.chat.guestId];
    default:
      return [];
  }
}
