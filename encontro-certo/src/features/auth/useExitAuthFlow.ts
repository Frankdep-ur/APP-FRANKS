import { useRouter } from 'expo-router';
import { useCallback } from 'react';

/**
 * Sai do fluxo de cadastro voltando para onde o usuário estava antes
 * (feed, detalhe do encontro...). `screens` = telas de auth na pilha.
 */
export function useExitAuthFlow() {
  const router = useRouter();
  return useCallback(
    (screens: number) => {
      if (router.canDismiss()) router.dismiss(screens);
      else router.replace('/');
    },
    [router],
  );
}
