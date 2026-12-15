import { Pressable, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { colors, radius, shadows, spacing } from '@/theme';

interface CardProps extends ViewProps {
  onPress?: () => void;
  padded?: boolean;
  elevated?: boolean;
  /** Borda dourada mais forte e brilho (cards premium em destaque). */
  highlight?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Card({ onPress, padded = true, elevated = true, highlight = false, style, children, ...rest }: CardProps) {
  const cardStyle = [
    styles.card,
    padded && styles.padded,
    elevated && (highlight ? shadows.glow : shadows.card),
    highlight && styles.highlight,
    style,
  ];
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
        {...rest}>
        {children}
      </Pressable>
    );
  }
  return (
    <View style={cardStyle} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  highlight: { borderColor: colors.borderStrong },
  padded: { padding: spacing.lg },
  pressed: { opacity: 0.85 },
});
