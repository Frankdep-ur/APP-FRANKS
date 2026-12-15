import { clearPersisted, persistStore } from '@/store/persist';
import {
  SESSION_STORAGE_KEY,
  SESSION_STORAGE_VERSION,
  initialSessionState,
  sessionActions,
  sessionStore,
} from '@/store/session';

import { DB_STORAGE_KEY, DB_STORAGE_VERSION, createSeedState, db, refreshStaleSeed } from './mock-server/db';
import { simulator } from './mock-server/simulator';

let bootPromise: Promise<void> | null = null;

/** Carrega dados salvos, atualiza o seed e liga o simulador. Idempotente. */
export function bootstrapApp(): Promise<void> {
  if (!bootPromise) {
    bootPromise = (async () => {
      await Promise.all([
        persistStore(db, { key: DB_STORAGE_KEY, version: DB_STORAGE_VERSION }),
        persistStore(sessionStore, {
          key: SESSION_STORAGE_KEY,
          version: SESSION_STORAGE_VERSION,
          merge: (saved, current) => ({ ...current, ...saved, demo: { ...current.demo, ...saved.demo } }),
        }),
      ]);

      db.setState((s) => refreshStaleSeed(s));

      // Sessão apontando para um usuário que não existe mais (ex.: dados limpos).
      const { currentUserId } = sessionStore.getState();
      if (currentUserId && !db.getState().users[currentUserId]) sessionActions.setCurrentUser(null);

      simulator.start(() => sessionStore.getState().demo.simulateOtherUsers);
    })();
  }
  return bootPromise;
}

/** Volta tudo ao estado inicial de demonstração (mantém a tela de boas-vindas vista). */
export async function resetDemoData(): Promise<void> {
  simulator.cancelPending();
  await clearPersisted([DB_STORAGE_KEY]);
  db.setState(createSeedState());
  sessionStore.setState({ ...initialSessionState, welcomeSeen: true });
}
