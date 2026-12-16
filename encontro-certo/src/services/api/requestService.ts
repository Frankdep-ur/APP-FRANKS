import { isRemoteBackend } from '@/config';
import type { Chat, InterestRequest } from '@/domain/types';

import { call } from './client';
import { toServerPhoto } from './remote';

export const requestService = {
  /** Mulher confirma interesse enviando uma das fotos do cadastro. */
  sendInterest(eventId: string, photoUri: string): Promise<InterestRequest> {
    const photo = isRemoteBackend ? (toServerPhoto(photoUri) ?? photoUri) : photoUri;
    return call('sendInterest', { eventId, photoUri: photo });
  },

  /** Anfitrião aceita (libera o chat) ou recusa. */
  respond(requestId: string, accept: boolean): Promise<{ request: InterestRequest; chat?: Chat }> {
    return call('respondToRequest', { requestId, accept });
  },
};
