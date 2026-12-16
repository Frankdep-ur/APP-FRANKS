import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, gradients, radius, shadows, spacing, type ColorName } from '@/theme';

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
  /** Ação principal: gradiente dourado, texto escuro em caixa alta. */
  primary: { bg: colors.primary, border: 'transparent', text: 'textOnPrimary' },
  /** Contorno dourado (ex.: Recusar). */
  secondary: { bg: 'transparent', border: colors.borderStrong, text: 'primary' },
  outline: { bg: 'transparent', border: colors.border, text: 'text' },
  ghost: { bg: 'transparent', border: 'transparent', text: 'primary' },
  danger: { bg: 'transparent', border: 'rgba(232, 144, 144, 0.45)', text: 'danger' },
  /** Sobre fotos ou fundos muito escuros. */
  light: { bg: 'rgba(5, 7, 10, 0.35)', border: 'rgba(245, 240, 230, 0.35)', text: 'text' },
};

const SIZES: Record<Size, { height: number; paddingH: number; icon: number }> = {
  sm: { height: 36, paddingH: spacing.md, icon: 15 },
  md: { height: 50, paddingH: spacing.lg, icon: 18 },
  lg: { height: 58, paddingH: spacing.xl, icon: 20 },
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
  const isPrimary = variant === 'primary';
  // Primário desabilitado vira um botão escuro com contorno (ouro "apagado" fica turvo no fundo navy).
  const mutedPrimary = isPrimary && disabled && !loading;
  const textColor: ColorName = mutedPrimary ? 'textSubtle' : v.text;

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
        isPrimary && !mutedPrimary && styles.primary,
        isPrimary && !isDisabled && shadows.glow,
        mutedPrimary && styles.primaryDisabled,
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && (isPrimary ? styles.primaryPressed : styles.pressed),
        isDisabled && !mutedPrimary && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={colors[v.text]} />
      ) : (
        <View style={styles.content}>
          {icon && <Icon name={icon} size={s.icon} color={textColor} />}
          <AppText
            variant={isPrimary && size !== 'sm' ? 'button' : size === 'sm' ? 'caption' : 'bodyStrong'}
            color={textColor}
            style={size === 'sm' ? styles.smallLabel : undefined}
            numberOfLines={1}>
            {title}
          </AppText>
          {iconRight && <Icon name={iconRight} size={s.icon} color={textColor} />}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundImage: gradients.gold },
  primaryDisabled: { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  smallLabel: { fontFamily: fonts.sansSemiBold },
  pressed: { opacity: 0.75 },
  primaryPressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.4 },
});
