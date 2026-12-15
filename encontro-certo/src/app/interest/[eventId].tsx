import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PhotoSelectGrid } from '@/components/media';
import { AppText, Button, EmptyState, Icon, Screen } from '@/components/ui';
import { LockedNotice, useRequirements } from '@/features/auth';
import { EventListItem, useEventView } from '@/features/events';
import { RequestStatusBadge } from '@/features/requests';
import { requestService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors, radius, spacing } from '@/theme';
import { firstName } from '@/utils/text';

/** Confirmar interesse: a mulher escolhe qual das fotos do cadastro enviar. */
export default function InterestScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const router = useRouter();
  const view = useEventView(eventId);
  const status = useRequirements();
  const user = status.user;
  const [photo, setPhoto] = useState<string | null>(user?.photos[0] ?? null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!view) {
    return (
      <Screen edges={[]}>
        <EmptyState icon="calendar-clear-outline" title="Encontro não encontrado" actionLabel="Voltar" onAction={() => router.back()} />
      </Screen>
    );
  }

  const hostName = firstName(view.host.name);

  // Proteção também na tela (ex.: acesso por link direto).
  if (!status.isComplete) {
    return (
      <Screen scroll edges={[]}>
        <LockedNotice action="send_interest" />
      </Screen>
    );
  }

  if (user?.gender !== 'female') {
    return (
      <Screen edges={[]}>
        <EmptyState
          icon="information-circle-outline"
          title="Somente mulheres confirmam interesse"
          description="Você pode criar o seu próprio encontro na aba Criar."
          actionLabel="Voltar"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  if (sent) {
    return (
      <Screen edges={[]} contentStyle={styles.center}>
        <View style={styles.successIcon}>
          <Icon name="heart" size={40} color="textOnPrimary" />
        </View>
        <AppText variant="title" align="center">
          Interesse enviado!
        </AppText>
        <AppText color="textMuted" align="center">
          {hostName} vai ver a sua foto e responder. Se ele aceitar, o chat é liberado na hora — você será avisada.
        </AppText>
        <View style={styles.successActions}>
          <Button
            testID="interest-done"
            title="Ver o encontro"
            onPress={() => router.dismissTo(`/event/${view.event.id}`)}
            fullWidth
          />
          <Button title="Ver outros encontros" variant="ghost" onPress={() => router.dismissTo('/')} fullWidth />
        </View>
      </Screen>
    );
  }

  if (view.myRequest) {
    return (
      <Screen edges={[]} contentStyle={styles.center}>
        <AppText variant="title" align="center">
          Você já demonstrou interesse
        </AppText>
        <RequestStatusBadge status={view.myRequest.status} />
        <Button title="Voltar" variant="outline" onPress={() => router.back()} />
      </Screen>
    );
  }

  const send = async () => {
    if (!photo) return;
    setSending(true);
    setError(null);
    try {
      await requestService.sendInterest(view.event.id, photo);
      setSent(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen
      scroll
      edges={[]}
      footer={
        <Button
          testID="interest-send"
          title={`Enviar interesse para ${hostName}`}
          icon="paper-plane"
          size="lg"
          onPress={send}
          loading={sending}
          disabled={!photo || view.isFull}
          fullWidth
        />
      }>
      <EventListItem view={view} showHost />

      <View style={styles.intro}>
        <AppText variant="title">Qual foto {hostName} vai ver?</AppText>
        <AppText color="textMuted">
          Escolha uma das suas fotos de cadastro. Ela vai junto com o seu interesse; depois, ele também poderá ver
          as demais fotos do seu perfil.
        </AppText>
      </View>

      <PhotoSelectGrid photos={user.photos} selected={photo} onSelect={setPhoto} />

      {error && (
        <View style={styles.error}>
          <Icon name="alert-circle" size={18} color="danger" />
          <AppText color="danger" style={styles.flex}>
            {error}
          </AppText>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  intro: { gap: spacing.xs },
  center: { justifyContent: 'center', alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  successIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successActions: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.md },
  error: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
});
