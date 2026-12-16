import { useState } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { showToast } from '@/components/feedback';
import { AppText, Button, Card, Dialog, Icon } from '@/components/ui';
import { isRemoteBackend } from '@/config';
import { useAttendanceStats } from '@/features/attendance';
import { resetDemoData } from '@/services/bootstrap';
import { sessionActions, useSession } from '@/store/session';
import { colors, spacing } from '@/theme';

/** Ferramentas para testar o MVP sem backend (escondidas quando config.demoTools = false). */
export function DemoToolsCard() {
  const { demo } = useSession();
  const stats = useAttendanceStats();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Icon name="construct" size={20} color="accent" />
        <AppText variant="subtitle">{isRemoteBackend ? 'Piloto' : 'Modo demonstração'}</AppText>
      </View>
      <AppText variant="caption" color="textMuted">
        {isRemoteBackend
          ? 'Versão piloto conectada: seus encontros, interesses e conversas aparecem para os outros participantes. Ainda não enviamos SMS de verdade, por isso o código aparece na tela.'
          : 'Esta versão roda sem backend: os dados são fictícios e ficam salvos só neste aparelho.'}
      </AppText>

      {!isRemoteBackend && (
        <ToggleRow
          title="Simular outros usuários"
          description="Homens fictícios aceitam seu interesse, mulheres fictícias se interessam pelos seus encontros e todos respondem no chat."
          value={demo.simulateOtherUsers}
          onValueChange={(v) => sessionActions.updateDemo({ simulateOtherUsers: v })}
        />
      )}
      <ToggleRow
        title="Liberar registro de presença"
        description="Permite registrar comparecimento/no-show antes do horário do encontro."
        value={demo.allowEarlyAttendance}
        onValueChange={(v) => sessionActions.updateDemo({ allowEarlyAttendance: v })}
      />

      <View style={styles.stats}>
        <Icon name="document-lock" size={16} color="textMuted" />
        <AppText variant="caption" color="textMuted" style={styles.flex}>
          Registros internos de presença: {stats.total} · no-shows: {stats.noShows} (sem punição no MVP)
        </AppText>
      </View>

      {!isRemoteBackend && (
        <Button title="Restaurar dados de demonstração" variant="outline" icon="refresh" onPress={() => setConfirmReset(true)} />
      )}

      <Dialog
        visible={confirmReset}
        icon="refresh"
        title="Restaurar dados?"
        message="Apaga sua conta de teste, encontros, solicitações e conversas deste aparelho e recria os dados fictícios."
        onDismiss={() => setConfirmReset(false)}
        actions={[
          {
            label: 'Restaurar',
            variant: 'danger',
            onPress: async () => {
              setConfirmReset(false);
              await resetDemoData();
              showToast({ title: 'Dados restaurados', tone: 'success' });
            },
          },
          { label: 'Cancelar', variant: 'ghost', onPress: () => setConfirmReset(false) },
        ]}
      />
    </Card>
  );
}

function ToggleRow({
  title,
  description,
  value,
  onValueChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="caption" color="textMuted">
          {description}
        </AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: colors.primaryDark, false: colors.surfaceMuted }}
        thumbColor={value ? colors.primaryLight : colors.textSubtle}
        accessibilityLabel={title}
        {...webSwitchColors}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, borderColor: colors.border },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  stats: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
});

/** No navegador o Switch usa `activeThumbColor` (fora dos tipos do RN) e ignora `thumbColor` quando ligado. */
const webSwitchColors: Record<string, unknown> =
  Platform.OS === 'web' ? { activeThumbColor: colors.primaryLight } : {};
