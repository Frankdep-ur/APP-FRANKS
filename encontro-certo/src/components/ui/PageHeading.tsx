import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { spacing } from '@/theme';

import { AppText } from './AppText';
import { GoldDivider } from './GoldDivider';

interface PageHeadingProps {
  /** Rótulo curto em caixa alta acima do título (ex.: "PASSO 1 DE 3"). */
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  align?: 'left' | 'center';
  /** Fio dourado com losango abaixo do texto. */
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Cabeçalho de página no estilo convite: rótulo dourado, título serifado e texto de apoio. */
export function PageHeading({ eyebrow, title, description, align = 'left', divider, style }: PageHeadingProps) {
  return (
    <View style={[styles.wrapper, align === 'center' && styles.center, style]}>
      {eyebrow && (
        <AppText variant="label" color="primary" align={align}>
          {eyebrow}
        </AppText>
      )}
      <AppText variant="title" color="primary" align={align} accessibilityRole="header">
        {title}
      </AppText>
      {description ? (
        typeof description === 'string' ? (
          <AppText color="textMuted" align={align}>
            {description}
          </AppText>
        ) : (
          description
        )
      ) : null}
      {divider && <GoldDivider style={styles.divider} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  center: { alignItems: 'center' },
  divider: { marginTop: spacing.md },
});
