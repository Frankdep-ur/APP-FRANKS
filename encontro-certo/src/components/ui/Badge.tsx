import { StyleSheet, View } from 'react-native';

import { colors, fonts, radius, spacing, type ColorName } from '@/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'dark';

const TONES: Record<BadgeTone, { bg: string; border: string; fg: ColorName }> = {
  neutral: { bg: 'transparent', border: colors.hairline, fg: 'textMuted' },
  primary: { bg: 'transparent', border: colors.borderStrong, fg: 'primary' },
  success: { bg: colors.successSoft, border: 'rgba(143, 209, 168, 0.35)', fg: 'success' },
  warning: { bg: 'transparent', border: 'rgba(232, 200, 114, 0.55)', fg: 'warning' },
  danger: { bg: colors.dangerSoft, border: 'rgba(232, 144, 144, 0.35)', fg: 'danger' },
  info: { bg: colors.infoSoft, border: 'rgba(175, 195, 224, 0.35)', fg: 'info' },
  dark: { bg: 'rgba(5, 7, 10, 0.62)', border: 'rgba(212, 175, 55, 0.45)', fg: 'text' },
};

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
}

export function Badge({ label, tone = 'neutral', icon }: BadgeProps) {
  const t = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg, borderColor: t.border }]}>
      {icon && <Icon name={icon} size={12} color={tone === 'dark' ? 'primary' : t.fg} />}
      <AppText variant="caption" color={t.fg} style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  text: { fontFamily: fonts.sansMedium, fontSize: 12 },
});
