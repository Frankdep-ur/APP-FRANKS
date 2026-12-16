import { useLocalSearchParams, useRouter } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';

import { PhotoCarousel } from '@/components/media';
import { AppText, Button, Card, EmptyState, GoldDivider, Icon, InfoRow, Screen, SectionHeader } from '@/components/ui';
import { useCurrentUser, useGate } from '@/features/auth';
import { EventListItem, useRestaurantEvents } from '@/features/events';
import {
  RestaurantCover,
  instagramUrl,
  mapsUrl,
  priceLabel,
  restaurantPhotos,
  useRestaurant,
} from '@/features/restaurants';
import { colors, fonts, spacing } from '@/theme';

export default function RestaurantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const { requireAccess } = useGate();
  const restaurant = useRestaurant(id);
  const events = useRestaurantEvents(id);

  if (!restaurant) {
    return (
      <Screen edges={[]}>
        <EmptyState icon="restaurant-outline" title="Restaurante não encontrado" actionLabel="Voltar" onAction={() => router.back()} />
      </Screen>
    );
  }

  // Visitantes e homens veem o atalho; o bloqueio de cadastro acontece no toque.
  const canOfferCreate = user?.gender !== 'female';
  const photos = restaurantPhotos(restaurant);
  const open = (url: string) => Linking.openURL(url).catch(() => undefined);

  return (
    <Screen
      scroll
      edges={[]}
      footer={
        canOfferCreate ? (
          <Button
            testID="restaurant-create-event"
            title="Criar encontro aqui"
            icon="diamond-outline"
            size="lg"
            onPress={() =>
              requireAccess('create_event', () =>
                router.navigate({ pathname: '/create', params: { restaurantId: restaurant.id } }),
              )
            }
            fullWidth
          />
        ) : undefined
      }>
      {photos.length > 0 ? (
        <View style={styles.gallery}>
          <PhotoCarousel
            photos={photos}
            height={360}
            accessibilityLabel={`Fotos do ${restaurant.name}`}
            overlay={
              <View style={styles.overlay}>
                <Icon name="location" size={12} color="primary" />
                <AppText variant="label" color="text" style={styles.overlayText}>
                  {restaurant.neighborhood}
                </AppText>
              </View>
            }
          />
          {restaurant.instagram && (
            <AppText variant="caption" color="textSubtle" align="right">
              Fotos: @{restaurant.instagram}
            </AppText>
          )}
        </View>
      ) : (
        <RestaurantCover restaurant={restaurant} wide height={200} />
      )}

      <View style={styles.titleBlock}>
        <AppText variant="label" color="textSubtle" align="center">
          Seleção Encontro Certo
        </AppText>
        <AppText variant="display" color="primary" align="center">
          {restaurant.name}
        </AppText>
        <View style={styles.meta}>
          <AppText color="textMuted">{restaurant.cuisine}</AppText>
          <View style={styles.dot} />
          <AppText color="textMuted">{priceLabel(restaurant.priceLevel)}</AppText>
        </View>
      </View>

      <GoldDivider />

      <AppText color="textMuted" align="center" style={styles.description}>
        {restaurant.description}
      </AppText>

      <Card style={styles.block}>
        <InfoRow
          icon="location-outline"
          label="Endereço · como chegar"
          value={restaurant.address}
          onPress={() => open(mapsUrl(restaurant))}
        />
        <InfoRow icon="business-outline" label="Cidade" value={restaurant.city} />
        {restaurant.instagram && (
          <InfoRow
            icon="logo-instagram"
            label="Instagram"
            value={`@${restaurant.instagram}`}
            onPress={() => open(instagramUrl(restaurant.instagram!))}
          />
        )}
      </Card>

      <View style={styles.block}>
        <SectionHeader
          title="Encontros marcados aqui"
          subtitle={events.length ? `${events.length} próximo(s)` : 'Nenhum encontro agendado ainda'}
        />
        {events.map((view) => (
          <EventListItem key={view.event.id} view={view} showHost onPress={() => router.push(`/event/${view.event.id}`)} />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titleBlock: { gap: spacing.xs, alignItems: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.primaryDark },
  description: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 24 },
  block: { gap: spacing.md },
  gallery: { gap: spacing.xs },
  overlay: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  overlayText: { letterSpacing: 2.4 },
});
