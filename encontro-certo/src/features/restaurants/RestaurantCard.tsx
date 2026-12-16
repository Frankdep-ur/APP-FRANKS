import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Card, Icon } from '@/components/ui';
import type { Restaurant } from '@/domain/types';
import { colors, fonts, spacing } from '@/theme';

import { priceLabel, restaurantSubtitle } from './format';
import { RestaurantCover } from './RestaurantCover';

interface RestaurantCardProps {
  restaurant: Restaurant;
  upcomingCount?: number;
  onPress?: () => void;
  selected?: boolean;
  /** "feature": foto grande no topo (aba Restaurantes). "compact": linha com foto redonda (seletor). */
  variant?: 'feature' | 'compact';
}

export function RestaurantCard({ restaurant, upcomingCount, onPress, selected, variant = 'compact' }: RestaurantCardProps) {
  const encontros =
    upcomingCount !== undefined && upcomingCount > 0
      ? `${upcomingCount} ${upcomingCount === 1 ? 'encontro' : 'encontros'}`
      : null;

  if (variant === 'feature') {
    return (
      <Card onPress={onPress} style={styles.feature} accessibilityLabel={restaurant.name}>
        <View>
          <RestaurantCover restaurant={restaurant} wide height={210} />
          {encontros && (
            <View style={styles.featureBadge}>
              <Badge label={encontros} tone="dark" icon="heart" />
            </View>
          )}
        </View>
        <View style={styles.featureBody}>
          <View style={styles.flex}>
            <AppText color="primary" style={styles.featureName} numberOfLines={1}>
              {restaurant.name}
            </AppText>
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {restaurant.cuisine} · {priceLabel(restaurant.priceLevel)}
            </AppText>
          </View>
          <Icon name="chevron-forward" size={20} color="primary" />
        </View>
      </Card>
    );
  }

  return (
    <Card
      onPress={onPress}
      highlight={selected}
      style={[styles.card, selected && styles.selected]}
      accessibilityLabel={restaurant.name}>
      <RestaurantCover restaurant={restaurant} size={60} />
      <View style={styles.body}>
        <AppText color={selected ? 'primary' : 'text'} style={styles.name} numberOfLines={1}>
          {restaurant.name}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {restaurantSubtitle(restaurant)}
        </AppText>
        <View style={styles.meta}>
          <AppText variant="caption" color="primary" style={styles.price}>
            {priceLabel(restaurant.priceLevel)}
          </AppText>
          {encontros && (
            <View style={styles.badge}>
              <Badge label={encontros} tone="primary" />
            </View>
          )}
        </View>
      </View>
      {selected !== undefined ? (
        <Icon name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? 'primary' : 'textSubtle'} />
      ) : (
        <Icon name="chevron-forward" size={20} color="primary" />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  selected: { backgroundColor: colors.primarySoft },
  body: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.serifSemiBold, fontSize: 19, lineHeight: 24 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  badge: { marginLeft: spacing.xs },
  price: { fontFamily: fonts.sansSemiBold, letterSpacing: 1 },
  feature: { padding: spacing.sm, gap: spacing.sm },
  featureBadge: { position: 'absolute', top: spacing.md, right: spacing.md },
  featureBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xs,
  },
  featureName: { fontFamily: fonts.serifSemiBold, fontSize: 24, lineHeight: 30 },
});
