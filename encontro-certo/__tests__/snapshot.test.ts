import { beforeEach, describe, expect, it } from '@jest/globals';

import type { Gender, User } from '@/domain/types';
import { createEmptyState, db } from '@/services/mock-server/db';
import { runRpc } from '@/services/mock-server/rpc';
import { eventAudience, HIDDEN_ID, snapshotFor } from '@/services/mock-server/snapshot';
import { smsGateway } from '@/services/mock-server/smsGateway';
import { MOCK_RESTAURANTS } from '@/mocks/restaurants';

let phoneSeq = 0;

/** Cadastra pelo mesmo caminho que o servidor usa (runRpc). */
function register(name: string, gender: Gender): User {
  phoneSeq += 1;
  const phone = `1799${String(phoneSeq).padStart(7, '0')}`;
  const { debugCode } = runRpc('requestSmsCode', null, { phone });
  const user = runRpc('signUp', null, { name, age: 30, gender, phone, code: debugCode! });
  const photos = [0, 1, 2].map((i) => `/uploads/${user.id}-foto${i}.jpg`);
  return runRpc('updatePhotos', user.id, { photos });
}

function inTwoDays(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  d.setHours(20, 0, 0, 0);
  return d.toISOString();
}

/** Cenário: Bruno cria um encontro; Ana manda interesse e é aceita; Carla manda e fica pendente. */
function scenario() {
  const bruno = register('Bruno', 'male');
  const ana = register('Ana', 'female');
  const carla = register('Carla', 'female');
  const dani = register('Dani', 'female');
  const event = runRpc('createEvent', bruno.id, {
    restaurantId: MOCK_RESTAURANTS[0].id,
    startsAt: inTwoDays(),
    slots: 2,
  });
  const anaRequest = runRpc('sendInterest', ana.id, { eventId: event.id, photoUri: ana.photos[0] });
  const carlaRequest = runRpc('sendInterest', carla.id, { eventId: event.id, photoUri: carla.photos[1] });
  const { chat } = runRpc('respondToRequest', bruno.id, { requestId: anaRequest.id, accept: true });
  runRpc('sendMessage', ana.id, { chatId: chat!.id, text: 'Oi, Bruno!' });
  return { bruno, ana, carla, dani, event, anaRequest, carlaRequest, chat: chat! };
}

beforeEach(() => {
  db.setState(createEmptyState());
  smsGateway._reset();
});

describe('banco do piloto conectado', () => {
  it('começa só com os restaurantes, sem perfis fictícios', () => {
    const state = db.getState();
    expect(Object.keys(state.users)).toHaveLength(0);
    expect(Object.keys(state.events)).toHaveLength(0);
    expect(Object.keys(state.restaurants)).toHaveLength(MOCK_RESTAURANTS.length);
  });
});

describe('o que cada pessoa vê (snapshotFor)', () => {
  it('visitante vê encontros e anfitriões, sem telefone, conversas nem quem pediu', () => {
    const { bruno, ana, carla, event } = scenario();
    const view = snapshotFor(db.getState(), null);

    expect(view.events[event.id]).toBeDefined();
    expect(view.users[bruno.id]?.phone).toBe('');
    expect(view.users[ana.id]).toBeUndefined();
    expect(view.users[carla.id]).toBeUndefined();
    expect(Object.keys(view.chats)).toHaveLength(0);
    expect(Object.keys(view.messages)).toHaveLength(0);

    // Só a aceita aparece, anônima, para contar as vagas.
    const requests = Object.values(view.requests);
    expect(requests).toHaveLength(1);
    expect(requests[0].status).toBe('accepted');
    expect(requests[0].requesterId).toBe(HIDDEN_ID);
    expect(requests[0].photoUri).toBe('');
  });

  it('anfitrião vê todas as solicitações do encontro e o perfil de quem pediu', () => {
    const { bruno, ana, carla, chat } = scenario();
    const view = snapshotFor(db.getState(), bruno.id);

    expect(Object.values(view.requests).map((r) => r.requesterId).sort()).toEqual([ana.id, carla.id].sort());
    expect(view.users[ana.id]?.photos).toHaveLength(3);
    expect(view.users[ana.id]?.phone).toBe('');
    expect(view.users[bruno.id]?.phone).not.toBe('');
    expect(view.messages[chat.id]?.map((m) => m.text)).toContain('Oi, Bruno!');
  });

  it('quem pediu vê só a própria solicitação, não a de outra pessoa', () => {
    const { ana, carla, carlaRequest, chat } = scenario();
    const anaView = snapshotFor(db.getState(), ana.id);
    expect(anaView.chats[chat.id]).toBeDefined();
    expect(anaView.users[carla.id]).toBeUndefined();
    expect(anaView.requests[carlaRequest.id]).toBeUndefined();

    const carlaView = snapshotFor(db.getState(), carla.id);
    expect(carlaView.requests[carlaRequest.id]?.status).toBe('pending');
    expect(Object.keys(carlaView.chats)).toHaveLength(0);
    expect(carlaView.users[ana.id]).toBeUndefined();
  });

  it('outra pessoa logada vê o feed com as vagas certas, mas nada privado', () => {
    const { dani, event } = scenario();
    const view = snapshotFor(db.getState(), dani.id);
    expect(view.users[dani.id]?.phone).not.toBe('');
    expect(view.events[event.id]).toBeDefined();
    expect(Object.values(view.requests).filter((r) => r.eventId === event.id && r.status === 'accepted')).toHaveLength(1);
    expect(Object.keys(view.chats)).toHaveLength(0);
  });
});

describe('avisos (eventAudience)', () => {
  it('cada aviso vai só para quem precisa', () => {
    const { bruno, ana, anaRequest, chat, event } = scenario();
    expect(eventAudience({ type: 'request.created', request: anaRequest })).toEqual([bruno.id]);
    expect(eventAudience({ type: 'request.responded', request: anaRequest, chatId: chat.id })).toEqual([ana.id]);
    expect(eventAudience({ type: 'event.created', event })).toEqual([]);
    const message = db.getState().messages[chat.id].at(-1)!;
    expect(eventAudience({ type: 'message.sent', message, chat })).toEqual([bruno.id, ana.id]);
  });
});
