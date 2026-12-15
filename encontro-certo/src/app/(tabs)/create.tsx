import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { showToast } from '@/components/feedback';
import { AppText, Button, Card, EmptyState, Icon, Screen, Stepper, TabHeader, TextField } from '@/components/ui';
import { MAX_EVENT_SLOTS, MAX_NOTE_LENGTH, MIN_EVENT_SLOTS, validateEventStart } from '@/domain/rules';
import { RequirementsBanner, useCurrentUser, useGate, useRequirements } from '@/features/auth';
import { DateSelector, TimeSelector, isTimeAvailable } from '@/features/events';
import {
  RestaurantCover,
  RestaurantPickerModal,
  restaurantSubtitle,
  useRestaurant,
} from '@/features/restaurants';
import { eventService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors, radius, spacing } from '@/theme';
import { combineDateAndTime, formatEventDateTime } from '@/utils/date';

/** Criação de encontro (homem): restaurante + data + hora + vagas. */
export default function CreateEventScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ restaurantId?: string }>();
  const user = useCurrentUser();
  const status = useRequirements();
  const { requireAccess } = useGate();

  const [restaurantId, setRestaurantId] = useState<string | null>(params.restaurantId ?? null);
  const [day, setDay] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [slots, setSlots] = useState(2);
  const [note, setNote] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const restaurant = useRestaurant(restaurantId ?? undefined);

  // Vindo de "Criar encontro aqui" na tela do restaurante (a aba fica montada,
  // então o parâmetro pode mudar depois do primeiro render).
  const [lastParam, setLastParam] = useState(params.restaurantId);
  if (params.restaurantId !== lastParam) {
    setLastParam(params.restaurantId);
    if (params.restaurantId) setRestaurantId(params.restaurantId);
  }

  if (user?.gender === 'female') {
    return (
      <Screen>
        <TabHeader title="Criar encontro" />
        <EmptyState
          icon="sparkles"
          title="Os encontros são criados pelos homens"
          description="Explore o feed, veja os restaurantes e confirme interesse nos jantares que combinam com você."
          actionLabel="Ver encontros"
          onAction={() => router.navigate('/')}
        />
      </Screen>
    );
  }

  const startsAt = day && time ? combineDateAndTime(day, time) : null;
  const timeStillValid = day && time ? isTimeAvailable(day, time) : false;
  const formComplete = Boolean(restaurant && startsAt && timeStillValid);

  const selectDay = (d: Date) => {
    setDay(d);
    if (time && !isTimeAvailable(d, time)) setTime(null);
    setError(null);
  };

  const publish = () => {
    setError(null);
    requireAccess('create_event', async () => {
      if (!restaurant) return setError('Escolha um restaurante.');
      if (!startsAt) return setError('Escolha a data e o horário.');
      const valid = validateEventStart(startsAt);
      if (!valid.ok) return setError(valid.error!);

      setSubmitting(true);
      try {
        const event = await eventService.create({
          restaurantId: restaurant.id,
          startsAt: startsAt.toISOString(),
          slots,
          note: note.trim() || undefined,
        });
        showToast({ title: 'Encontro publicado!', message: 'Ele já aparece no feed.', tone: 'success' });
        setDay(null);
        setTime(null);
        setNote('');
        setSlots(2);
        setRestaurantId(null);
        router.setParams({ restaurantId: undefined });
        router.push(`/event/${event.id}`);
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setSubmitting(false);
      }
    });
  };

  return (
    <Screen
      scroll
      keyboardAware
      footer={
        <Button
          testID="publish-event"
          title={status.isComplete ? 'Publicar encontro' : 'Publicar (complete o perfil)'}
          icon={status.isComplete ? 'paper-plane' : 'lock-closed'}
          onPress={publish}
          loading={submitting}
          disabled={status.isComplete && !formComplete}
          fullWidth
          size="lg"
        />
      }>
      <TabHeader title="Criar encontro" subtitle="Escolha onde e quando. As interessadas aparecem para você aprovar." />
      <RequirementsBanner action="create_event" />

      <Section number={1} title="Restaurante">
        <Pressable
          testID="restaurant-field"
          accessibilityRole="button"
          onPress={() => setPickerOpen(true)}
          style={({ pressed }) => [styles.field, pressed && { opacity: 0.8 }]}>
          {restaurant ? (
            <>
              <RestaurantCover restaurant={restaurant} size={48} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{restaurant.name}</AppText>
                <AppText variant="caption" color="textMuted">
                  {restaurantSubtitle(restaurant)}
                </AppText>
              </View>
              <AppText variant="caption" color="primary" style={styles.bold}>
                Trocar
              </AppText>
            </>
          ) : (
            <>
              <View style={styles.placeholderIcon}>
                <Icon name="restaurant" size={22} color="primary" />
              </View>
              <AppText color="textMuted" style={styles.flex}>
                Selecionar da lista de restaurantes
              </AppText>
              <Icon name="chevron-forward" size={18} color="textSubtle" />
            </>
          )}
        </Pressable>
      </Section>

      <Section number={2} title="Data">
        <DateSelector value={day} onChange={selectDay} />
      </Section>

      <Section number={3} title="Horário">
        {!day && (
          <AppText variant="caption" color="textMuted">
            Escolha a data primeiro.
          </AppText>
        )}
        <TimeSelector day={day} value={time} onChange={(t) => { setTime(t); setError(null); }} />
      </Section>

      <Section number={4} title="Vagas">
        <AppText variant="caption" color="textMuted">
          Quantas pessoas você pode aceitar neste encontro.
        </AppText>
        <Stepper
          value={slots}
          min={MIN_EVENT_SLOTS}
          max={MAX_EVENT_SLOTS}
          onChange={setSlots}
          format={(n) => `${n} ${n === 1 ? 'vaga' : 'vagas'}`}
        />
      </Section>

      <Section number={5} title="Recado (opcional)">
        <TextField
          placeholder="Ex.: Jantar tranquilo, eu reservo a mesa."
          value={note}
          onChangeText={setNote}
          maxLength={MAX_NOTE_LENGTH}
          multiline
          hint={`${note.length}/${MAX_NOTE_LENGTH}`}
        />
      </Section>

      {restaurant && startsAt && timeStillValid && (
        <Card style={styles.summary}>
          <AppText variant="label" color="primaryDark">
            Resumo
          </AppText>
          <AppText variant="bodyStrong">
            {restaurant.name} · {formatEventDateTime(startsAt)}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {slots} {slots === 1 ? 'vaga' : 'vagas'} · {restaurantSubtitle(restaurant)}
          </AppText>
        </Card>
      )}

      {error && (
        <View style={styles.error}>
          <Icon name="alert-circle" size={18} color="danger" />
          <AppText color="danger" style={styles.flex}>
            {error}
          </AppText>
        </View>
      )}

      <RestaurantPickerModal
        visible={pickerOpen}
        selectedId={restaurantId}
        onSelect={(id) => {
          setRestaurantId(id);
          setError(null);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </Screen>
  );
}

function Section({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitle}>
        <View style={styles.number}>
          <AppText variant="caption" color="textOnPrimary" style={styles.bold}>
            {number}
          </AppText>
        </View>
        <AppText variant="subtitle">{title}</AppText>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  section: { gap: spacing.sm },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  number: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  placeholderIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: { gap: spacing.xs, backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  error: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
});
