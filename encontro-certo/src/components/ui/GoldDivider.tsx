import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, gradients, spacing } from '@/theme';

interface GoldDividerProps {
  /** Losango dourado no centro (como nos convites). */
  ornament?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Fio dourado que some nas pontas, com um losango opcional no meio. */
export function GoldDivider({ ornament = true, style }: GoldDividerProps) {
  if (!ornament) return <View style={[styles.full, style]} accessibilityElementsHidden importantForAccessibility="no" />;
  return (
    <View style={[styles.row, style]} accessibilityElementsHidden importantForAccessibility="no">
      <View style={[styles.line, styles.left]} />
      <View style={styles.diamond} />
      <View style={[styles.line, styles.right]} />
    </View>
  );
}

const styles = StyleSheet.create({
  full: { height: 1, alignSelf: 'stretch', backgroundImage: gradients.goldLine },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'stretch' },
  line: { flex: 1, height: 1 },
  left: { backgroundImage: 'linear-gradient(90deg, rgba(212,175,55,0) 0%, rgba(212,175,55,0.85) 100%)' },
  right: { backgroundImage: 'linear-gradient(90deg, rgba(212,175,55,0.85) 0%, rgba(212,175,55,0) 100%)' },
  diamond: { width: 6, height: 6, backgroundColor: colors.primary, transform: [{ rotate: '45deg' }] },
});
