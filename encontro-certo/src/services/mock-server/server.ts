import {
  GATED_ACTION_LABEL,
  MAX_MESSAGE_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_PHOTOS,
  MIN_PHOTOS,
  genderAllowedFor,
  getMissingRequirements,
  hasStarted,
  slotsLeft,
  validateAge,
  validateEventStart,
  validateName,
  validateSlots,
} from '@/domain/rules';
import type {
  AttendanceRecord,
  AttendanceStatus,
  Chat,
  DateEvent,
  Gender,
  GatedAction,
  InterestRequest,
  Message,
  User,
} from '@/domain/types';
import { ApiError } from '@/services/errors';
import { createId } from '@/utils/id';
import { isValidPhoneBR, onlyDigits } from '@/utils/phone';
import { formatEventDateTime } from '@/utils/date';

import { serverBus } from './bus';
import { db, type DbState } from './db';
import { smsGateway } from './smsGateway';

/**
 * Backend mock. Cada função recebe o `actorId` (quem está chamando, como se
 * viesse de um token) e aplica as mesmas validações que a API real deve
 * aplicar. A UI também valida, mas a fonte da verdade é aqui.
 */

const nowIso = () => new Date().toISOString();

function getState(): DbState {
  return db.getState();
}

function requireUser(actorId: string | null | undefined): User {
  const user = actorId ? getState().users[actorId] : undefined;
  if (!user) throw new ApiError('unauthenticated', 'Faça login para continuar.');
  return user;
}

function assertCanPerform(user: User, action: GatedAction) {
  const missing = getMissingRequirements(user);
  if (missing.length > 0) {
    const parts: string[] = [];
    if (missing.includes('phone')) parts.push('verificar seu telefone');
    if (missing.includes('photos')) parts.push(`enviar pelo menos ${MIN_PHOTOS} fotos`);
    throw new ApiError(
      'requirements_missing',
      `Para ${GATED_ACTION_LABEL[action]} você precisa ${parts.join(' e ')}.`,
    );
  }
  if (!genderAllowedFor(action, user.gender)) {
    const message =
      action === 'create_event'
        ? 'Somente homens podem criar encontros.'
        : 'Somente mulheres podem confirmar interesse em encontros.';
    throw new ApiError('forbidden', message);
  }
}

function requireEvent(eventId: string): DateEvent {
  const event = getState().events[eventId];
  if (!event) throw new ApiError('not_found', 'Encontro não encontrado.');
  return event;
}

function findUserByPhone(phone: string): User | undefined {
  return Object.values(getState().users).find((u) => u.phone === phone && !u.isMock);
}

function normalizePhone(phone: string): string {
  const digits = onlyDigits(phone);
  if (!isValidPhoneBR(digits)) throw new ApiError('validation', 'Informe um celular válido com DDD.');
  return digits;
}

// ---------------------------------------------------------------- auth

export interface SignUpInput {
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  code: string;
}

function requestSmsCode(phone: string) {
  const digits = normalizePhone(phone);
  const { code, expiresInSec, resendInSec } = smsGateway.send(digits);
  // Em produção o código só iria por SMS. Aqui devolvemos para a demo.
  return { expiresInSec, resendInSec, debugCode: code, isRegistered: Boolean(findUserByPhone(digits)) };
}

function signUp(input: SignUpInput): User {
  const phone = normalizePhone(input.phone);
  const name = validateName(input.name);
  if (!name.ok) throw new ApiError('validation', name.error!);
  const age = validateAge(input.age);
  if (!age.ok) throw new ApiError('validation', age.error!);
  if (input.gender !== 'male' && input.gender !== 'female') {
    throw new ApiError('validation', 'Selecione seu gênero.');
  }

  smsGateway.verify(phone, input.code);

  const existing = findUserByPhone(phone);
  if (existing) {
    // Telefone já cadastrado: o SMS comprova a posse, então apenas entra.
    return existing;
  }

  const user: User = {
    id: createId('user'),
    name: input.name.trim(),
    age: input.age,
    gender: input.gender,
    phone,
    phoneVerified: true,
    photos: [],
    createdAt: nowIso(),
  };
  db.setState((s) => ({ ...s, users: { ...s.users, [user.id]: user } }));
  return user;
}

function signIn(phoneInput: string, code: string): User {
  const phone = normalizePhone(phoneInput);
  const user = findUserByPhone(phone);
  if (!user) throw new ApiError('not_found', 'Não encontramos uma conta com esse telefone.');
  smsGateway.verify(phone, code);
  return user;
}

// ---------------------------------------------------------------- perfil

