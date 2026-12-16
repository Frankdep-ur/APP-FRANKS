import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Wordmark } from '@/components/brand';
import { AppText, Chip, EmptyState, GoldDivider, Icon } from '@/components/ui';
import { PILOT_CITY } from '@/config';
import { RequirementsBanner, useCurrentUser, useGate } from '@/features/auth';
import { useUnreadChatsCount } from '@/features/chat';
import { EventCard, FEED_FILTERS, useFeedEvents, type FeedFilter } from '@/features/events';
import { usePendingReceivedCount } from '@/features/requests';
import { colors, fonts, maxContentWidth, spacing } from '@/theme';
import { firstName } from '@/utils/text';

function greetingFor(hour: number): string {
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

/** Feed de encontros: visível para todos (inclusive sem cadastro/fotos). */
export default function FeedScreen() {
  const router = useRouter();
  const user = useCurrentUser();
  const { requireAccess } = useGate();
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [greeting] = useState(() => greetingFor(new Date().getHours()));
  const events = useFeedEvents(filter);
  const alerts = usePendingReceivedCount() + useUnreadChatsCount();

  const subtitle =
    user?.gender === 'male'
      ? 'Veja os jantares marcados — ou reserve a sua mesa.'
      : user
        ? 'Sua próxima experiência espera por você.'
        : 'Descubra encontros exclusivos nos melhores restaurantes da cidade.';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={events}
        keyExtractor={(item) => item.event.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.topRow}>
              <Wordmark />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={alerts > 0 ? `Atividade, ${alerts} novidade(s)` : 'Atividade'}
                onPress={() => router.push('/activity')}
                hitSlop={8}
                style={({ pressed }) => [styles.bell, pressed && styles.pressed]}>
                <Icon name="notifications-outline" size={22} color="primary" />
                {alerts > 0 && <View style={styles.bellDot} />}
              </Pressable>
            </View>

            <View style={styles.greeting}>
              <View style={styles.city}>
                <Icon name="location" size={12} color="primary" />
                <AppText variant="label" color="textSubtle">
                  {PILOT_CITY}
                </AppText>
              </View>
              <AppText color="primary" style={styles.greetingTitle}>
                {greeting}
                {user ? `, ${firstName(user.name)}` : ''}
              </AppText>
              <AppText color="textMuted">{subtitle}</AppText>
            </View>

            <GoldDivider />

            <RequirementsBanner action={user?.gender === 'male' ? 'create_event' : 'send_interest'} />

            <View style={styles.sectionRow}>
              <AppText variant="subtitle" accessibilityRole="header">
                Encontros em destaque
              </AppText>
              <AppText variant="caption" color="primary">
                {events.length} {events.length === 1 ? 'disponível' : 'disponíveis'}
              </AppText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
              {FEED_FILTERS.map((f) => (
                <Chip key={f.value} label={f.label} selected={filter === f.value} onPress={() => setFilter(f.value)} />
              ))}
            </ScrollView>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: spacing.xl }} />}
        renderItem={({ item }) => (
          <EventCard
            view={item}
            viewerGender={user?.gender}
            onOpen={() => router.push(`/event/${item.event.id}`)}
            onInterest={() => requireAccess('send_interest', () => router.push(`/interest/${item.event.id}`))}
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
        ListFooterComponent={
          events.length > 0 ? (
            <View style={styles.footer}>
              <GoldDivider />
              <AppText variant="caption" color="textSubtle" align="center">
                Convites exclusivos para membros verificados
              </AppText>
            </View>
          ) : undefined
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
  header: { gap: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.background,
  },
  pressed: { opacity: 0.7 },
  greeting: { gap: spacing.xs },
  city: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  greetingTitle: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 32 },
  sectionRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: spacing.md },
  filters: { gap: spacing.sm },
  footer: { gap: spacing.md, paddingTop: spacing.xl },
});
