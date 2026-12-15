import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, EmptyState, GoldDivider, Icon, InfoRow, Screen, SectionHeader } from '@/components/ui';
import { useCurrentUser, useGate } from '@/features/auth';
import { EventListItem, useRestaurantEvents } from '@/features/events';
import { RestaurantCover, priceLabel, useRestaurant } from '@/features/restaurants';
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
      <RestaurantCover restaurant={restaurant} wide height={200} />

      <View style={styles.titleBlock}>
        <AppText variant="label" color="textSubtle" align="center">
          Restaurante parceiro
        </AppText>
        <AppText variant="display" color="primary" align="center">
          {restaurant.name}
        </AppText>
        <View style={styles.meta}>
          <Icon name="star" size={14} color="primary" />
          <AppText variant="bodyStrong" color="primary">
            {restaurant.rating.toFixed(1)}
          </AppText>
          <View style={styles.dot} />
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
        <InfoRow icon="location-outline" label="Endereço" value={`${restaurant.address} · ${restaurant.neighborhood}`} />
        <InfoRow icon="business-outline" label="Cidade" value={restaurant.city} />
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
});
