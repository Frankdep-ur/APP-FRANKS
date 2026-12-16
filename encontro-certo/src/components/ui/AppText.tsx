import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, typography, type ColorName, type TypographyVariant } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: ColorName;
  align?: 'left' | 'center' | 'right';
}

export function AppText({ variant = 'body', color = 'text', align, style, ...rest }: AppTextProps) {
  return (
    <Text
      style={[typography[variant], { color: colors[color] }, align && { textAlign: align }, styles.base, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  // Algarismos alinhados: o Playfair usa números "antigos" por padrão (o 0 parece um o).
  base: { includeFontPadding: false, fontVariant: ['lining-nums'] },
});
