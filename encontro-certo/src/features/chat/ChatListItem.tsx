import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Card } from '@/components/ui';
import { colors, fonts, spacing } from '@/theme';
import { formatDayLabel, formatTimeAgo } from '@/utils/date';

import type { ChatView } from './hooks';

export function ChatListItem({ view, onPress }: { view: ChatView; onPress: () => void }) {
  const { other, otherPhoto, lastMessage, unread, eventView } = view;
  return (
    <Card onPress={onPress} style={styles.card} testID={`chat-item-${view.chat.id}`}>
      <Avatar uri={otherPhoto} name={other.name} size={54} ring />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText numberOfLines={1} style={[styles.flex, styles.name]}>
            {other.name}
          </AppText>
          {lastMessage && (
            <AppText variant="caption" color="textSubtle">
              {formatTimeAgo(lastMessage.createdAt)}
            </AppText>
          )}
        </View>
        <AppText variant="caption" color="primary" numberOfLines={1}>
          {eventView.restaurant.name} · {formatDayLabel(eventView.event.startsAt)}
        </AppText>
        <View style={styles.titleRow}>
          <AppText
            variant="caption"
            color={unread > 0 ? 'text' : 'textMuted'}
            numberOfLines={1}
            style={[styles.flex, unread > 0 && styles.bold]}>
            {lastMessage?.text ?? 'Chat liberado — diga oi!'}
          </AppText>
          {unread > 0 && (
            <View style={styles.unread}>
              <AppText variant="caption" color="textOnPrimary" style={styles.bold}>
                {unread}
              </AppText>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  body: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  bold: { fontFamily: fonts.sansSemiBold },
  name: { fontFamily: fonts.serifSemiBold, fontSize: 18, lineHeight: 23 },
  unread: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
