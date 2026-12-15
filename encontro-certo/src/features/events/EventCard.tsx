import { Pressable, StyleSheet, View } from 'react-native';

import { PhotoCarousel } from '@/components/media';
import { AppText, Badge, Button, Card, Icon } from '@/components/ui';
import type { Gender } from '@/domain/types';
import { RequestStatusBadge } from '@/features/requests/RequestStatusBadge';
import { RestaurantCover } from '@/features/restaurants/RestaurantCover';
import { restaurantSubtitle } from '@/features/restaurants/format';
import { colors, spacing } from '@/theme';
import { formatEventDateTime } from '@/utils/date';

import type { EventView } from './selectors';
import { SlotsBadge } from './SlotsBadge';

interface EventCardProps {
  view: EventView;
  /** Gênero de quem está vendo (undefined = visitante). */
  viewerGender?: Gender;
  onOpen: () => void;
  onInterest: () => void;
}

/** Card do feed: fotos do anfitrião, restaurante, horário e vagas restantes. */
export function EventCard({ view, viewerGender, onOpen, onInterest }: EventCardProps) {
  const { event, host, restaurant, slotsLeft, isHost, myRequest } = view;
  const canShowInterestButton = !isHost && viewerGender !== 'male' && !myRequest;

  return (
    <Card padded={false} style={styles.card} testID={`event-card-${event.id}`}>
      <PhotoCarousel
        photos={host.photos}
        height={380}
        rounded={false}
        accessibilityLabel={`Fotos de ${host.name}`}
        overlay={
          <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={`Ver encontro com ${host.name}`}>
            <AppText variant="title" color="white">
              {host.name}, {host.age}
            </AppText>
            {host.bio && (
              <AppText variant="caption" color="white" numberOfLines={2} style={styles.bio}>
                {host.bio}
              </AppText>
            )}
          </Pressable>
        }
      />

      <Pressable onPress={onOpen} accessibilityRole="button" style={styles.body}>
        <View style={styles.restaurantRow}>
          <RestaurantCover restaurant={restaurant} size={44} />
          <View style={styles.flex}>
            <AppText variant="subtitle" numberOfLines={1}>
              {restaurant.name}
            </AppText>
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {restaurantSubtitle(restaurant)}
            </AppText>
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.when}>
            <Icon name="calendar" size={16} color="primary" />
            <AppText variant="bodyStrong">{formatEventDateTime(event.startsAt)}</AppText>
          </View>
          <SlotsBadge left={slotsLeft} total={event.slots} />
        </View>

        {isHost && <Badge label={`Seu encontro · ${view.pendingCount} pendente(s)`} tone="info" icon="person" />}
        {myRequest && <RequestStatusBadge status={myRequest.status} />}
      </Pressable>

      {canShowInterestButton && (
        <View style={styles.actions}>
          <Button
            testID={`interest-button-${event.id}`}
            title={slotsLeft === 0 ? 'Vagas esgotadas' : 'Tenho interesse'}
            icon="heart"
            disabled={slotsLeft === 0}
            onPress={onInterest}
            fullWidth
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  flex: { flex: 1 },
  bio: { marginTop: 4, opacity: 0.9 },
  body: { padding: spacing.lg, gap: spacing.md },
  restaurantRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
  when: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  actions: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
});
