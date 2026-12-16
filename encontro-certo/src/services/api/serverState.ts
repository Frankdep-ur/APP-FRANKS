import { db, type DbState } from '@/services/mock-server/db';
import { useStoreState } from '@/store/createStore';

export type ServerState = DbState;

/**
 * Acesso de leitura aos dados vindos do "servidor". No mock é o próprio banco
 * em memória; com API real, este hook passa a ler de um cache (ex.: React
 * Query) sem que as telas precisem mudar.
 */
export function useServerState(): ServerState {
  return useStoreState(db);
}

export function getServerState(): ServerState {
  return db.getState();
}
