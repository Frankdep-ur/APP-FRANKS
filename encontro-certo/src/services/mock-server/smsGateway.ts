import { config } from '@/config';
import { ApiError } from '@/services/errors';

/**
 * Gateway de SMS simulado. Em produção, substituir por um provedor real
 * (ex.: Twilio Verify, Firebase Phone Auth, Zenvia) chamado pelo backend.
 * O código NUNCA deve voltar para o app em produção — aqui ele volta só para
 * a ferramenta de demonstração exibir na tela.
 */

interface PendingCode {
  code: string;
  expiresAt: number;
  sentAt: number;
  attempts: number;
}

const MAX_ATTEMPTS = 5;
const pending = new Map<string, PendingCode>();

function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export const smsGateway = {
  send(phone: string, now = Date.now()): { code: string; expiresInSec: number; resendInSec: number } {
    const existing = pending.get(phone);
    const resendMs = config.smsResendSeconds * 1000;
    if (existing && now - existing.sentAt < resendMs) {
      const wait = Math.ceil((resendMs - (now - existing.sentAt)) / 1000);
      throw new ApiError('rate_limited', `Aguarde ${wait}s para reenviar o código.`);
    }
    const code = generateCode();
    pending.set(phone, {
      code,
      sentAt: now,
      expiresAt: now + config.smsCodeTtlSeconds * 1000,
      attempts: 0,
    });
    return { code, expiresInSec: config.smsCodeTtlSeconds, resendInSec: config.smsResendSeconds };
  },

  verify(phone: string, code: string, now = Date.now()): void {
    const entry = pending.get(phone);
    if (!entry) throw new ApiError('code_expired', 'Solicite um novo código.');
    if (now > entry.expiresAt) {
      pending.delete(phone);
      throw new ApiError('code_expired', 'O código expirou. Solicite um novo.');
    }
    if (entry.attempts >= MAX_ATTEMPTS) {
      pending.delete(phone);
      throw new ApiError('rate_limited', 'Muitas tentativas. Solicite um novo código.');
    }
    if (entry.code !== code.trim()) {
      entry.attempts += 1;
      throw new ApiError('invalid_code', 'Código incorreto. Confira o SMS e tente de novo.');
    }
    pending.delete(phone);
  },

  /** Apenas para testes. */
  _reset() {
    pending.clear();
  },
};
