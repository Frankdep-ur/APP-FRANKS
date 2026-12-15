import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';

import { showToast } from '@/components/feedback';
import { AppText, Avatar, EmptyState, Icon, Screen } from '@/components/ui';
import { LockedNotice, useCurrentUser, useRequirements } from '@/features/auth';
import { ChatComposer, MessageBubble, useChat } from '@/features/chat';
import { chatService } from '@/services/api';
import { errorMessage } from '@/services/errors';
import { colors, fonts, maxContentWidth, spacing } from '@/theme';
import { formatEventDateTime } from '@/utils/date';

/** Chat 1:1 liberado quando o anfitrião aceita o interesse. */
export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const me = useCurrentUser();
  const status = useRequirements();
  const chat = useChat(id);
  const messageCount = chat?.messages.length ?? 0;
  const reversed = useMemo(() => [...(chat?.messages ?? [])].reverse(), [chat?.messages]);

  // Marca como lido ao abrir e a cada nova mensagem.
  useEffect(() => {
    if (chat && status.isComplete && messageCount > 0) chatService.markRead(chat.chat.id).catch(() => undefined);
  }, [chat?.chat.id, messageCount, status.isComplete]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!status.isComplete) {
    return (
      <Screen scroll edges={[]}>
        <LockedNotice action="chat" />
      </Screen>
    );
  }

  if (!chat || !me) {
    return (
      <Screen edges={[]}>
        <EmptyState
          icon="chatbubbles-outline"
          title="Conversa indisponível"
          description="Ela não existe ou você não participa dela."
          actionLabel="Voltar"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const { other, otherPhoto, eventView } = chat;

  const send = async (text: string) => {
    try {
      await chatService.send(chat.chat.id, text);
    } catch (error) {
      showToast({ title: 'Mensagem não enviada', message: errorMessage(error), tone: 'error' });
      throw error;
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: other.name }} />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/event/${eventView.event.id}`)}
        style={styles.eventBar}>
        <Avatar uri={otherPhoto} name={other.name} size={40} ring />
        <View style={styles.flex}>
          <AppText color="primary" numberOfLines={1} style={styles.restaurant}>
            {eventView.restaurant.name}
          </AppText>
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {formatEventDateTime(eventView.event.startsAt)} · {eventView.restaurant.neighborhood}
          </AppText>
        </View>
        <Icon name="chevron-forward" size={18} color="primary" />
      </Pressable>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
        <FlatList
          data={reversed}
          inverted
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.messages}
          renderItem={({ item }) => <MessageBubble message={item} mine={item.senderId === me.id} />}
          keyboardShouldPersistTaps="handled"
        />
        <ChatComposer onSend={send} />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  eventBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  restaurant: { fontFamily: fonts.serifSemiBold, fontSize: 16, lineHeight: 21 },
  messages: {
    padding: spacing.lg,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
});
