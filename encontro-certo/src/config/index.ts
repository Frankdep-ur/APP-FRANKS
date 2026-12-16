/**
 * Configurações do app.
 *
 * O app tem dois modos de backend:
 * - `local` (padrão em desenvolvimento e nos testes): o backend roda dentro do
 *   próprio aparelho (src/services/mock-server), com perfis fictícios;
 * - `remote` (piloto conectado, usado na versão publicada): o app conversa com o
 *   servidor em server/index.ts, e todo mundo vê os mesmos perfis, encontros e
 *   conversas. Ligado com `EXPO_PUBLIC_BACKEND=remote` na hora do build.
 * As telas não mudam: só a camada de src/services/api sabe a diferença.
 */

/** Cidade do lançamento piloto: os restaurantes e encontros do app são daqui. */
export const PILOT_CITY = 'São José do Rio Preto';

export const config = {
  /** `remote` = piloto conectado ao servidor; `local` = tudo no aparelho. */
  backend: (process.env.EXPO_PUBLIC_BACKEND === 'remote' ? 'remote' : 'local') as 'remote' | 'local',
  /**
   * Endereço do servidor. Vazio = o mesmo site que serve o app (versão web).
   * No app nativo (Expo Go) em modo remoto, defina EXPO_PUBLIC_API_URL.
   */
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, ''),
  /** Latência simulada de rede (ms) nas chamadas ao backend mock. */
  mockLatencyMs: 350,
  /**
   * Mostra ferramentas de demonstração (código SMS na tela, fotos de exemplo,
   * simulação de outros usuários, reset de dados). Desligar em produção.
   */
  demoTools: true,
  /** Tempo de espera para reenviar SMS (s). */
  smsResendSeconds: 30,
  /** Validade do código SMS (s). */
  smsCodeTtlSeconds: 300,
} as const;

/** Piloto conectado: os dados vêm do servidor compartilhado. */
export const isRemoteBackend = config.backend === 'remote';
