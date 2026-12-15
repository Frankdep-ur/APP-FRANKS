import type { Gender } from '@/domain/types';
import { createStore } from '@/store/createStore';

/** Dados digitados no cadastro enquanto o código SMS é confirmado (memória apenas). */
export interface SignupDraft {
  mode: 'signup' | 'login';
  name: string;
  age: number;
  gender: Gender | null;
  phone: string;
  /** Código exibido na demonstração (backend mock). */
  debugCode?: string;
  /** Timestamp a partir do qual é permitido reenviar. */
  resendAvailableAt: number;
}

export const signupDraftStore = createStore<SignupDraft | null>(null);
