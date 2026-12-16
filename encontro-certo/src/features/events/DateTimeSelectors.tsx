import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui';
import { MAX_EVENT_DAYS_AHEAD, MIN_EVENT_LEAD_MINUTES } from '@/domain/rules';
import { spacing } from '@/theme';
import { addDays, combineDateAndTime, formatDateChip, isSameDay, startOfDay } from '@/utils/date';

/** Horários oferecidos para encontros (almoço, brunch e jantar). */
export const TIME_SLOTS = [
  '11:00', '11:30', '12:00', '12:30', '13:00',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00',
];

export function upcomingDays(now: Date = new Date()): Date[] {
  return Array.from({ length: MAX_EVENT_DAYS_AHEAD }, (_, i) => addDays(startOfDay(now), i));
}

export function isTimeAvailable(day: Date, time: string, now: Date = new Date()): boolean {
  const start = combineDateAndTime(day, time);
  return start.getTime() >= now.getTime() + MIN_EVENT_LEAD_MINUTES * 60_000;
}

interface DateSelectorProps {
  value: Date | null;
  onChange: (day: Date) => void;
}

export function DateSelector({ value, onChange }: DateSelectorProps) {
  const now = new Date();
  const days = upcomingDays(now).filter((day) => TIME_SLOTS.some((t) => isTimeAvailable(day, t, now)));
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {days.map((day) => {
        const { top, bottom } = formatDateChip(day, now);
        return (
          <Chip
            key={day.toISOString()}
            testID={`date-chip-${bottom}`}
            label={top}
            sublabel={bottom}
            selected={value ? isSameDay(value, day) : false}
            onPress={() => onChange(day)}
          />
        );
      })}
    </ScrollView>
  );
}

interface TimeSelectorProps {
  day: Date | null;
  value: string | null;
  onChange: (time: string) => void;
}

export function TimeSelector({ day, value, onChange }: TimeSelectorProps) {
  const now = new Date();
  return (
    <View style={styles.grid}>
      {TIME_SLOTS.map((time) => {
        const available = day ? isTimeAvailable(day, time, now) : true;
        return (
          <Chip
            key={time}
            testID={`time-chip-${time}`}
            label={time}
            selected={value === time && available}
            disabled={!day || !available}
            onPress={() => onChange(time)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
