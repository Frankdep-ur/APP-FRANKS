import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PhotoCarousel } from '@/components/media';
import { AppText, Button, Card, EmptyState, Icon, InfoRow, Screen, SectionHeader } from '@/components/ui';
import { AttendancePanel } from '@/features/attendance';
import { useCurrentUser, useGate } from '@/features/auth';
import { SlotsBadge, useEventView, type EventView } from '@/features/events';
import { RequestListItem, RequestStatusBadge, useEventRequests, useRequestView } from '@/features/requests';
import { RestaurantCover, restaurantSubtitle } from '@/features/restaurants';
import { colors, radius, spacing } from '@/theme';
import { formatEventDateTime, formatLongDate, formatTime } from '@/utils/date';
import { firstName } from '@/utils/text';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const view = useEventView(id);

  if (!view) {
    return (
      <Screen edges={[]}>
        <EmptyState
          icon="calendar-clear-outline"
          title="Encontro não encontrado"
          description="Ele pode ter sido removido."
          actionLabel="Voltar ao feed"
          onAction={() => router.navigate('/')}
        />
      </Screen>
    );
  }

  const { event, host, restaurant } = view;

  return (
    <Screen scroll edges={[]} footer={view.isHost ? undefined : <EventFooter view={view} />}>
      <PhotoCarousel
        photos={host.photos}
        height={440}
        accessibilityLabel={`Fotos de ${host.name}`}
        overlay={
          <View>
            <AppText variant="display" color="white">
              {host.name}, {host.age}
            </AppText>
            <View style={styles.verified}>
              <Icon name="shield-checkmark" size={14} color="white" />
              <AppText variant="caption" color="white">
                Telefone verificado
              </AppText>
            </View>
          </View>
        }
      />

      {host.bio && (
        <Card>
          <AppText variant="label" color="textMuted">
            Sobre {firstName(host.name)}
          </AppText>
          <AppText style={styles.bio}>{host.bio}</AppText>
        </Card>
      )}

      <Card style={styles.block}>
        <View style={styles.restaurant}>
          <RestaurantCover restaurant={restaurant} size={56} />
          <View style={styles.flex}>
            <AppText variant="subtitle">{restaurant.name}</AppText>
            <AppText variant="caption" color="textMuted">
              {restaurantSubtitle(restaurant)}
            </AppText>
          </View>
        </View>
        <InfoRow icon="calendar" label="Quando" value={`${formatLongDate(event.startsAt)} às ${formatTime(event.startsAt)}`} />
        <InfoRow icon="location" label="Endereço" value={`${restaurant.address} · ${restaurant.city}`} />
        <View style={styles.slotsRow}>
          <InfoRow icon="people" label="Vagas" value={`${event.slots} no total`} />
          <SlotsBadge left={view.slotsLeft} total={event.slots} />
        </View>
        <Button
          title="Ver restaurante"
          variant="outline"
          size="sm"
          iconRight="chevron-forward"
          onPress={() => router.push(`/restaurant/${restaurant.id}`)}
        />
      </Card>

      {event.note && (
        <View style={styles.note}>
          <Icon name="chatbubble-ellipses" size={18} color="primary" />
          <AppText style={styles.flex}>“{event.note}”</AppText>
        </View>
      )}

      {view.isHost && <HostRequests view={view} />}

      <AttendancePanel view={view} />
    </Screen>
  );
}

function HostRequests({ view }: { view: EventView }) {
  const router = useRouter();
  const requests = useEventRequests(view.event.id);
  return (
    <View style={styles.block}>
      <SectionHeader
        title="Solicitações"
        subtitle={`${view.acceptedCount} aceita(s) · ${view.pendingCount} pendente(s) · ${formatEventDateTime(view.event.startsAt)}`}
      />
      {requests.length === 0 ? (
        <Card>
          <AppText color="textMuted">
            Ainda não há interessadas. Você será avisado assim que alguém enviar uma foto.
          </AppText>
        </Card>
      ) : (
        requests.map((r) => (
          <RequestListItem
            key={r.request.id}
            view={r}
            perspective="received"
            onPress={() => router.push(`/request/${r.request.id}`)}
          />
        ))
      )}
    </View>
  );
}

function EventFooter({ view }: { view: EventView }) {
  const router = useRouter();
  const user = useCurrentUser();
  const { requireAccess } = useGate();
  const { myRequest, host, event } = view;
  const hostName = firstName(host.name);

  if (myRequest) {
    if (myRequest.status === 'accepted') return <AcceptedFooter requestId={myRequest.id} />;
    return (
      <View style={styles.footerCol}>
        <RequestStatusBadge status={myRequest.status} />
        <Button
          title={myRequest.status === 'pending' ? `Aguardando resposta de ${hostName}` : 'Solicitação recusada'}
          disabled
          fullWidth
        />
      </View>
    );
  }

  if (user?.gender === 'male') {
    return (
      <View style={styles.footerCol}>
        <AppText variant="caption" color="textMuted" align="center">
          Somente mulheres confirmam interesse. Que tal criar o seu encontro?
        </AppText>
        <Button
          title="Criar encontro neste restaurante"
          variant="secondary"
          icon="add-circle"
          onPress={() => router.navigate({ pathname: '/create', params: { restaurantId: event.restaurantId } })}
          fullWidth
        />
      </View>
    );
  }

  if (view.started) return <Button title="Este encontro já começou" disabled fullWidth />;
  if (view.isFull) return <Button title="Vagas esgotadas" disabled fullWidth />;

  return (
    <Button
      testID="event-interest"
      title="Confirmar interesse"
      icon="heart"
      size="lg"
      onPress={() => requireAccess('send_interest', () => router.push(`/interest/${event.id}`))}
      fullWidth
    />
  );
}

function AcceptedFooter({ requestId }: { requestId: string }) {
  const router = useRouter();
  const { requireAccess } = useGate();
  // O chat é criado no momento em que o anfitrião aceita.
  const chatId = useRequestView(requestId)?.chatId;
  return (
    <Button
      testID="event-open-chat"
      title="Interesse aceito · Abrir chat"
      icon="chatbubbles"
      size="lg"
      disabled={!chatId}
      onPress={() => chatId && requireAccess('chat', () => router.push(`/chat/${chatId}`))}
      fullWidth
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bio: { marginTop: spacing.xs },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  block: { gap: spacing.md },
  restaurant: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  slotsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
  },
  footerCol: { gap: spacing.sm, alignItems: 'center' },
});
