import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { Gender, User } from '@/domain/types';
import { ApiError } from '@/services/errors';
import { createSeedState, db } from '@/services/mock-server/db';
import { mockServer } from '@/services/mock-server/server';
import { simulator } from '@/services/mock-server/simulator';
import { smsGateway } from '@/services/mock-server/smsGateway';

let phoneSeq = 0;

function register(gender: Gender, photoCount = 3): User {
  phoneSeq += 1;
  const phone = `1198${String(phoneSeq).padStart(7, '0')}`;
  const { debugCode } = mockServer.requestSmsCode(phone);
  const user = mockServer.signUp({ name: `Pessoa ${phoneSeq}`, age: 30, gender, phone, code: debugCode });
  if (photoCount === 0) return user;
  const photos = Array.from({ length: photoCount }, (_, i) => `file://${user.id}-${i}.jpg`);
  return mockServer.updatePhotos(user.id, photos);
}

function inTwoDays(hour = 20): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function expectApiError(fn: () => unknown, code: ApiError['code']) {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(code);
    return;
  }
  throw new Error(`esperava ApiError(${code})`);
}

beforeEach(() => {
  db.setState(createSeedState());
  smsGateway._reset();
});

describe('cadastro com SMS', () => {
  it('rejeita código incorreto e aceita o correto', () => {
    const { debugCode } = mockServer.requestSmsCode('(11) 91234-5678');
    expectApiError(
      () => mockServer.signUp({ name: 'Ana', age: 25, gender: 'female', phone: '11912345678', code: '000000' }),
      'invalid_code',
    );
    const user = mockServer.signUp({ name: 'Ana', age: 25, gender: 'female', phone: '11912345678', code: debugCode });
    expect(user.phoneVerified).toBe(true);
    expect(user.photos).toEqual([]);
  });

  it('bloqueia reenvio antes do intervalo mínimo', () => {
    mockServer.requestSmsCode('11912345678');
    expectApiError(() => mockServer.requestSmsCode('11912345678'), 'rate_limited');
  });

  it('não aceita menor de idade', () => {
    const { debugCode } = mockServer.requestSmsCode('11912345670');
    expectApiError(
      () => mockServer.signUp({ name: 'Bia', age: 17, gender: 'female', phone: '11912345670', code: debugCode }),
      'validation',
    );
  });

  it('limita a 5 fotos', () => {
    const user = register('female', 0);
    expectApiError(() => mockServer.updatePhotos(user.id, ['1', '2', '3', '4', '5', '6']), 'validation');
  });
});

describe('criação de encontro', () => {
  it('homem sem 3 fotos é bloqueado', () => {
    const man = register('male', 2);
    expectApiError(
      () => mockServer.createEvent(man.id, { restaurantId: 'rest_salsa_rooftop', startsAt: inTwoDays(), slots: 2 }),
      'requirements_missing',
    );
  });

  it('mulher não cria encontros', () => {
    const woman = register('female');
    expectApiError(
      () => mockServer.createEvent(woman.id, { restaurantId: 'rest_salsa_rooftop', startsAt: inTwoDays(), slots: 2 }),
      'forbidden',
    );
  });

  it('homem completo cria encontro em restaurante da lista', () => {
    const man = register('male');
    expectApiError(
      () => mockServer.createEvent(man.id, { restaurantId: 'inexistente', startsAt: inTwoDays(), slots: 2 }),
      'validation',
    );
    const event = mockServer.createEvent(man.id, { restaurantId: 'rest_salsa_rooftop', startsAt: inTwoDays(), slots: 2 });
    expect(db.getState().events[event.id]).toMatchObject({ hostId: man.id, slots: 2, status: 'active' });
  });
});

