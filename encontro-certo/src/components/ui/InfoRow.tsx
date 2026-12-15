import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface InfoRowProps {
  icon: IconName;
  label: string;
  value?: string;
  onPress?: () => void;
}

export function InfoRow({ icon, label, value, onPress }: InfoRowProps) {
  const content = (
    <>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={18} color="primary" />
      </View>
      <View style={styles.texts}>
        <AppText variant="label" color="primary">
          {label}
        </AppText>
        {value && <AppText variant="bodyStrong">{value}</AppText>}
      </View>
      {onPress && <Icon name="chevron-forward" size={18} color="textSubtle" />}
    </>
  );
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
        {content}
      </Pressable>
    );
  }
  return <View style={styles.row}>{content}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 1 },
});
