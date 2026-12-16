import { useMemo } from 'react';
import type { Href } from 'expo-router';

import { MIN_PHOTOS, getMissingRequirements, photosStillNeeded } from '@/domain/rules';
import type { Requirement, User } from '@/domain/types';
import { useServerState } from '@/services/api';
import { useSession } from '@/store/session';

export function useCurrentUser(): User | null {
  const { currentUserId } = useSession();
  const { users } = useServerState();
  return currentUserId ? (users[currentUserId] ?? null) : null;
}

export interface RequirementsStatus {
  user: User | null;
  isGuest: boolean;
  missing: Requirement[];
  isComplete: boolean;
  photoCount: number;
  photosNeeded: number;
  /** Próxima tela do cadastro a ser concluída. */
  nextStepHref: Href | null;
}

export function getNextStepHref(missing: Requirement[]): Href | null {
  if (missing.includes('account') || missing.includes('phone')) return '/auth/signup';
  if (missing.includes('photos')) return '/auth/photos';
  return null;
}

export function useRequirements(): RequirementsStatus {
  const user = useCurrentUser();
  return useMemo(() => {
    const missing = getMissingRequirements(user);
    return {
      user,
      isGuest: !user,
      missing,
      isComplete: missing.length === 0,
      photoCount: user?.photos.length ?? 0,
      photosNeeded: photosStillNeeded(user),
      nextStepHref: getNextStepHref(missing),
    };
  }, [user]);
}

export { MIN_PHOTOS };
