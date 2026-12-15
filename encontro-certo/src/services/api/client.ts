import { config } from '@/config';
import { ApiError } from '@/services/errors';
import { sessionStore } from '@/store/session';

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Simula uma chamada de rede ao backend mock. Ao trocar por uma API real,
 * este é o ponto onde entraria o fetch/axios com o token de sessão.
 */
export async function request<T>(handler: () => T, latencyMs: number = config.mockLatencyMs): Promise<T> {
  await delay(latencyMs);
  return handler();
}

/** ID do usuário autenticado (equivalente ao token). */
export function authenticatedUserId(): string {
  const id = sessionStore.getState().currentUserId;
  if (!id) throw new ApiError('unauthenticated', 'Faça login para continuar.');
  return id;
}
