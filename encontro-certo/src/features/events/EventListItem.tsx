import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Card, Icon } from '@/components/ui';
import { RestaurantCover } from '@/features/restaurants/RestaurantCover';
import { fonts, spacing } from '@/theme';
import { formatShortDate, formatTime } from '@/utils/date';

import type { EventView } from './selectors';
import { SlotsBadge } from './SlotsBadge';

interface EventListItemProps {
  view: EventView;
  onPress?: () => void;
  /** Mostra o anfitrião (foto e nome) em vez da capa do restaurante. */
  showHost?: boolean;
}

/**
 * Versão compacta do encontro: foto com anel dourado, nome em cima,
 * restaurante em dourado embaixo, data • hora e vagas.
 */
export function EventListItem({ view, onPress, showHost = false }: EventListItemProps) {
  const { event, host, restaurant } = view;
  return (
    <Card onPress={onPress} style={styles.card} accessibilityLabel={`${host.name}, ${restaurant.name}`}>
      {showHost ? (
        <Avatar uri={host.photos[0]} name={host.name} size={64} ring />
      ) : (
        <RestaurantCover restaurant={restaurant} size={64} />
      )}
      <View style={styles.body}>
        {showHost && (
          <AppText style={styles.name} numberOfLines={1}>
            {host.name}, {host.age}
          </AppText>
        )}
        <AppText color="primary" style={styles.restaurant} numberOfLines={1}>
          {restaurant.name}
        </AppText>
        <View style={styles.metaRow}>
          <AppText variant="caption" color="textMuted">
            {formatShortDate(event.startsAt)} • {formatTime(event.startsAt)}
          </AppText>
          <SlotsBadge left={view.slotsLeft} total={event.slots} />
        </View>
      </View>
      {onPress && <Icon name="chevron-forward" size={20} color="primary" />}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  body: { flex: 1, gap: 3 },
  name: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 23 },
  restaurant: { fontFamily: fonts.serifSemiBold, fontSize: 20, lineHeight: 25 },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm, marginTop: 2 },
});
