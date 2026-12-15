import { createStore, useStoreState } from './createStore';

export interface DemoSettings {
  /** Usuários fictícios respondem automaticamente (aceitam, enviam interesse, respondem no chat). */
  simulateOtherUsers: boolean;
  /** Permite registrar presença antes do horário do encontro (para testar o fluxo). */
  allowEarlyAttendance: boolean;
}

export interface SessionState {
  /** Usuário logado; `null` = visitante navegando sem cadastro. */
  currentUserId: string | null;
  /** Já passou pela tela de boas-vindas. */
  welcomeSeen: boolean;
  demo: DemoSettings;
}

export const initialSessionState: SessionState = {
  currentUserId: null,
  welcomeSeen: false,
  demo: { simulateOtherUsers: true, allowEarlyAttendance: false },
};

/** Estado local do dispositivo (equivale ao token/sessão em um app real). */
export const sessionStore = createStore<SessionState>(initialSessionState);

export const SESSION_STORAGE_KEY = 'encontro-certo:session';
export const SESSION_STORAGE_VERSION = 1;

export function useSession(): SessionState {
  return useStoreState(sessionStore);
}

export const sessionActions = {
  setCurrentUser(userId: string | null) {
    sessionStore.setState((s) => ({ ...s, currentUserId: userId }));
  },
  markWelcomeSeen() {
    sessionStore.setState((s) => (s.welcomeSeen ? s : { ...s, welcomeSeen: true }));
  },
  updateDemo(patch: Partial<DemoSettings>) {
    sessionStore.setState((s) => ({ ...s, demo: { ...s.demo, ...patch } }));
  },
  reset() {
    sessionStore.setState({ ...initialSessionState, welcomeSeen: true });
  },
};
