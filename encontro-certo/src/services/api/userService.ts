import type { User } from '@/domain/types';
import { mockServer } from '@/services/mock-server/server';

import { authenticatedUserId, request } from './client';

export const userService = {
  /**
   * Salva a lista de fotos (ordem = ordem de exibição). Em produção, cada
   * foto seria enviada antes para o storage (upload) e aqui iriam as URLs.
   */
  updatePhotos(photos: string[]): Promise<User> {
    return request(() => mockServer.updatePhotos(authenticatedUserId(), photos), 150);
  },

  updateProfile(patch: { bio?: string }): Promise<User> {
    return request(() => mockServer.updateProfile(authenticatedUserId(), patch));
  },
};
