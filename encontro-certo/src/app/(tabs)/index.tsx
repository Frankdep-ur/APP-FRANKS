import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Chip, EmptyState, TabHeader } from '@/components/ui';
import { RequirementsBanner, useCurrentUser, useGate } from '@/features/auth';
import { EventCard, FEED_FILTERS, useFeedEvents, type FeedFilter } from '@/features/events';
import { colors, maxContentWidth, spacing } from '@/theme';

/** Feed de encontros: visível para todos (inclusive sem cadastro/fotos). */
export default function FeedScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const { requireAccess } = useGate();
  const [filter, setFilter] = useState<FeedFilter>('all');
  const events = useFeedEvents(filter);

  const subtitle =
    user?.gender === 'male'
      ? 'Veja os jantares marcados — ou crie o seu.'
      : 'Escolha um jantar e confirme seu interesse.';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={events}
        keyExtractor={(item) => item.event.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <TabHeader title="Encontro Certo" subtitle={subtitle} />
            <RequirementsBanner action={user?.gender === 'male' ? 'create_event' : 'send_interest'} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
              {FEED_FILTERS.map((f) => (
                <Chip key={f.value} label={f.label} selected={filter === f.value} onPress={() => setFilter(f.value)} />
              ))}
            </ScrollView>
            <AppText variant="caption" color="textMuted">
              {events.length} {events.length === 1 ? 'encontro disponível' : 'encontros disponíveis'}
            </AppText>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: spacing.lg }} />}
        renderItem={({ item }) => (
          <EventCard
            view={item}
            viewerGender={user?.gender}
            onOpen={() => router.push(`/event/${item.event.id}`)}
            onInterest={() =>
              requireAccess('send_interest', () => router.push(`/interest/${item.event.id}`))
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-clear-outline"
            title="Nenhum encontro neste período"
            description="Tente outro filtro ou volte mais tarde."
            actionLabel={filter !== 'all' ? 'Ver todos' : undefined}
            onAction={() => setFilter('all')}
          />
        }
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
  filters: { gap: spacing.sm },
});
