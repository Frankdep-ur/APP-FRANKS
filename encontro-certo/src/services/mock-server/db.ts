import type {
  AttendanceRecord,
  Chat,
  DateEvent,
  InterestRequest,
  Message,
  Restaurant,
  User,
} from '@/domain/types';
import { isUpcoming } from '@/domain/rules';
import { buildMockEvents, buildMockRequests } from '@/mocks/events';
import { MOCK_RESTAURANTS } from '@/mocks/restaurants';
import { buildMockUsers } from '@/mocks/users';
import { createStore } from '@/store/createStore';

/**
 * "Banco de dados" do backend mock. Fica em memória e é persistido no
 * AsyncStorage (ver bootstrap). Representa o que estaria no servidor.
 */
export interface DbState {
  users: Record<string, User>;
  restaurants: Record<string, Restaurant>;
  events: Record<string, DateEvent>;
  requests: Record<string, InterestRequest>;
  chats: Record<string, Chat>;
  /** Mensagens por chat, em ordem cronológica. */
  messages: Record<string, Message[]>;
  /** Registros internos de presença/no-show. */
  attendance: Record<string, AttendanceRecord>;
  seededAt: string;
}

export const DB_STORAGE_KEY = 'encontro-certo:mock-db';
/** v2: piloto em São José do Rio Preto (restaurantes novos; dados antigos são descartados). */
export const DB_STORAGE_VERSION = 2;

const byId = <T extends { id: string }>(items: T[]): Record<string, T> =>
  Object.fromEntries(items.map((item) => [item.id, item]));

function buildSeedContent(now: Date) {
  const users = buildMockUsers(now);
  const events = buildMockEvents(now);
  const photosByUser = Object.fromEntries(users.map((u) => [u.id, u.photos]));
  const requests = buildMockRequests(events, photosByUser, now);
  return { users, events, requests };
}

export function createSeedState(now: Date = new Date()): DbState {
  const { users, events, requests } = buildSeedContent(now);
  return {
    users: byId(users),
    restaurants: byId(MOCK_RESTAURANTS),
    events: byId(events),
    requests: byId(requests),
    chats: {},
    messages: {},
    attendance: {},
    seededAt: now.toISOString(),
  };
}

/**
 * Banco vazio do piloto conectado: só o catálogo de restaurantes, sem perfis
 * nem encontros fictícios (as pessoas são reais).
 */
export function createEmptyState(now: Date = new Date()): DbState {
  return {
    users: {},
    restaurants: byId(MOCK_RESTAURANTS),
    events: {},
    requests: {},
    chats: {},
    messages: {},
    attendance: {},
    seededAt: now.toISOString(),
  };
}

/** O catálogo de restaurantes é curado no servidor: sempre vem da lista atual. */
export function withCurrentCatalog(state: DbState): DbState {
  return { ...state, restaurants: byId(MOCK_RESTAURANTS) };
}

/**
 * Se todos os encontros fictícios já passaram (app aberto dias depois),
 * recria só os dados fictícios, preservando o que o usuário criou.
 */
export function refreshStaleSeed(state: DbState, now: Date = new Date()): DbState {
  const seedEvents = Object.values(state.events).filter((e) => state.users[e.hostId]?.isMock);
  if (seedEvents.some((e) => isUpcoming(e, now))) return withCurrentCatalog(state);

  const { users, events, requests } = buildSeedContent(now);
  const isSeedEvent = (id: string) => id.startsWith('evt_seed_');
  const isSeedRequest = (id: string) => id.startsWith('req_seed_');
  // Conversas/registros dos encontros fictícios antigos saem junto (os IDs são reaproveitados).
  const keptChats = Object.values(state.chats).filter((c) => !isSeedEvent(c.eventId));
  const keptChatIds = new Set(keptChats.map((c) => c.id));

  return {
    ...state,
    users: { ...byId(users), ...state.users },
    restaurants: byId(MOCK_RESTAURANTS),
    events: {
      ...Object.fromEntries(Object.entries(state.events).filter(([id]) => !isSeedEvent(id))),
      ...byId(events),
    },
    requests: {
      ...Object.fromEntries(
        Object.entries(state.requests).filter(([, r]) => !isSeedRequest(r.id) && !isSeedEvent(r.eventId)),
      ),
      ...byId(requests),
    },
    chats: byId(keptChats),
    messages: Object.fromEntries(Object.entries(state.messages).filter(([chatId]) => keptChatIds.has(chatId))),
    attendance: Object.fromEntries(
      Object.entries(state.attendance).filter(([, a]) => !isSeedEvent(a.eventId)),
    ),
    seededAt: now.toISOString(),
  };
}

export const db = createStore<DbState>(createSeedState());
