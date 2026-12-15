import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { PhotoCarousel } from '@/components/media';
import { AppText, Button, Card, EmptyState, GoldDivider, Icon, InfoRow, Screen, SectionHeader } from '@/components/ui';
import { AttendancePanel } from '@/features/attendance';
import { useCurrentUser, useGate } from '@/features/auth';
import { SlotsBadge, useEventView, type EventView } from '@/features/events';
import { RequestListItem, RequestStatusBadge, useEventRequests, useRequestView } from '@/features/requests';
import { RestaurantCover, restaurantSubtitle } from '@/features/restaurants';
import { colors, fonts, radius, spacing } from '@/theme';
import { formatEventDateTime, formatFullDate, formatTime, formatWeekday } from '@/utils/date';
import { firstName } from '@/utils/text';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const view = useEventView(id);
  const [photoIndex, setPhotoIndex] = useState(0);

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
        height={420}
        index={photoIndex}
        onIndexChange={setPhotoIndex}
        accessibilityLabel={`Fotos de ${host.name}`}
        overlay={
          <View style={styles.location}>
            <Icon name="location" size={14} color="primary" />
            <AppText variant="label" color="text" style={styles.locationText}>
              {restaurant.neighborhood} · Exclusivo
            </AppText>
          </View>
        }
      />

      <View style={styles.titleBlock}>
        <View style={styles.nameRow}>
          <AppText variant="display" color="primary" style={styles.name}>
            {host.name}, {host.age}
          </AppText>
          {host.phoneVerified && <Icon name="checkmark-circle" size={24} color="primary" />}
        </View>
        <View style={styles.restaurantLine}>
          <AppText style={styles.restaurantName} numberOfLines={1}>
            {restaurant.name}
          </AppText>
          <View style={styles.bar} />
          <AppText color="textMuted" numberOfLines={1} style={styles.flexShrink}>
            {restaurant.cuisine}
          </AppText>
        </View>
      </View>

      <GoldDivider ornament={false} />

      <View style={styles.dateRow}>
        <Icon name="calendar-outline" size={22} color="primary" />
        <AppText style={styles.dateText}>
          {formatFullDate(event.startsAt)} às {formatTime(event.startsAt)}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {formatWeekday(event.startsAt)}
        </AppText>
      </View>

      {host.photos.length > 1 && (
        <View style={styles.block}>
          <AppText variant="label" color="primary">
            Galeria
          </AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gallery}>
            {host.photos.map((uri, i) => (
              <Pressable
                key={`${uri}-${i}`}
                accessibilityRole="button"
                accessibilityLabel={`Ver foto ${i + 1}`}
                accessibilityState={{ selected: i === photoIndex }}
                onPress={() => setPhotoIndex(i)}
                style={[styles.thumb, i === photoIndex && styles.thumbActive]}>
                <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {host.bio && (
        <Card>
          <AppText variant="label" color="primary">
            Sobre {firstName(host.name)}
          </AppText>
          <AppText style={styles.bio}>“{host.bio}”</AppText>
        </Card>
      )}

      <Card style={styles.block}>
        <View style={styles.restaurant}>
          <RestaurantCover restaurant={restaurant} size={56} />
          <View style={styles.flex}>
            <AppText variant="subtitle" color="primary">
              {restaurant.name}
            </AppText>
            <AppText variant="caption" color="textMuted">
              {restaurantSubtitle(restaurant)}
            </AppText>
          </View>
        </View>
        <InfoRow icon="location-outline" label="Endereço" value={`${restaurant.address} · ${restaurant.city}`} />
        <View style={styles.slotsRow}>
          <InfoRow icon="people-outline" label="Vagas" value={`${event.slots} no total`} />
          <SlotsBadge left={view.slotsLeft} total={event.slots} />
        </View>
        <Button
          title="Ver restaurante"
          variant="secondary"
          size="sm"
          iconRight="chevron-forward"
          onPress={() => router.push(`/restaurant/${restaurant.id}`)}
        />
      </Card>

      {event.note && (
        <View style={styles.note}>
          <Icon name="chatbubble-ellipses-outline" size={18} color="primary" />
          <AppText style={[styles.flex, styles.noteText]}>“{event.note}”</AppText>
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
          icon="diamond-outline"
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
      icon="heart-outline"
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
      icon="chatbubbles-outline"
      size="lg"
      disabled={!chatId}
      onPress={() => chatId && requireAccess('chat', () => router.push(`/chat/${chatId}`))}
      fullWidth
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flexShrink: { flexShrink: 1 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { letterSpacing: 2.2 },
  titleBlock: { gap: spacing.xs },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flexShrink: 1, fontSize: 36, lineHeight: 43 },
  restaurantLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  restaurantName: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 27, flexShrink: 1 },
  bar: { width: 1, height: 18, backgroundColor: colors.borderStrong },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  dateText: { fontSize: 17, lineHeight: 23 },
  gallery: { gap: spacing.sm },
  thumb: {
    width: 84,
    height: 120,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  thumbActive: { borderColor: colors.primary, borderWidth: 1.5 },
  bio: { marginTop: spacing.xs, fontFamily: fonts.serifItalic, fontSize: 17, lineHeight: 25 },
  noteText: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 23 },
  block: { gap: spacing.md },
  restaurant: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  slotsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
  },
  footerCol: { gap: spacing.sm, alignItems: 'center' },
});
