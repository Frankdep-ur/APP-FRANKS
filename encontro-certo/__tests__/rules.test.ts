import { describe, expect, it } from '@jest/globals';

import {
  MIN_PHOTOS,
  genderAllowedFor,
  getMissingRequirements,
  slotsLeft,
  validateEventStart,
} from '@/domain/rules';
import type { DateEvent, InterestRequest, User } from '@/domain/types';

const baseUser: User = {
  id: 'u1',
  name: 'Teste',
  age: 30,
  gender: 'male',
  phone: '11987654321',
  phoneVerified: true,
  photos: ['a', 'b', 'c'],
  createdAt: new Date().toISOString(),
};

describe('requisitos para ações bloqueadas', () => {
  it('visitante precisa de conta, telefone e fotos', () => {
    expect(getMissingRequirements(null)).toEqual(['account', 'phone', 'photos']);
  });

  it('exige telefone verificado', () => {
    expect(getMissingRequirements({ ...baseUser, phoneVerified: false })).toEqual(['phone']);
  });

  it(`exige no mínimo ${MIN_PHOTOS} fotos`, () => {
    expect(getMissingRequirements({ ...baseUser, photos: ['a', 'b'] })).toEqual(['photos']);
    expect(getMissingRequirements({ ...baseUser, photos: [] })).toEqual(['photos']);
  });

  it('libera com telefone verificado e 3 fotos', () => {
    expect(getMissingRequirements(baseUser)).toEqual([]);
  });

  it('criar encontro é ação do homem; interesse é ação da mulher; chat é de ambos', () => {
    expect(genderAllowedFor('create_event', 'male')).toBe(true);
    expect(genderAllowedFor('create_event', 'female')).toBe(false);
    expect(genderAllowedFor('send_interest', 'female')).toBe(true);
    expect(genderAllowedFor('send_interest', 'male')).toBe(false);
    expect(genderAllowedFor('chat', 'male')).toBe(true);
    expect(genderAllowedFor('chat', 'female')).toBe(true);
  });
});

describe('vagas e horários', () => {
  const event: DateEvent = {
    id: 'e1',
    hostId: 'u1',
    restaurantId: 'r1',
    startsAt: new Date(Date.now() + 86_400_000).toISOString(),
    slots: 2,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  const req = (status: InterestRequest['status']): InterestRequest => ({
    id: Math.random().toString(),
    eventId: 'e1',
    hostId: 'u1',
    requesterId: 'x',
    photoUri: 'p',
    status,
    createdAt: new Date().toISOString(),
  });

  it('só solicitações aceitas ocupam vagas', () => {
    expect(slotsLeft(event, [req('pending'), req('declined')])).toBe(2);
    expect(slotsLeft(event, [req('accepted'), req('pending')])).toBe(1);
    expect(slotsLeft(event, [req('accepted'), req('accepted'), req('accepted')])).toBe(0);
  });

  it('não permite encontro no passado ou muito em cima da hora', () => {
    const now = new Date('2026-12-15T18:00:00');
    expect(validateEventStart(new Date('2026-12-15T17:00:00'), now).ok).toBe(false);
    expect(validateEventStart(new Date('2026-12-15T18:10:00'), now).ok).toBe(false);
    expect(validateEventStart(new Date('2026-12-15T20:00:00'), now).ok).toBe(true);
    expect(validateEventStart(new Date('2027-02-01T20:00:00'), now).ok).toBe(false);
  });
});
