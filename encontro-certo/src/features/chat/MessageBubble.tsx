import { StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import type { Message } from '@/domain/types';
import { colors, radius, spacing } from '@/theme';
import { formatTime } from '@/utils/date';

export function MessageBubble({ message, mine }: { message: Message; mine: boolean }) {
  if (message.kind === 'system') {
    return (
      <View style={styles.system}>
        <Icon name="sparkles" size={14} color="primary" />
        <AppText variant="caption" color="primaryDark" align="center" style={styles.systemText}>
          {message.text}
        </AppText>
      </View>
    );
  }
  return (
    <View style={[styles.row, mine ? styles.rowMine : styles.rowTheirs]}>
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        <AppText color={mine ? 'textOnPrimary' : 'text'}>{message.text}</AppText>
        <AppText variant="caption" color={mine ? 'primarySoft' : 'textSubtle'} style={styles.time}>
          {formatTime(message.createdAt)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginVertical: 3 },
  rowMine: { justifyContent: 'flex-end' },
  rowTheirs: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '80%', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.lg, gap: 2 },
  mine: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  theirs: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  time: { alignSelf: 'flex-end', fontSize: 11 },
  system: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.xs,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    maxWidth: '92%',
  },
  systemText: { flexShrink: 1 },
});
