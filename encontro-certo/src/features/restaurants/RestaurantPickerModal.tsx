import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Icon, TextField } from '@/components/ui';
import { colors, maxContentWidth, spacing } from '@/theme';

import { useRestaurants } from './hooks';
import { RestaurantCard } from './RestaurantCard';

interface RestaurantPickerModalProps {
  visible: boolean;
  selectedId: string | null;
  onSelect: (restaurantId: string) => void;
  onClose: () => void;
}

/** Seleção de restaurante a partir da lista pré-cadastrada. */
export function RestaurantPickerModal({ visible, selectedId, onSelect, onClose }: RestaurantPickerModalProps) {
  const [query, setQuery] = useState('');
  const items = useRestaurants(query);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <AppText variant="title" color="primary">
            Escolha o restaurante
          </AppText>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={onClose} hitSlop={12}>
            <Icon name="close" size={26} color="primary" />
          </Pressable>
        </View>
        <View style={styles.search}>
          <TextField
            leftIcon="search-outline"
            placeholder="Buscar por nome, culinária ou bairro"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
        </View>
        <FlatList
          data={items}
          keyExtractor={(item) => item.restaurant.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          renderItem={({ item }) => (
            <RestaurantCard
              restaurant={item.restaurant}
              selected={item.restaurant.id === selectedId}
              onPress={() => {
                onSelect(item.restaurant.id);
                onClose();
              }}
            />
          )}
          ListEmptyComponent={
            <AppText color="textMuted" align="center" style={{ marginTop: spacing.xl }}>
              Nenhum restaurante encontrado.
            </AppText>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
  search: { paddingHorizontal: spacing.lg, width: '100%', maxWidth: maxContentWidth, alignSelf: 'center' },
  list: {
    padding: spacing.lg,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
});
