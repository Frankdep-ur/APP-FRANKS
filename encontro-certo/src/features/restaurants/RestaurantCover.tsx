import { StyleSheet, View } from 'react-native';

import { Icon, toIconName } from '@/components/ui';
import type { Restaurant } from '@/domain/types';
import { radius } from '@/theme';

interface RestaurantCoverProps {
  restaurant: Restaurant;
  size?: number;
  /** Ocupa a largura toda (capa grande). */
  wide?: boolean;
  height?: number;
}

/** Capa ilustrada do restaurante (cor + ícone da culinária), sem depender de imagens remotas. */
export function RestaurantCover({ restaurant, size = 56, wide = false, height = 160 }: RestaurantCoverProps) {
  const style = wide
    ? { width: '100%' as const, height, borderRadius: radius.lg }
    : { width: size, height: size, borderRadius: radius.md };
  return (
    <View style={[styles.cover, style, { backgroundColor: restaurant.coverColor }]}>
      <View style={[styles.glow, wide && styles.glowWide]} />
      <Icon name={toIconName(restaurant.icon)} size={wide ? 56 : size * 0.45} color="white" />
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  glow: {
    position: 'absolute',
    width: '120%',
    height: '120%',
    top: '-60%',
    right: '-60%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  glowWide: { width: 260, height: 260, top: -120, right: -60 },
});
