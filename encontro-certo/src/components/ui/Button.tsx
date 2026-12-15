import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing, type ColorName } from '@/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'light';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityHint?: string;
}

const VARIANTS: Record<Variant, { bg: string; border: string; text: ColorName }> = {
  primary: { bg: colors.primary, border: colors.primary, text: 'textOnPrimary' },
  secondary: { bg: colors.primarySoft, border: colors.primarySoft, text: 'primaryDark' },
  outline: { bg: 'transparent', border: colors.border, text: 'text' },
  ghost: { bg: 'transparent', border: 'transparent', text: 'primary' },
  danger: { bg: colors.dangerSoft, border: colors.dangerSoft, text: 'danger' },
  /** Para fundos coloridos (ex.: boas-vindas). */
  light: { bg: 'transparent', border: 'rgba(255,255,255,0.6)', text: 'white' },
};

const SIZES: Record<Size, { height: number; paddingH: number; icon: number }> = {
  sm: { height: 36, paddingH: spacing.md, icon: 16 },
  md: { height: 48, paddingH: spacing.lg, icon: 18 },
  lg: { height: 56, paddingH: spacing.xl, icon: 20 },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  testID,
  accessibilityHint,
}: ButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          minHeight: s.height,
          paddingHorizontal: s.paddingH,
        },
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={colors[v.text]} />
      ) : (
        <View style={styles.content}>
          {icon && <Icon name={icon} size={s.icon} color={v.text} />}
          <AppText variant={size === 'sm' ? 'caption' : 'bodyStrong'} color={v.text} style={styles.label}>
            {title}
          </AppText>
          {iconRight && <Icon name={iconRight} size={s.icon} color={v.text} />}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { fontWeight: '700' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.45 },
});
