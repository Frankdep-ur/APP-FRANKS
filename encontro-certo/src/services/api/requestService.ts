import type { Chat, InterestRequest } from '@/domain/types';
import { mockServer } from '@/services/mock-server/server';

import { authenticatedUserId, request } from './client';

export const requestService = {
  /** Mulher confirma interesse enviando uma das fotos do cadastro. */
  sendInterest(eventId: string, photoUri: string): Promise<InterestRequest> {
    return request(() => mockServer.sendInterest(authenticatedUserId(), { eventId, photoUri }));
  },

  /** Anfitrião aceita (libera o chat) ou recusa. */
  respond(requestId: string, accept: boolean): Promise<{ request: InterestRequest; chat?: Chat }> {
    return request(() => mockServer.respondToRequest(authenticatedUserId(), { requestId, accept }));
  },
};
