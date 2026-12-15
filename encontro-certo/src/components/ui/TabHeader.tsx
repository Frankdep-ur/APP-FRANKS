import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { AppText } from './AppText';

interface TabHeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

/** Cabeçalho das telas de aba (as abas não usam header nativo). */
export function TabHeader({ title, subtitle, right }: TabHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <AppText variant="display" color="primary" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle && <AppText color="textMuted">{subtitle}</AppText>}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm },
  texts: { flex: 1, gap: spacing.xxs },
});