function updatePhotos(actorId: string, photos: string[]): User {
  const user = requireUser(actorId);
  const clean = photos.filter((p) => typeof p === 'string' && p.length > 0);
  if (clean.length > MAX_PHOTOS) throw new ApiError('validation', `Envie no máximo ${MAX_PHOTOS} fotos.`);
  if (new Set(clean).size !== clean.length) throw new ApiError('validation', 'Há fotos repetidas.');
  const updated: User = { ...user, photos: clean };
  db.setState((s) => ({ ...s, users: { ...s.users, [user.id]: updated } }));
  return updated;
}

function updateProfile(actorId: string, patch: { bio?: string }): User {
  const user = requireUser(actorId);
  const bio = patch.bio?.trim().slice(0, 200);
  const updated: User = { ...user, bio: bio || undefined };
  db.setState((s) => ({ ...s, users: { ...s.users, [user.id]: updated } }));
  return updated;
}

// ---------------------------------------------------------------- encontros

export interface CreateEventInput {
  restaurantId: string;
  startsAt: string;
  slots: number;
  note?: string;
}

function createEvent(actorId: string, input: CreateEventInput): DateEvent {
  const user = requireUser(actorId);
  assertCanPerform(user, 'create_event');

  if (!getState().restaurants[input.restaurantId]) {
    throw new ApiError('validation', 'Escolha um restaurante da lista.');
  }
  const start = validateEventStart(new Date(input.startsAt));
  if (!start.ok) throw new ApiError('validation', start.error!);
  const slots = validateSlots(input.slots);
  if (!slots.ok) throw new ApiError('validation', slots.error!);
  const note = input.note?.trim();
  if (note && note.length > MAX_NOTE_LENGTH) {
    throw new ApiError('validation', `A observação pode ter até ${MAX_NOTE_LENGTH} caracteres.`);
  }

  const event: DateEvent = {
    id: createId('evt'),
    hostId: user.id,
    restaurantId: input.restaurantId,
    startsAt: new Date(input.startsAt).toISOString(),
    slots: input.slots,
    note: note || undefined,
    status: 'active',
    createdAt: nowIso(),
  };
  db.setState((s) => ({ ...s, events: { ...s.events, [event.id]: event } }));
  serverBus.emit({ type: 'event.created', event });
  return event;
}

// ---------------------------------------------------------------- interesse

function sendInterest(actorId: string, input: { eventId: string; photoUri: string }): InterestRequest {
  const user = requireUser(actorId);
  assertCanPerform(user, 'send_interest');
  const event = requireEvent(input.eventId);
  const state = getState();

  if (event.hostId === user.id) throw new ApiError('forbidden', 'Você é o anfitrião deste encontro.');
  if (event.status !== 'active' || hasStarted(event)) {
    throw new ApiError('conflict', 'Este encontro não está mais disponível.');
  }
  if (!user.photos.includes(input.photoUri)) {
    throw new ApiError('validation', 'Escolha uma das suas fotos de perfil.');
  }
  const duplicate = Object.values(state.requests).some(
    (r) => r.eventId === event.id && r.requesterId === user.id,
  );
  if (duplicate) throw new ApiError('conflict', 'Você já demonstrou interesse neste encontro.');
  if (slotsLeft(event, Object.values(state.requests)) === 0) {
    throw new ApiError('conflict', 'As vagas deste encontro já foram preenchidas.');
  }

  const request: InterestRequest = {
    id: createId('req'),
    eventId: event.id,
    hostId: event.hostId,
    requesterId: user.id,
    photoUri: input.photoUri,
    status: 'pending',
    createdAt: nowIso(),
  };
  db.setState((s) => ({ ...s, requests: { ...s.requests, [request.id]: request } }));
  serverBus.emit({ type: 'request.created', request });
  return request;
}

function respondToRequest(
  actorId: string,
  input: { requestId: string; accept: boolean },
): { request: InterestRequest; chat?: Chat } {
  const user = requireUser(actorId);
  const state = getState();
  const request = state.requests[input.requestId];
  if (!request) throw new ApiError('not_found', 'Solicitação não encontrada.');
  if (request.hostId !== user.id) throw new ApiError('forbidden', 'Apenas o anfitrião pode responder.');
  if (request.status !== 'pending') throw new ApiError('conflict', 'Esta solicitação já foi respondida.');
  const event = requireEvent(request.eventId);

  if (input.accept && slotsLeft(event, Object.values(state.requests)) === 0) {
    throw new ApiError('conflict', 'Todas as vagas deste encontro já foram preenchidas.');
  }

  const respondedAt = nowIso();
  const updated: InterestRequest = {
    ...request,
    status: input.accept ? 'accepted' : 'declined',
    respondedAt,
  };

  let chat: Chat | undefined;
  let systemMessage: Message | undefined;
  if (input.accept) {
    // Aceitar libera o chat imediatamente.
    const restaurant = state.restaurants[event.restaurantId];
    chat = {
      id: createId('chat'),
      eventId: event.id,
      requestId: request.id,
      hostId: request.hostId,
      guestId: request.requesterId,
      createdAt: respondedAt,
      lastReadAt: { [user.id]: respondedAt },
    };
    systemMessage = {
      id: createId('msg'),
      chatId: chat.id,
      senderId: null,
      kind: 'system',
      text: `Chat liberado! Encontro no ${restaurant?.name ?? 'restaurante'} · ${formatEventDateTime(event.startsAt)}.`,
      createdAt: respondedAt,
    };
  }

  db.setState((s) => ({
    ...s,
    requests: { ...s.requests, [updated.id]: updated },
    ...(chat && systemMessage
      ? {
          chats: { ...s.chats, [chat.id]: chat },
          messages: { ...s.messages, [chat.id]: [systemMessage] },
        }
      : {}),
  }));
  serverBus.emit({ type: 'request.responded', request: updated, chatId: chat?.id });
  return { request: updated, chat };
}

