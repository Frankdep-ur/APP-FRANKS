import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PhotoSelectGrid } from '@/components/media';
import { AppText, Button, EmptyState, GoldDivider, Icon, PageHeading, Screen } from '@/components/ui';
import { LockedNotice, useRequirements } from '@/features/auth';
import { EventListItem, useEventView } from '@/features/events';
import { RequestStatusBadge } from '@/features/requests';
import { requestService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors, radius, shadows, spacing } from '@/theme';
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
        <View style={styles.successRing}>
          <View style={styles.successIcon}>
            <Icon name="heart-outline" size={38} color="primary" />
          </View>
        </View>
        <AppText variant="label" color="textSubtle" align="center">
          Convite a caminho
        </AppText>
        <AppText variant="display" color="primary" align="center">
          Interesse enviado
        </AppText>
        <GoldDivider style={styles.successDivider} />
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
          <Button title="Ver outros encontros" variant="secondary" onPress={() => router.dismissTo('/')} fullWidth />
        </View>
      </Screen>
    );
  }

  if (view.myRequest) {
    return (
      <Screen edges={[]} contentStyle={styles.center}>
        <AppText variant="title" color="primary" align="center">
          Você já demonstrou interesse
        </AppText>
        <RequestStatusBadge status={view.myRequest.status} />
        <Button title="Voltar" variant="secondary" onPress={() => router.back()} />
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
          icon="heart-outline"
          size="lg"
          onPress={send}
          loading={sending}
          disabled={!photo || view.isFull}
          fullWidth
        />
      }>
      <EventListItem view={view} showHost />

      <PageHeading
        eyebrow="Sua foto de apresentação"
        title={`Qual foto ${hostName} vai ver?`}
        description="Escolha uma das suas fotos de cadastro. Ela vai junto com o seu interesse; depois, ele também poderá ver as demais fotos do seu perfil."
      />

      <PhotoSelectGrid photos={user.photos} selected={photo} onSelect={setPhoto} />

      {error && (
        <View style={styles.error}>
          <Icon name="alert-circle-outline" size={18} color="danger" />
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
  center: { justifyContent: 'center', alignItems: 'center', gap: spacing.md, padding: spacing.xl },
  successRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  successIcon: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.glow,
  },
  successDivider: { width: '60%', alignSelf: 'center', marginVertical: spacing.xs },
  successActions: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.md },
  error: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
});
