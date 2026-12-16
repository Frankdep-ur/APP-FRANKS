import { useRouter } from 'expo-router';

import { EmptyState, Screen } from '@/components/ui';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <Screen>
      <EmptyState
        icon="compass-outline"
        title="Página não encontrada"
        description="O link pode estar quebrado ou o conteúdo foi removido."
        actionLabel="Ir para os encontros"
        onAction={() => router.replace('/')}
      />
    </Screen>
  );
}
