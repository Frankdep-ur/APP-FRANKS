import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import { GATED_ACTION_LABEL } from '@/domain/rules';
import type { GatedAction } from '@/domain/types';
import { colors, radius, spacing } from '@/theme';
import { pluralize } from '@/utils/text';

import { useRequirements } from './hooks';

interface RequirementsBannerProps {
  action?: GatedAction;
}

/**
 * Aviso exibido enquanto o cadastro não está completo: navegar é livre, mas
 * criar encontros, confirmar interesse e conversar ficam bloqueados.
 */
export function RequirementsBanner({ action }: RequirementsBannerProps) {
  const router = useRouter();
  const status = useRequirements();
  if (status.isComplete || !status.nextStepHref) return null;

  const goal = action ? GATED_ACTION_LABEL[action] : 'participar dos encontros';
  let title: string;
  let message: string;
  if (status.isGuest) {
    title = 'Você está explorando como visitante';
    message = `Crie sua conta, verifique o telefone e envie 3 fotos para ${goal}.`;
  } else if (status.missing.includes('phone')) {
    title = 'Verifique seu telefone';
    message = `Confirme seu número por SMS para ${goal}.`;
  } else {
    title = `Falta${status.photosNeeded === 1 ? '' : 'm'} ${pluralize(status.photosNeeded, 'foto', 'fotos')}`;
    message = `Envie pelo menos 3 fotos de perfil para ${goal}.`;
  }

  return (
    <Pressable
      testID="requirements-banner"
      accessibilityRole="button"
      onPress={() => router.push(status.nextStepHref!)}
      style={({ pressed }) => [styles.banner, pressed && { opacity: 0.85 }]}>
      <View style={styles.iconWrap}>
        <Icon name={status.missing.includes('photos') && !status.isGuest ? 'images' : 'shield-checkmark'} size={20} color="textOnPrimary" />
      </View>
      <View style={styles.texts}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" color="textMuted">
          {message}
        </AppText>
      </View>
      <Icon name="chevron-forward" size={18} color="primary" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: '#F6D9AE',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
});