// ---------------------------------------------------------------- chat

function requireChatParticipant(user: User, chatId: string): Chat {
  const chat = getState().chats[chatId];
  if (!chat) throw new ApiError('not_found', 'Conversa não encontrada.');
  if (chat.hostId !== user.id && chat.guestId !== user.id) {
    throw new ApiError('forbidden', 'Você não participa desta conversa.');
  }
  return chat;
}

function sendMessage(actorId: string, input: { chatId: string; text: string }): Message {
  const user = requireUser(actorId);
  assertCanPerform(user, 'chat');
  const chat = requireChatParticipant(user, input.chatId);
  const text = input.text.trim();
  if (!text) throw new ApiError('validation', 'Digite uma mensagem.');
  if (text.length > MAX_MESSAGE_LENGTH) throw new ApiError('validation', 'Mensagem muito longa.');

  const message: Message = {
    id: createId('msg'),
    chatId: chat.id,
    senderId: user.id,
    kind: 'text',
    text,
    createdAt: nowIso(),
  };
  db.setState((s) => ({
    ...s,
    messages: { ...s.messages, [chat.id]: [...(s.messages[chat.id] ?? []), message] },
    chats: {
      ...s.chats,
      [chat.id]: { ...chat, lastReadAt: { ...chat.lastReadAt, [user.id]: message.createdAt } },
    },
  }));
  serverBus.emit({ type: 'message.sent', message, chat });
  return message;
}

function markChatRead(actorId: string, chatId: string): void {
  const user = requireUser(actorId);
  const chat = requireChatParticipant(user, chatId);
  const messages = getState().messages[chatId] ?? [];
  const last = messages[messages.length - 1];
  if (!last || (chat.lastReadAt[user.id] ?? '') >= last.createdAt) return;
  db.setState((s) => ({
    ...s,
    chats: { ...s.chats, [chatId]: { ...chat, lastReadAt: { ...chat.lastReadAt, [user.id]: last.createdAt } } },
  }));
}

// ---------------------------------------------------------------- presença

/**
 * Registra se a outra pessoa compareceu. Anfitrião avalia convidadas aceitas;
 * convidada aceita avalia o anfitrião. Sem punição no MVP: apenas registro.
 */
function recordAttendance(
  actorId: string,
  input: { eventId: string; subjectId: string; status: AttendanceStatus },
  options: { allowBeforeStart?: boolean } = {},
): AttendanceRecord {
  const user = requireUser(actorId);
  const event = requireEvent(input.eventId);
  const state = getState();

  if (!options.allowBeforeStart && !hasStarted(event)) {
    throw new ApiError('conflict', 'A presença pode ser registrada após o horário do encontro.');
  }
  const acceptedGuests = Object.values(state.requests)
    .filter((r) => r.eventId === event.id && r.status === 'accepted')
    .map((r) => r.requesterId);

  const hostReportingGuest = user.id === event.hostId && acceptedGuests.includes(input.subjectId);
  const guestReportingHost = acceptedGuests.includes(user.id) && input.subjectId === event.hostId;
  if (!hostReportingGuest && !guestReportingHost) {
    throw new ApiError('forbidden', 'Você só pode registrar presença de quem estava confirmado no encontro.');
  }

  const key = `${event.id}:${user.id}:${input.subjectId}`;
  const existing = state.attendance[key];
  const now = nowIso();
  const record: AttendanceRecord = {
    id: key,
    eventId: event.id,
    reporterId: user.id,
    subjectId: input.subjectId,
    status: input.status,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  db.setState((s) => ({ ...s, attendance: { ...s.attendance, [key]: record } }));
  return record;
}

export const mockServer = {
  requestSmsCode,
  signUp,
  signIn,
  updatePhotos,
  updateProfile,
  createEvent,
  sendInterest,
  respondToRequest,
  sendMessage,
  markChatRead,
  recordAttendance,
};
