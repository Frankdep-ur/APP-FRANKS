import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Card, Icon } from '@/components/ui';
import type { Restaurant } from '@/domain/types';
import { colors, spacing } from '@/theme';

import { priceLabel, restaurantSubtitle } from './format';
import { RestaurantCover } from './RestaurantCover';

interface RestaurantCardProps {
  restaurant: Restaurant;
  upcomingCount?: number;
  onPress?: () => void;
  selected?: boolean;
}

export function RestaurantCard({ restaurant, upcomingCount, onPress, selected }: RestaurantCardProps) {
  return (
    <Card onPress={onPress} style={[styles.card, selected && styles.selected]} accessibilityLabel={restaurant.name}>
      <RestaurantCover restaurant={restaurant} size={64} />
      <View style={styles.body}>
        <AppText variant="subtitle" numberOfLines={1}>
          {restaurant.name}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {restaurantSubtitle(restaurant)}
        </AppText>
        <View style={styles.meta}>
          <Icon name="star" size={13} color="accent" />
          <AppText variant="caption" color="text" style={styles.bold}>
            {restaurant.rating.toFixed(1)}
          </AppText>
          <AppText variant="caption" color="textMuted">
            · {priceLabel(restaurant.priceLevel)}
          </AppText>
          {upcomingCount !== undefined && upcomingCount > 0 && (
            <View style={styles.badge}>
              <Badge label={`${upcomingCount} ${upcomingCount === 1 ? 'encontro' : 'encontros'}`} tone="primary" />
            </View>
          )}
        </View>
      </View>
      {selected !== undefined ? (
        <Icon name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? 'primary' : 'textSubtle'} />
      ) : (
        <Icon name="chevron-forward" size={18} color="textSubtle" />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  selected: { borderColor: colors.primary, borderWidth: 1.5 },
  body: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  badge: { marginLeft: spacing.xs },
  bold: { fontWeight: '700' },
});
