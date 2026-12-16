import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, Icon, toIconName, type IconName } from '@/components/ui';
import type { Restaurant } from '@/domain/types';
import { colors, gradients, radius, spacing } from '@/theme';

import { restaurantCoverPhoto } from './photos';

interface RestaurantCoverProps {
  restaurant: Restaurant;
  size?: number;
  /** Ocupa a largura toda (capa grande). */
  wide?: boolean;
  height?: number;
  /** Mostra "bairro" sobre a capa grande. */
  caption?: boolean;
}

/** Usa a versão em traço do ícone (visual de linha fina dourada), quando existir. */
function lineIcon(name: string): IconName {
  const outline = `${name}-outline`;
  return outline in Ionicons.glyphMap ? (outline as IconName) : toIconName(name);
}

/**
 * Capa do restaurante: a foto principal da casa com moldura dourada. Sem foto,
 * cai para um emblema dourado da culinária sobre fundo navy.
 */
export function RestaurantCover({ restaurant, size = 56, wide = false, height = 180, caption = true }: RestaurantCoverProps) {
  const photo = restaurantCoverPhoto(restaurant);
  const icon = lineIcon(restaurant.icon);

  if (wide) {
    return (
      <View style={[styles.cover, styles.wide, { height }]}>
        {photo ? (
          <>
            <Image
              source={photo}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={200}
              accessibilityLabel={`Foto do ${restaurant.name}`}
            />
            <View style={styles.shade} pointerEvents="none" />
          </>
        ) : (
          <View style={styles.wideRing}>
            <View style={styles.wideInner}>
              <Icon name={icon} size={34} color="primary" />
            </View>
          </View>
        )}
        {caption && (
          <View style={[styles.caption, photo ? styles.captionOnPhoto : null]}>
            <Icon name="location" size={12} color="primary" />
            <AppText variant="label" color="text" style={styles.captionText}>
              {restaurant.neighborhood}
            </AppText>
          </View>
        )}
      </View>
    );
  }

  const ring = size + 8;
  return (
    <View style={[styles.ring, { width: ring, height: ring, borderRadius: ring / 2 }]}>
      <View style={[styles.cover, styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
        {photo ? (
          <Image
            source={photo}
            style={{ width: size, height: size }}
            contentFit="cover"
            transition={150}
            accessibilityLabel={`Foto do ${restaurant.name}`}
          />
        ) : (
          <Icon name={icon} size={size * 0.42} color="primary" />
        )}
      </View>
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
  },
  circle: { borderWidth: 0 },
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  wide: {
    width: '100%',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  shade: { ...StyleSheet.absoluteFill, backgroundImage: gradients.photoBottom },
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
  caption: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  captionOnPhoto: { position: 'absolute', left: spacing.md, bottom: spacing.md },
  captionText: { letterSpacing: 2.4 },
});
