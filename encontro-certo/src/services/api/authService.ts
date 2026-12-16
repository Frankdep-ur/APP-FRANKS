import { isRemoteBackend } from '@/config';
import type { Gender, User } from '@/domain/types';
import { sessionActions } from '@/store/session';

import { call } from './client';
import { remoteSignOut } from './remote';

export interface SmsCodeResponse {
  expiresInSec: number;
  resendInSec: number;
  /** Só existe enquanto não há SMS de verdade (demonstração e piloto). */
  debugCode?: string;
  isRegistered: boolean;
}

export const authService = {
  requestSmsCode(phone: string): Promise<SmsCodeResponse> {
    return call('requestSmsCode', { phone });
  },

  /** Valida o código e cria a conta (ou entra, se o telefone já existir). */
  async signUp(input: { name: string; age: number; gender: Gender; phone: string; code: string }): Promise<User> {
    const user = await call('signUp', input);
    // No piloto conectado, a sessão (com token) é gravada pela camada remota.
    if (!isRemoteBackend) sessionActions.setCurrentUser(user.id);
    return user;
  },

  async signIn(phone: string, code: string): Promise<User> {
    const user = await call('signIn', { phone, code });
    if (!isRemoteBackend) sessionActions.setCurrentUser(user.id);
    return user;
  },

  signOut() {
    if (isRemoteBackend) remoteSignOut();
    else sessionActions.setCurrentUser(null);
  },
};