describe('interesse, aceite e chat', () => {
  function setup(slots = 1) {
    const man = register('male');
    const event = mockServer.createEvent(man.id, { restaurantId: 'rest_giardino', startsAt: inTwoDays(), slots });
    return { man, event };
  }

  it('mulher sem fotos não confirma interesse', () => {
    const { event } = setup();
    const woman = register('female', 1);
    expectApiError(
      () => mockServer.sendInterest(woman.id, { eventId: event.id, photoUri: woman.photos[0] }),
      'requirements_missing',
    );
  });

  it('a foto enviada precisa ser do cadastro dela e não pode repetir o pedido', () => {
    const { event } = setup();
    const woman = register('female');
    expectApiError(() => mockServer.sendInterest(woman.id, { eventId: event.id, photoUri: 'outra.jpg' }), 'validation');
    mockServer.sendInterest(woman.id, { eventId: event.id, photoUri: woman.photos[1] });
    expectApiError(
      () => mockServer.sendInterest(woman.id, { eventId: event.id, photoUri: woman.photos[0] }),
      'conflict',
    );
  });

  it('ao aceitar, o chat é liberado na hora e só os dois conversam', () => {
    const { man, event } = setup();
    const woman = register('female');
    const intruder = register('female');
    const request = mockServer.sendInterest(woman.id, { eventId: event.id, photoUri: woman.photos[2] });

    expectApiError(() => mockServer.respondToRequest(woman.id, { requestId: request.id, accept: true }), 'forbidden');

    const { chat, request: accepted } = mockServer.respondToRequest(man.id, { requestId: request.id, accept: true });
    expect(accepted.status).toBe('accepted');
    expect(chat).toBeDefined();
    expect(db.getState().messages[chat!.id][0].kind).toBe('system');

    mockServer.sendMessage(woman.id, { chatId: chat!.id, text: 'Oi!' });
    mockServer.sendMessage(man.id, { chatId: chat!.id, text: 'Olá!' });
    expect(db.getState().messages[chat!.id]).toHaveLength(3);
    expectApiError(() => mockServer.sendMessage(intruder.id, { chatId: chat!.id, text: 'eu' }), 'forbidden');
  });

  it('respeita as vagas: encontro lotado não aceita mais ninguém', () => {
    const { man, event } = setup(1);
    const a = register('female');
    const b = register('female');
    const reqA = mockServer.sendInterest(a.id, { eventId: event.id, photoUri: a.photos[0] });
    const reqB = mockServer.sendInterest(b.id, { eventId: event.id, photoUri: b.photos[0] });
    mockServer.respondToRequest(man.id, { requestId: reqA.id, accept: true });
    expectApiError(() => mockServer.respondToRequest(man.id, { requestId: reqB.id, accept: true }), 'conflict');
    const late = register('female');
    expectApiError(() => mockServer.sendInterest(late.id, { eventId: event.id, photoUri: late.photos[0] }), 'conflict');
    // Recusar continua possível.
    expect(mockServer.respondToRequest(man.id, { requestId: reqB.id, accept: false }).request.status).toBe('declined');
  });
});

describe('tolerância de presença (no-show)', () => {
  it('registra internamente, sem punição, apenas entre anfitrião e convidada aceita', () => {
    const man = register('male');
    const woman = register('female');
    const stranger = register('female');
    const event = mockServer.createEvent(man.id, { restaurantId: 'rest_cabana_argentina', startsAt: inTwoDays(), slots: 2 });
    const req = mockServer.sendInterest(woman.id, { eventId: event.id, photoUri: woman.photos[0] });
    mockServer.respondToRequest(man.id, { requestId: req.id, accept: true });

    // Antes do horário não é permitido (a não ser no modo demonstração).
    expectApiError(
      () => mockServer.recordAttendance(man.id, { eventId: event.id, subjectId: woman.id, status: 'no_show' }),
      'conflict',
    );

    const record = mockServer.recordAttendance(
      man.id,
      { eventId: event.id, subjectId: woman.id, status: 'no_show' },
      { allowBeforeStart: true },
    );
    expect(record.status).toBe('no_show');
    expect(Object.values(db.getState().attendance)).toHaveLength(1);

    expectApiError(
      () =>
        mockServer.recordAttendance(
          stranger.id,
          { eventId: event.id, subjectId: man.id, status: 'no_show' },
          { allowBeforeStart: true },
        ),
      'forbidden',
    );

    // Nenhuma consequência: ela continua podendo confirmar interesse em outros encontros.
    const other = mockServer.createEvent(man.id, { restaurantId: 'rest_giardino', startsAt: inTwoDays(21), slots: 1 });
    expect(mockServer.sendInterest(woman.id, { eventId: other.id, photoUri: woman.photos[0] }).status).toBe('pending');
    expect(db.getState().users[woman.id].phoneVerified).toBe(true);
  });
});

describe('simulador de outros usuários', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    simulator.stop();
    jest.useRealTimers();
  });

  it('anfitrião fictício aceita o interesse e manda a primeira mensagem', () => {
    simulator.start(() => true);
    const woman = register('female');
    const request = mockServer.sendInterest(woman.id, { eventId: 'evt_seed_2', photoUri: woman.photos[0] });

    jest.advanceTimersByTime(20_000);

    const state = db.getState();
    expect(state.requests[request.id].status).toBe('accepted');
    const chat = Object.values(state.chats).find((c) => c.requestId === request.id);
    expect(chat).toBeDefined();
    const texts = state.messages[chat!.id].filter((m) => m.kind === 'text');
    expect(texts.length).toBeGreaterThanOrEqual(1);
    expect(texts[0].senderId).toBe('user_lucas');
  });

  it('mulheres fictícias demonstram interesse no encontro criado pelo usuário', () => {
    simulator.start(() => true);
    const man = register('male');
    const event = mockServer.createEvent(man.id, { restaurantId: 'rest_salsa_rooftop', startsAt: inTwoDays(), slots: 2 });

    jest.advanceTimersByTime(30_000);

    const incoming = Object.values(db.getState().requests).filter((r) => r.eventId === event.id);
    expect(incoming).toHaveLength(2);
    expect(incoming.every((r) => r.status === 'pending')).toBe(true);
  });

  it('não faz nada quando desligado', () => {
    simulator.start(() => false);
    const woman = register('female');
    const request = mockServer.sendInterest(woman.id, { eventId: 'evt_seed_2', photoUri: woman.photos[0] });
    jest.advanceTimersByTime(20_000);
    expect(db.getState().requests[request.id].status).toBe('pending');
  });
});
