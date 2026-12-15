import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, fonts, spacing } from '@/theme';

interface BrandMarkProps {
  size?: number;
}

/** Monograma do app: "EC" em Playfair dentro de um anel dourado duplo. */
export function BrandMark({ size = 44 }: BrandMarkProps) {
  const inner = size - 8;
  return (
    <View
      style={[styles.outer, { width: size, height: size, borderRadius: size / 2 }]}
      accessibilityElementsHidden
      importantForAccessibility="no">
      <View style={[styles.inner, { width: inner, height: inner, borderRadius: inner / 2 }]}>
        <AppText color="primary" style={{ fontFamily: fonts.serifSemiBold, fontSize: size * 0.34, lineHeight: size * 0.42 }}>
          EC
        </AppText>
      </View>
    </View>
  );
}

interface WordmarkProps {
  /** Linha pequena em caixa alta abaixo do nome. */
  tagline?: string;
  size?: 'md' | 'lg';
  align?: 'left' | 'center';
}

/** Monograma + nome "Encontro Certo" em dourado. */
export function Wordmark({ tagline = 'Experiências exclusivas', size = 'md', align = 'left' }: WordmarkProps) {
  const large = size === 'lg';
  const text = (
    <View style={[styles.texts, align === 'center' && styles.center]}>
      <AppText
        color="primary"
        accessibilityRole="header"
        style={{ fontFamily: fonts.serifSemiBold, fontSize: large ? 38 : 24, lineHeight: large ? 44 : 29 }}>
        Encontro Certo
      </AppText>
      {tagline ? (
        <AppText variant="label" color="primaryLight" style={[styles.tagline, large && styles.taglineLarge]}>
          {tagline}
        </AppText>
      ) : null}
    </View>
  );
  if (align === 'center') {
    return (
      <View style={[styles.column, styles.center]}>
        <BrandMark size={large ? 64 : 44} />
        {text}
      </View>
    );
  }
  return (
    <View style={styles.row}>
      <BrandMark size={large ? 64 : 44} />
      {text}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  column: { gap: spacing.md },
  center: { alignItems: 'center' },
  texts: { gap: 2 },
  tagline: { fontSize: 9, lineHeight: 12, letterSpacing: 2.6 },
  taglineLarge: { fontSize: 11, lineHeight: 14, letterSpacing: 3.4 },
});
