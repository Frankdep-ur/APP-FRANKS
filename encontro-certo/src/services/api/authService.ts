import type { Gender, User } from '@/domain/types';
import { mockServer } from '@/services/mock-server/server';
import { sessionActions } from '@/store/session';

import { request } from './client';

export interface SmsCodeResponse {
  expiresInSec: number;
  resendInSec: number;
  /** Só existe no backend mock (demonstração). Nunca exibir em produção. */
  debugCode?: string;
  isRegistered: boolean;
}

export const authService = {
  requestSmsCode(phone: string): Promise<SmsCodeResponse> {
    return request(() => mockServer.requestSmsCode(phone));
  },

  /** Valida o código e cria a conta (ou entra, se o telefone já existir). */
  async signUp(input: { name: string; age: number; gender: Gender; phone: string; code: string }): Promise<User> {
    const user = await request(() => mockServer.signUp(input));
    sessionActions.setCurrentUser(user.id);
    return user;
  },

  async signIn(phone: string, code: string): Promise<User> {
    const user = await request(() => mockServer.signIn(phone, code));
    sessionActions.setCurrentUser(user.id);
    return user;
  },

  signOut() {
    sessionActions.setCurrentUser(null);
  },
};
