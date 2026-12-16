import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { showToast } from '@/components/feedback';
import { AppText, Avatar, Badge, Button, Card, Icon } from '@/components/ui';
import type { AttendanceStatus } from '@/domain/types';
import type { EventView } from '@/features/events/selectors';
import { attendanceService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { useSession } from '@/store/session';
import { colors, radius, spacing } from '@/theme';

import { useAttendanceTargets } from './hooks';

/**
 * Tolerância de presença: depois do horário do encontro cada lado pode
 * informar se a outra pessoa compareceu. No MVP NÃO há punição — o dado fica
 * apenas registrado internamente para uso futuro.
 */
export function AttendancePanel({ view }: { view: EventView }) {
  const targets = useAttendanceTargets(view.event.id);
  const { demo } = useSession();
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState<Set<string>>(new Set());

  if (targets.length === 0) return null;
  const available = view.started || demo.allowEarlyAttendance;

  const record = async (subjectId: string, status: AttendanceStatus) => {
    setBusy(`${subjectId}:${status}`);
    try {
      await attendanceService.record(view.event.id, subjectId, status);
      setEditing((prev) => {
        const next = new Set(prev);
        next.delete(subjectId);
        return next;
      });
      showToast({ title: 'Presença registrada', message: 'Obrigado! Isso nos ajuda a cuidar da comunidade.', tone: 'success' });
    } catch (error) {
      showToast({ title: 'Não foi possível registrar', message: errorMessage(error), tone: 'error' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card style={styles.card} testID="attendance-panel">
      <View style={styles.header}>
        <Icon name="checkmark-done-circle-outline" size={22} color="primary" />
        <AppText variant="subtitle" color="primary">
          Presença no encontro
        </AppText>
      </View>

      {!available ? (
        <AppText color="textMuted">
          Depois do horário do encontro você poderá informar se {view.isHost ? 'cada convidada' : view.host.name}{' '}
          compareceu.
        </AppText>
      ) : (
        targets.map(({ person, record: current }) => {
          const showButtons = !current || editing.has(person.id);
          return (
            <View key={person.id} style={styles.row}>
              <Avatar uri={person.photos[0]} name={person.name} size={40} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{person.name} compareceu?</AppText>
                {current && !showButtons && (
                  <View style={styles.statusRow}>
                    <Badge
                      label={current.status === 'attended' ? 'Compareceu' : 'Não compareceu'}
                      tone={current.status === 'attended' ? 'success' : 'neutral'}
                    />
                    <Button
                      title="Alterar"
                      size="sm"
                      variant="ghost"
                      onPress={() => setEditing((prev) => new Set(prev).add(person.id))}
                    />
                  </View>
                )}
                {showButtons && (
                  <View style={styles.buttons}>
                    <Button
                      testID={`attended-${person.id}`}
                      title="Sim"
                      size="sm"
                      icon="checkmark"
                      variant="secondary"
                      loading={busy === `${person.id}:attended`}
                      onPress={() => record(person.id, 'attended')}
                    />
                    <Button
                      testID={`no-show-${person.id}`}
                      title="Não apareceu"
                      size="sm"
                      icon="close"
                      variant="outline"
                      loading={busy === `${person.id}:no_show`}
                      onPress={() => record(person.id, 'no_show')}
                    />
                  </View>
                )}
              </View>
            </View>
          );
        })
      )}

      <View style={styles.note}>
        <Icon name="shield-checkmark-outline" size={16} color="primary" />
        <AppText variant="caption" color="textMuted" style={styles.flex}>
          Registro interno e confidencial. Nesta versão, não aparecer não gera nenhuma punição.
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  flex: { flex: 1 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
});
