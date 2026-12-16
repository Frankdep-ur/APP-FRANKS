/**
 * Configurações do app. No MVP tudo roda contra o backend mock local
 * (src/services/mock-server). Para plugar uma API real, troque a
 * implementação em src/services/api mantendo as mesmas assinaturas.
 */

/** Cidade do lançamento piloto: os restaurantes e encontros do app são daqui. */
export const PILOT_CITY = 'São José do Rio Preto';

export const config = {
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
