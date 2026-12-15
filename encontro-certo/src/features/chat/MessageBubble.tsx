import { StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components/ui';
import type { Message } from '@/domain/types';
import { colors, fonts, gradients, radius, spacing } from '@/theme';
import { formatTime } from '@/utils/date';

export function MessageBubble({ message, mine }: { message: Message; mine: boolean }) {
  if (message.kind === 'system') {
    return (
      <View style={styles.system}>
        <Icon name="sparkles-outline" size={14} color="primary" />
        <AppText variant="caption" color="primary" align="center" style={styles.systemText}>
          {message.text}
        </AppText>
      </View>
    );
  }
  return (
    <View style={[styles.row, mine ? styles.rowMine : styles.rowTheirs]}>
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        <AppText color={mine ? 'textOnPrimary' : 'text'}>{message.text}</AppText>
        <AppText variant="caption" color={mine ? 'textOnPrimary' : 'textSubtle'} style={[styles.time, mine && styles.timeMine]}>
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
  mine: { backgroundColor: colors.primary, backgroundImage: gradients.gold, borderBottomRightRadius: 4 },
  theirs: {
    backgroundColor: colors.surfaceMuted,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  time: { alignSelf: 'flex-end', fontSize: 11 },
  timeMine: { opacity: 0.7 },
  system: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.xs,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
    maxWidth: '92%',
  },
  systemText: { flexShrink: 1, fontFamily: fonts.sansMedium },
});
