import { isRemoteBackend } from '@/config';
import type { User } from '@/domain/types';

import { call } from './client';
import { toServerPhoto, uploadPhoto } from './remote';

export const userService = {
  /**
   * Salva a lista de fotos (ordem = ordem de exibição). No piloto conectado,
   * as fotos novas da galeria são reduzidas e enviadas ao servidor antes.
   */
  async updatePhotos(photos: string[]): Promise<User> {
    if (!isRemoteBackend) return call('updatePhotos', { photos }, 150);
    const stored: string[] = [];
    for (const photo of photos) stored.push(toServerPhoto(photo) ?? (await uploadPhoto(photo)));
    return call('updatePhotos', { photos: stored });
  },

  updateProfile(patch: { bio?: string }): Promise<User> {
    return call('updateProfile', patch);
  },
};
