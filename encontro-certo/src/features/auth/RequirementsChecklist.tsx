import { StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import { MIN_PHOTOS } from '@/domain/rules';
import { colors, spacing } from '@/theme';

import type { RequirementsStatus } from './hooks';

interface Item {
  label: string;
  detail?: string;
  done: boolean;
}

export function RequirementsChecklist({ status }: { status: RequirementsStatus }) {
  const items: Item[] = [
    { label: 'Criar conta', detail: 'Nome, idade e gênero', done: !status.missing.includes('account') },
    {
      label: 'Verificar telefone por SMS',
      detail: 'Confirma que você é uma pessoa real',
      done: !status.missing.includes('phone') && !status.isGuest,
    },
    {
      label: `Enviar de ${MIN_PHOTOS} a 5 fotos`,
      detail: `${Math.min(status.photoCount, MIN_PHOTOS)}/${MIN_PHOTOS} fotos obrigatórias`,
      done: !status.missing.includes('photos'),
    },
  ];

  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item.label} style={styles.row}>
          <View style={[styles.check, item.done ? styles.done : styles.pending]}>
            <Icon name={item.done ? 'checkmark' : 'ellipse-outline'} size={14} color={item.done ? 'textOnPrimary' : 'textSubtle'} />
          </View>
          <View style={styles.texts}>
            <AppText variant="bodyStrong" color={item.done ? 'textMuted' : 'text'} style={item.done && styles.strike}>
              {item.label}
            </AppText>
            {item.detail && (
              <AppText variant="caption" color="textMuted">
                {item.detail}
              </AppText>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  check: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: colors.success },
  pending: { backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
  texts: { flex: 1, gap: 1 },
  strike: { textDecorationLine: 'line-through' },
});
