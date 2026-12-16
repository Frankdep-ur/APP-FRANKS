import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Store } from './createStore';

interface PersistOptions<T> {
  key: string;
  version: number;
  /** Recebe o valor salvo (já com a versão conferida) e retorna o estado. */
  merge?: (saved: T, current: T) => T;
  debounceMs?: number;
}

interface Envelope<T> {
  version: number;
  state: T;
}

/**
 * Carrega o estado salvo (se houver e for da mesma versão) e passa a salvar
 * automaticamente a cada mudança, com debounce.
 */
export async function persistStore<T>(store: Store<T>, options: PersistOptions<T>): Promise<void> {
  const { key, version, merge, debounceMs = 250 } = options;

  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw) {
      const envelope = JSON.parse(raw) as Envelope<T>;
      if (envelope.version === version) {
        const current = store.getState();
        store.setState(merge ? merge(envelope.state, current) : envelope.state);
      }
    }
  } catch (error) {
    console.warn(`[persist] não foi possível carregar "${key}"`, error);
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  store.subscribe(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      const envelope: Envelope<T> = { version, state: store.getState() };
      AsyncStorage.setItem(key, JSON.stringify(envelope)).catch((error) =>
        console.warn(`[persist] não foi possível salvar "${key}"`, error),
      );
    }, debounceMs);
  });
}

export async function clearPersisted(keys: string[]): Promise<void> {
  await AsyncStorage.multiRemove(keys);
}
