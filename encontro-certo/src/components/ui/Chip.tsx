import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface ChipProps {
  label: string;
  sublabel?: string;
  selected?: boolean;
  disabled?: boolean;
  icon?: IconName;
  onPress?: () => void;
  testID?: string;
}

export function Chip({ label, sublabel, selected = false, disabled = false, icon, onPress, testID }: ChipProps) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={sublabel ? `${label} ${sublabel}` : label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.chip,
        sublabel ? styles.tall : null,
        selected && styles.selected,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <View style={styles.row}>
        {icon && <Icon name={icon} size={14} color={selected ? 'primary' : 'textMuted'} />}
        <AppText variant="caption" color={selected ? 'primary' : 'text'} style={styles.label}>
          {label}
        </AppText>
      </View>
      {sublabel && (
        <AppText variant="caption" color={selected ? 'primaryLight' : 'textMuted'}>
          {sublabel}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tall: { borderRadius: radius.md, paddingVertical: spacing.sm, minWidth: 64 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  label: { fontFamily: fonts.sansMedium },
  selected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.8 },
});
