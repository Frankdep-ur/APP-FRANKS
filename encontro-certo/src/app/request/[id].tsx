import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { showToast } from '@/components/feedback';
import { PhotoCarousel } from '@/components/media';
import { AppText, Badge, Button, Card, Dialog, EmptyState, Icon, Screen } from '@/components/ui';
import { useCurrentUser } from '@/features/auth';
import { EventListItem } from '@/features/events';
import { RequestStatusBadge, useRequestView } from '@/features/requests';
import { requestService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { spacing } from '@/theme';
import { formatTimeAgo } from '@/utils/date';
import { firstName } from '@/utils/text';

/** O anfitrião vê as fotos dela e aceita (libera o chat) ou recusa. */
export default function RequestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const me = useCurrentUser();
  const view = useRequestView(id);
  const [busy, setBusy] = useState<'accept' | 'decline' | null>(null);
  const [confirmDecline, setConfirmDecline] = useState(false);

  // Só o anfitrião do encontro vê a solicitação.
  if (!view || !me || view.request.hostId !== me.id) {
    return (
      <Screen edges={[]}>
        <EmptyState
          icon="mail-open-outline"
          title="Solicitação indisponível"
          description="Ela não existe ou não pertence à sua conta."
          actionLabel="Voltar"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const { request, requester, eventView, chatId } = view;
  const name = firstName(requester.name);
  // A foto enviada aparece primeiro; depois as demais do perfil.
  const photos = [request.photoUri, ...requester.photos.filter((p) => p !== request.photoUri)];

  const respond = async (accept: boolean) => {
    setBusy(accept ? 'accept' : 'decline');
    try {
      const result = await requestService.respond(request.id, accept);
      if (result.chat) {
        showToast({ title: `Chat com ${name} liberado!`, tone: 'success' });
        router.replace(`/chat/${result.chat.id}`);
      } else {
        showToast({ title: 'Solicitação recusada' });
        router.back();
      }
    } catch (error) {
      showToast({ title: 'Não foi possível responder', message: errorMessage(error), tone: 'error' });
    } finally {
      setBusy(null);
    }
  };

  const footer = request.status === 'pending' ? (
    <View style={styles.actions}>
      <Button
        testID="request-decline"
        title="Recusar"
        variant="outline"
        icon="close"
        onPress={() => setConfirmDecline(true)}
        loading={busy === 'decline'}
        disabled={busy !== null}
        style={styles.flex}
      />
      <Button
        testID="request-accept"
        title={eventView.isFull ? 'Vagas esgotadas' : 'Aceitar'}
        icon="heart"
        onPress={() => respond(true)}
        loading={busy === 'accept'}
        disabled={busy !== null || eventView.isFull}
        style={styles.flex}
      />
    </View>
  ) : request.status === 'accepted' && chatId ? (
    <Button title={`Conversar com ${name}`} icon="chatbubbles" onPress={() => router.push(`/chat/${chatId}`)} fullWidth />
  ) : undefined;

  return (
    <Screen scroll edges={[]} footer={footer}>
      <PhotoCarousel
        photos={photos}
        height={460}
        accessibilityLabel={`Fotos de ${requester.name}`}
        renderPhotoBadge={(i) => (i === 0 ? <Badge label="Foto enviada" tone="dark" icon="heart" /> : null)}
        overlay={
          <View>
            <AppText variant="display" color="white">
              {requester.name}, {requester.age}
            </AppText>
            <AppText variant="caption" color="white">
              Interesse enviado há {formatTimeAgo(request.createdAt)}
            </AppText>
          </View>
        }
      />

      <View style={styles.statusRow}>
        <RequestStatusBadge status={request.status} />
        <Badge label={`${requester.photos.length} fotos no perfil`} icon="images" />
      </View>

      {requester.bio && (
        <Card>
          <AppText variant="label" color="textMuted">
            Sobre {name}
          </AppText>
          <AppText style={styles.bio}>{requester.bio}</AppText>
        </Card>
      )}

      <View style={styles.block}>
        <AppText variant="subtitle">Para o encontro</AppText>
        <EventListItem view={eventView} onPress={() => router.push(`/event/${eventView.event.id}`)} />
      </View>

      {request.status === 'pending' && (
        <View style={styles.hint}>
          <Icon name="information-circle" size={18} color="info" />
          <AppText variant="caption" color="textMuted" style={styles.flex}>
            Ao aceitar, o chat com {name} é liberado imediatamente e uma vaga do encontro é ocupada (
            {eventView.slotsLeft} restante{eventView.slotsLeft === 1 ? '' : 's'}).
          </AppText>
        </View>
      )}

      <Dialog
        visible={confirmDecline}
        icon="close-circle"
        title={`Recusar ${name}?`}
        message="Ela será avisada de forma discreta. Essa ação não pode ser desfeita."
        onDismiss={() => setConfirmDecline(false)}
        actions={[
          {
            label: 'Recusar',
            variant: 'danger',
            onPress: () => {
              setConfirmDecline(false);
              respond(false);
            },
          },
          { label: 'Cancelar', variant: 'ghost', onPress: () => setConfirmDecline(false) },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.md },
  statusRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  bio: { marginTop: spacing.xs },
  block: { gap: spacing.sm },
  hint: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
});
