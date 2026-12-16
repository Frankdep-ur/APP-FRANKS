import { Pressable, StyleSheet, View } from 'react-native';

import { PhotoCarousel } from '@/components/media';
import { AppText, Badge, Button, Card, GoldDivider, Icon } from '@/components/ui';
import type { Gender } from '@/domain/types';
import { RequestStatusBadge } from '@/features/requests/RequestStatusBadge';
import { restaurantSubtitle } from '@/features/restaurants/format';
import { RestaurantCover } from '@/features/restaurants/RestaurantCover';
import { colors, fonts, radius, spacing } from '@/theme';
import { formatShortDate, formatTime, formatWeekday } from '@/utils/date';

import type { EventView } from './selectors';
import { SlotsBadge } from './SlotsBadge';

interface EventCardProps {
  view: EventView;
  /** Gênero de quem está vendo (undefined = visitante). */
  viewerGender?: Gender;
  onOpen: () => void;
  onInterest: () => void;
}

/**
 * Card do feed em estilo convite: fotos do anfitrião, nome em dourado,
 * restaurante logo abaixo, data/horário e vagas restantes.
 */
export function EventCard({ view, viewerGender, onOpen, onInterest }: EventCardProps) {
  const { event, host, restaurant, slotsLeft, isHost, myRequest } = view;
  const canShowInterestButton = !isHost && viewerGender !== 'male' && !myRequest;

  return (
    <Card padded={false} highlight style={styles.card} testID={`event-card-${event.id}`}>
      <View style={styles.photoFrame}>
        <PhotoCarousel
          photos={host.photos}
          height={360}
          accessibilityLabel={`Fotos de ${host.name}`}
          overlay={
            <View style={styles.location}>
              <Icon name="location" size={13} color="primary" />
              <AppText variant="label" color="text" style={styles.locationText} numberOfLines={1}>
                {restaurant.neighborhood} · Exclusivo
              </AppText>
            </View>
          }
        />
      </View>

      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`Ver encontro com ${host.name} no ${restaurant.name}`}
        style={styles.body}>
        <View style={styles.nameRow}>
          <AppText variant="display" color="primary" numberOfLines={1} style={styles.name}>
            {host.name}, {host.age}
          </AppText>
          {host.phoneVerified && <Icon name="checkmark-circle" size={22} color="primary" />}
        </View>
        {host.bio && (
          <AppText color="textMuted" align="center" numberOfLines={2} style={styles.bio}>
            “{host.bio}”
          </AppText>
        )}

        <GoldDivider style={styles.divider} />

        <View style={styles.restaurantRow}>
          <RestaurantCover restaurant={restaurant} size={52} />
          <View style={styles.restaurantText}>
            <AppText variant="title" numberOfLines={1}>
              {restaurant.name}
            </AppText>
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {restaurantSubtitle(restaurant)}
            </AppText>
          </View>
        </View>

        <View style={styles.whenBox}>
          <View style={styles.whenCol}>
            <Icon name="calendar-outline" size={22} color="primary" />
            <View style={styles.whenTexts}>
              <AppText variant="label" color="primary">
                Data
              </AppText>
              <AppText style={styles.whenValue} numberOfLines={1}>
                {formatShortDate(event.startsAt)}
              </AppText>
              <AppText variant="caption" color="textMuted">
                {formatWeekday(event.startsAt)}
              </AppText>
            </View>
          </View>
          <View style={styles.whenSeparator} />
          <View style={styles.whenCol}>
            <Icon name="time-outline" size={22} color="primary" />
            <View style={styles.whenTexts}>
              <AppText variant="label" color="primary">
                Horário
              </AppText>
              <AppText style={styles.whenValue}>{formatTime(event.startsAt)}</AppText>
              <AppText variant="caption" color="textMuted">
                {event.slots} {event.slots === 1 ? 'lugar' : 'lugares'}
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.badges}>
          <SlotsBadge left={slotsLeft} total={event.slots} />
          {isHost && <Badge label={`Seu encontro · ${view.pendingCount} pendente(s)`} tone="info" icon="person-outline" />}
          {myRequest && <RequestStatusBadge status={myRequest.status} />}
        </View>
      </Pressable>

      {canShowInterestButton && (
        <View style={styles.actions}>
          <Button
            testID={`interest-button-${event.id}`}
            title={slotsLeft === 0 ? 'Vagas esgotadas' : 'Tenho interesse'}
            icon="heart-outline"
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
  photoFrame: { padding: spacing.sm, paddingBottom: 0 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { letterSpacing: 2 },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  name: { flexShrink: 1 },
  bio: { fontFamily: fonts.serifItalic, marginTop: -spacing.xs },
  divider: { marginVertical: spacing.xxs },
  restaurantRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.xs },
  restaurantText: { flex: 1, gap: 2 },
  whenBox: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
  },
  whenCol: { flex: 1, flexDirection: 'row', gap: spacing.sm },
  whenTexts: { flex: 1, gap: 2 },
  whenValue: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 23, color: colors.text },
  whenSeparator: { width: 1, backgroundColor: colors.border, marginHorizontal: spacing.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  actions: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
});
