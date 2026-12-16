import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, Icon } from '@/components/ui';
import { colors, fonts, radius, spacing } from '@/theme';
import { formatEventDateTime, formatTimeAgo } from '@/utils/date';

import type { RequestView } from './hooks';
import { RequestStatusBadge } from './RequestStatusBadge';

interface RequestListItemProps {
  view: RequestView;
  /** "received": anfitrião vê a convidada; "sent": convidada vê o encontro. */
  perspective: 'received' | 'sent';
  onPress: () => void;
}

export function RequestListItem({ view, perspective, onPress }: RequestListItemProps) {
  const { request, requester, host, eventView } = view;
  const isReceived = perspective === 'received';
  const photo = isReceived ? request.photoUri : host.photos[0];
  const title = isReceived ? `${requester.name}, ${requester.age}` : `${host.name}, ${host.age}`;
  const subtitle = isReceived
    ? `Enviou interesse há ${formatTimeAgo(request.createdAt)}`
    : `${eventView.restaurant.name} · ${formatEventDateTime(eventView.event.startsAt)}`;

  return (
    <Card onPress={onPress} style={styles.card} testID={`request-item-${request.id}`}>
      <Image source={{ uri: photo }} style={styles.photo} contentFit="cover" transition={150} />
      <View style={styles.body}>
        <AppText numberOfLines={1} style={styles.title}>
          {title}
        </AppText>
        {!isReceived && (
          <AppText color="primary" numberOfLines={1} style={styles.restaurant}>
            {eventView.restaurant.name}
          </AppText>
        )}
        <AppText variant="caption" color="textMuted" numberOfLines={2}>
          {isReceived ? subtitle : formatEventDateTime(eventView.event.startsAt)}
        </AppText>
        <RequestStatusBadge status={request.status} short={isReceived} />
      </View>
      <Icon name="chevron-forward" size={20} color="primary" />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  photo: {
    width: 62,
    height: 80,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceMuted,
  },
  body: { flex: 1, gap: 3 },
  title: { fontFamily: fonts.serifSemiBold, fontSize: 18, lineHeight: 23 },
  restaurant: { fontFamily: fonts.serif, fontSize: 16, lineHeight: 21 },
});
