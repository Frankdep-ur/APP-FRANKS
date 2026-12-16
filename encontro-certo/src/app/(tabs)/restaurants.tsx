import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, TabHeader, TextField } from '@/components/ui';
import { RestaurantCard, useRestaurants } from '@/features/restaurants';
import { PILOT_CITY } from '@/config';
import { colors, maxContentWidth, spacing } from '@/theme';

export default function RestaurantsScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const items = useRestaurants(query);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.restaurant.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <TabHeader title="Restaurantes" subtitle={`As casas selecionadas em ${PILOT_CITY}.`} />
            <TextField
              leftIcon="search-outline"
              placeholder="Buscar por nome, culinária ou bairro"
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
            />
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
        renderItem={({ item }) => (
          <RestaurantCard
            restaurant={item.restaurant}
            upcomingCount={item.upcomingCount}
            variant="feature"
            onPress={() => router.push(`/restaurant/${item.restaurant.id}`)}
          />
        )}
        ListEmptyComponent={<EmptyState icon="search" title="Nenhum restaurante encontrado" />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
  header: { gap: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.lg },
});
