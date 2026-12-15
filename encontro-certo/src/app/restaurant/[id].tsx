import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, EmptyState, Icon, InfoRow, Screen, SectionHeader } from '@/components/ui';
import { useCurrentUser, useGate } from '@/features/auth';
import { EventListItem, useRestaurantEvents } from '@/features/events';
import { RestaurantCover, priceLabel, useRestaurant } from '@/features/restaurants';
import { spacing } from '@/theme';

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
            icon="add-circle"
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
      <RestaurantCover restaurant={restaurant} wide height={180} />

      <View style={styles.titleBlock}>
        <AppText variant="display">{restaurant.name}</AppText>
        <View style={styles.meta}>
          <Icon name="star" size={16} color="accent" />
          <AppText variant="bodyStrong">{restaurant.rating.toFixed(1)}</AppText>
          <AppText color="textMuted">
            · {restaurant.cuisine} · {priceLabel(restaurant.priceLevel)}
          </AppText>
        </View>
      </View>

      <AppText color="textMuted">{restaurant.description}</AppText>

      <Card style={styles.block}>
        <InfoRow icon="location" label="Endereço" value={`${restaurant.address} · ${restaurant.neighborhood}`} />
        <InfoRow icon="business" label="Cidade" value={restaurant.city} />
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
  titleBlock: { gap: spacing.xs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  block: { gap: spacing.md },
});
