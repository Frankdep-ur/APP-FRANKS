import { useRouter } from 'expo-router';
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Dialog } from '@/components/ui';
import { GATED_ACTION_LABEL, genderAllowedFor, getMissingRequirements } from '@/domain/rules';
import type { GatedAction } from '@/domain/types';
import { getServerState } from '@/services/api';
import { sessionStore } from '@/store/session';
import { colors, radius, spacing } from '@/theme';

import { getNextStepHref, useRequirements } from './hooks';
import { RequirementsChecklist } from './RequirementsChecklist';

interface GateContextValue {
  /**
   * Executa `onAllowed` somente se o usuário cumprir os requisitos (telefone
   * verificado + 3 fotos) e o papel exigido; caso contrário mostra o aviso.
   */
  requireAccess: (action: GatedAction, onAllowed: () => void) => void;
}

const GateContext = createContext<GateContextValue | null>(null);

type Blocked = { action: GatedAction; reason: 'requirements' | 'role' };

export function GateProvider({ children }: { children: ReactNode }) {
  const [blocked, setBlocked] = useState<Blocked | null>(null);

  const requireAccess = useCallback((action: GatedAction, onAllowed: () => void) => {
    // Lê o estado atual (não o do último render) para evitar decisões obsoletas.
    const { currentUserId } = sessionStore.getState();
    const user = currentUserId ? getServerState().users[currentUserId] : null;
    if (getMissingRequirements(user).length > 0) {
      setBlocked({ action, reason: 'requirements' });
      return;
    }
    if (!genderAllowedFor(action, user?.gender)) {
      setBlocked({ action, reason: 'role' });
      return;
    }
    onAllowed();
  }, []);

  const value = useMemo(() => ({ requireAccess }), [requireAccess]);

  return (
    <GateContext value={value}>
      {children}
      <GateDialog blocked={blocked} onClose={() => setBlocked(null)} />
    </GateContext>
  );
}

export function useGate(): GateContextValue {
  const ctx = use(GateContext);
  if (!ctx) throw new Error('useGate precisa estar dentro de <GateProvider>');
  return ctx;
}

function GateDialog({ blocked, onClose }: { blocked: Blocked | null; onClose: () => void }) {
  const router = useRouter();
  const status = useRequirements();

  if (blocked?.reason === 'role') {
    const message =
      blocked.action === 'create_event'
        ? 'No Encontro Certo, os encontros são criados pelos homens. Explore o feed e confirme interesse nos jantares que combinam com você.'
        : 'Confirmar interesse é exclusivo para mulheres. Que tal criar o seu próprio encontro?';
    return (
      <Dialog
        visible
        icon="information-circle"
        title="Ação indisponível para o seu perfil"
        message={message}
        onDismiss={onClose}
        actions={[{ label: 'Entendi', onPress: onClose }]}
      />
    );
  }

  const next = getNextStepHref(status.missing);
  const goTo = () => {
    onClose();
    if (next) router.push(next);
  };

  return (
    <Dialog
      visible={blocked !== null}
      icon="lock-closed"
      title="Complete seu perfil"
      message={
        blocked
          ? `Para ${GATED_ACTION_LABEL[blocked.action]}, você precisa verificar o telefone por SMS e enviar pelo menos 3 fotos.`
          : undefined
      }
      onDismiss={onClose}
      actions={[
        {
          label: status.isGuest ? 'Criar conta' : status.missing.includes('phone') ? 'Verificar telefone' : 'Enviar fotos',
          icon: 'arrow-forward',
          onPress: goTo,
        },
        { label: 'Agora não', variant: 'ghost', onPress: onClose },
      ]}>
      <View style={styles.checklist}>
        <RequirementsChecklist status={status} />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  checklist: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.background },
});
