import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

interface StepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Ex.: (n) => `${n} vagas` */
  format?: (value: number) => string;
}

export function Stepper({ value, min, max, onChange, format = String }: StepperProps) {
  const canDecrease = value > min;
  const canIncrease = value < max;
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Diminuir"
        disabled={!canDecrease}
        onPress={() => onChange(value - 1)}
        style={[styles.button, !canDecrease && styles.disabled]}>
        <Icon name="remove" size={20} color="primary" />
      </Pressable>
      <AppText variant="subtitle" style={styles.value} accessibilityLiveRegion="polite">
        {format(value)}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Aumentar"
        disabled={!canIncrease}
        onPress={() => onChange(value + 1)}
        style={[styles.button, !canIncrease && styles.disabled]}>
        <Icon name="add" size={20} color="primary" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },
  value: { minWidth: 96, textAlign: 'center', color: colors.primary },
});
