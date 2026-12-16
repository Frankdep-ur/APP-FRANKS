import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Icon } from '@/components/ui';
import { GATED_ACTION_LABEL } from '@/domain/rules';
import type { GatedAction } from '@/domain/types';
import { colors, spacing } from '@/theme';

import { useRequirements } from './hooks';
import { RequirementsChecklist } from './RequirementsChecklist';

interface RequirementGateProps {
  action: GatedAction;
  children: ReactNode;
}

/** Renderiza o conteúdo só quando o cadastro está completo; senão, explica o que falta. */
export function RequirementGate({ action, children }: RequirementGateProps) {
  const status = useRequirements();
  if (status.isComplete) return <>{children}</>;
  return <LockedNotice action={action} />;
}

export function LockedNotice({ action }: { action: GatedAction }) {
  const router = useRouter();
  const status = useRequirements();
  const cta = status.isGuest
    ? 'Criar conta'
    : status.missing.includes('phone')
      ? 'Verificar telefone'
      : `Enviar ${status.photosNeeded === 1 ? 'mais 1 foto' : `mais ${status.photosNeeded} fotos`}`;

  return (
    <Card style={styles.card} testID="locked-notice">
      <View style={styles.iconWrap}>
        <Icon name="lock-closed" size={26} color="primary" />
      </View>
      <AppText variant="title" align="center">
        Complete seu perfil
      </AppText>
      <AppText color="textMuted" align="center">
        Para {GATED_ACTION_LABEL[action]} é obrigatório verificar o telefone por SMS e ter pelo menos 3 fotos
        no perfil. Você pode continuar navegando à vontade.
      </AppText>
      <View style={styles.checklist}>
        <RequirementsChecklist status={status} />
      </View>
      {status.nextStepHref && (
        <Button title={cta} icon="arrow-forward" onPress={() => router.push(status.nextStepHref!)} fullWidth />
      )}
      {status.isGuest && (
        <Button
          title="Já tenho conta"
          variant="ghost"
          onPress={() => router.push({ pathname: '/auth/signup', params: { mode: 'login' } })}
          fullWidth
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.xl },
  iconWrap: {
    alignSelf: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checklist: {
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
});
