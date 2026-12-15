import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { AppText, Icon, toIconName, type IconName } from '@/components/ui';
import type { Restaurant } from '@/domain/types';
import { colors, gradients, radius, spacing } from '@/theme';

interface RestaurantCoverProps {
  restaurant: Restaurant;
  size?: number;
  /** Ocupa a largura toda (capa grande). */
  wide?: boolean;
  height?: number;
}

/** Usa a versão em traço do ícone (visual de linha fina dourada), quando existir. */
function lineIcon(name: string): IconName {
  const outline = `${name}-outline`;
  return outline in Ionicons.glyphMap ? (outline as IconName) : toIconName(name);
}

/**
 * Capa do restaurante: fundo navy profundo com emblema dourado da culinária,
 * sem depender de imagens remotas.
 */
export function RestaurantCover({ restaurant, size = 56, wide = false, height = 180 }: RestaurantCoverProps) {
  const icon = lineIcon(restaurant.icon);
  if (wide) {
    return (
      <View style={[styles.cover, styles.wide, { height }]}>
        <View style={styles.wideRing}>
          <View style={styles.wideInner}>
            <Icon name={icon} size={34} color="primary" />
          </View>
        </View>
        <AppText variant="label" color="primaryLight" style={styles.wideCaption}>
          {restaurant.neighborhood} · {restaurant.city}
        </AppText>
      </View>
    );
  }
  return (
    <View style={[styles.cover, { width: size, height: size, borderRadius: size / 2 }]}>
      <Icon name={icon} size={size * 0.42} color="primary" />
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.surface,
    backgroundImage: gradients.cover,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  wide: { width: '100%', borderRadius: radius.lg, borderColor: colors.border, gap: spacing.md },
  wideRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wideInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wideCaption: { letterSpacing: 2.4 },
});
