import { isRemoteBackend } from '@/config';
import { clearPersisted, persistStore } from '@/store/persist';
import {
  SESSION_STORAGE_KEY,
  SESSION_STORAGE_VERSION,
  initialSessionState,
  sessionActions,
  sessionStore,
  type SessionState,
} from '@/store/session';

import { startRemoteSync } from './api/remote';
import {
  DB_STORAGE_KEY,
  DB_STORAGE_VERSION,
  createEmptyState,
  createSeedState,
  db,
  refreshStaleSeed,
} from './mock-server/db';
import { simulator } from './mock-server/simulator';

let bootPromise: Promise<void> | null = null;

const mergeSession = (saved: SessionState, current: SessionState): SessionState => ({
  ...current,
  ...saved,
  demo: { ...current.demo, ...saved.demo },
});

/** Carrega a sessão e os dados e liga a sincronização (ou o simulador). Idempotente. */
export function bootstrapApp(): Promise<void> {
  if (!bootPromise) bootPromise = isRemoteBackend ? bootRemote() : bootLocal();
  return bootPromise;
}

/** Piloto conectado: os dados vêm do servidor; no aparelho fica só a sessão. */
async function bootRemote(): Promise<void> {
  await persistStore(sessionStore, { key: SESSION_STORAGE_KEY, version: SESSION_STORAGE_VERSION, merge: mergeSession });
  // Dados da versão "tudo no aparelho" não valem mais aqui.
  await clearPersisted([DB_STORAGE_KEY]).catch(() => undefined);
  const { currentUserId, authToken } = sessionStore.getState();
  if (currentUserId && !authToken) sessionActions.setCurrentUser(null);

  db.setState(createEmptyState());
  // Se o token não vale mais, o servidor responde 401 e a camada remota volta a visitante.
  await startRemoteSync();
}

/** Modo local: banco no aparelho, perfis fictícios e simulador. */
async function bootLocal(): Promise<void> {
  await Promise.all([
    persistStore(db, { key: DB_STORAGE_KEY, version: DB_STORAGE_VERSION }),
    persistStore(sessionStore, { key: SESSION_STORAGE_KEY, version: SESSION_STORAGE_VERSION, merge: mergeSession }),
  ]);

  db.setState((s) => refreshStaleSeed(s));

  // Sessão apontando para um usuário que não existe mais (ex.: dados limpos).
  const { currentUserId } = sessionStore.getState();
  if (currentUserId && !db.getState().users[currentUserId]) sessionActions.setCurrentUser(null);

  simulator.start(() => sessionStore.getState().demo.simulateOtherUsers);
}

/** Volta tudo ao estado inicial de demonstração (só no modo local). */
export async function resetDemoData(): Promise<void> {
  if (isRemoteBackend) return;
  simulator.cancelPending();
  await clearPersisted([DB_STORAGE_KEY]);
  db.setState(createSeedState());
  sessionStore.setState({ ...initialSessionState, welcomeSeen: true });
}
