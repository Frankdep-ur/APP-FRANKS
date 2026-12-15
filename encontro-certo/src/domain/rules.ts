import type {
  DateEvent,
  Gender,
  GatedAction,
  InterestRequest,
  Requirement,
  User,
} from './types';

/**
 * Regras de negócio puras. São usadas tanto pela UI (para bloquear/explicar)
 * quanto pelo backend mock (para validar de verdade), evitando divergência.
 */

export const MIN_PHOTOS = 3;
export const MAX_PHOTOS = 5;
export const MIN_AGE = 18;
export const MIN_EVENT_SLOTS = 1;
export const MAX_EVENT_SLOTS = 5;
/** Antecedência mínima para publicar um encontro. */
export const MIN_EVENT_LEAD_MINUTES = 30;
/** Quantos dias à frente o encontro pode ser marcado. */
export const MAX_EVENT_DAYS_AHEAD = 14;
export const MAX_NOTE_LENGTH = 140;
export const MAX_MESSAGE_LENGTH = 1000;

export const GATED_ACTION_LABEL: Record<GatedAction, string> = {
  create_event: 'criar encontros',
  send_interest: 'confirmar interesse',
  chat: 'acessar o chat',
};

/** Gênero que pode executar cada ação (quando aplicável). */
export const ACTION_GENDER: Partial<Record<GatedAction, Gender>> = {
  create_event: 'male',
  send_interest: 'female',
};

/**
 * Lista o que falta para o usuário poder criar encontros, confirmar interesse
 * ou conversar. Ordem = ordem em que o usuário deve resolver.
 */
export function getMissingRequirements(user: User | null | undefined): Requirement[] {
  if (!user) return ['account', 'phone', 'photos'];
  const missing: Requirement[] = [];
  if (!user.phoneVerified) missing.push('phone');
  if (user.photos.length < MIN_PHOTOS) missing.push('photos');
  return missing;
}

export function meetsRequirements(user: User | null | undefined): user is User {
  return getMissingRequirements(user).length === 0;
}

export function photosStillNeeded(user: User | null | undefined): number {
  return Math.max(0, MIN_PHOTOS - (user?.photos.length ?? 0));
}

export function genderAllowedFor(action: GatedAction, gender: Gender | undefined): boolean {
  const required = ACTION_GENDER[action];
  return !required || required === gender;
}

export function countAccepted(eventId: string, requests: Iterable<InterestRequest>): number {
  let total = 0;
  for (const r of requests) if (r.eventId === eventId && r.status === 'accepted') total += 1;
  return total;
}

export function slotsLeft(event: DateEvent, requests: Iterable<InterestRequest>): number {
  return Math.max(0, event.slots - countAccepted(event.id, requests));
}

export function hasStarted(event: DateEvent, now: Date = new Date()): boolean {
  return new Date(event.startsAt).getTime() <= now.getTime();
}

export function isUpcoming(event: DateEvent, now: Date = new Date()): boolean {
  return event.status === 'active' && !hasStarted(event, now);
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export function validateEventStart(startsAt: Date, now: Date = new Date()): ValidationResult {
  if (Number.isNaN(startsAt.getTime())) return { ok: false, error: 'Escolha data e horário.' };
  const minStart = now.getTime() + MIN_EVENT_LEAD_MINUTES * 60_000;
  if (startsAt.getTime() < minStart) {
    return {
      ok: false,
      error: `O encontro precisa começar pelo menos ${MIN_EVENT_LEAD_MINUTES} minutos a partir de agora.`,
    };
  }
  const maxStart = now.getTime() + MAX_EVENT_DAYS_AHEAD * 24 * 60 * 60_000;
  if (startsAt.getTime() > maxStart) {
    return { ok: false, error: `Marque encontros com até ${MAX_EVENT_DAYS_AHEAD} dias de antecedência.` };
  }
  return { ok: true };
}

export function validateSlots(slots: number): ValidationResult {
  if (!Number.isInteger(slots) || slots < MIN_EVENT_SLOTS || slots > MAX_EVENT_SLOTS) {
    return { ok: false, error: `As vagas devem ficar entre ${MIN_EVENT_SLOTS} e ${MAX_EVENT_SLOTS}.` };
  }
  return { ok: true };
}

export function validateName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (trimmed.length < 2) return { ok: false, error: 'Informe seu nome.' };
  if (trimmed.length > 40) return { ok: false, error: 'Use no máximo 40 caracteres.' };
  return { ok: true };
}

export function validateAge(age: number): ValidationResult {
  if (!Number.isInteger(age)) return { ok: false, error: 'Informe sua idade.' };
  if (age < MIN_AGE) return { ok: false, error: `É preciso ter ${MIN_AGE} anos ou mais.` };
  if (age > 99) return { ok: false, error: 'Idade inválida.' };
  return { ok: true };
}
