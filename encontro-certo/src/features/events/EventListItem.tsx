import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Card, Icon } from '@/components/ui';
import { RestaurantCover } from '@/features/restaurants/RestaurantCover';
import { spacing } from '@/theme';
import { formatEventDateTime } from '@/utils/date';

import type { EventView } from './selectors';
import { SlotsBadge } from './SlotsBadge';

interface EventListItemProps {
  view: EventView;
  onPress?: () => void;
  /** Mostra o anfitrião (avatar) em vez da capa do restaurante. */
  showHost?: boolean;
}

/** Versão compacta do encontro (listas em restaurante, perfil, atividade). */
export function EventListItem({ view, onPress, showHost = false }: EventListItemProps) {
  const { event, host, restaurant } = view;
  return (
    <Card onPress={onPress} style={styles.card}>
      {showHost ? (
        <Avatar uri={host.photos[0]} name={host.name} size={52} />
      ) : (
        <RestaurantCover restaurant={restaurant} size={52} />
      )}
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {showHost ? `${host.name}, ${host.age}` : restaurant.name}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {showHost ? restaurant.name + ' · ' : ''}
          {formatEventDateTime(event.startsAt)}
        </AppText>
        <SlotsBadge left={view.slotsLeft} total={event.slots} />
      </View>
      {onPress && <Icon name="chevron-forward" size={18} color="textSubtle" />}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  body: { flex: 1, gap: 4 },
});
