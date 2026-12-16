import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, EmptyState, GoldDivider, Screen, SegmentedControl, TabHeader } from '@/components/ui';
import { RequirementGate, useCurrentUser } from '@/features/auth';
import { ChatListItem, useChats, useUnreadChatsCount } from '@/features/chat';
import { EventListItem } from '@/features/events';
import {
  RequestListItem,
  usePendingReceivedCount,
  useReceivedRequests,
  useSentRequests,
} from '@/features/requests';
import { spacing } from '@/theme';

type Tab = 'requests' | 'chats';

/** Solicitações (recebidas/enviadas) e conversas. Bloqueado até completar o cadastro. */
export default function ActivityScreen() {
  const user = useCurrentUser();
  const pending = usePendingReceivedCount();
  const unread = useUnreadChatsCount();
  const [tab, setTab] = useState<Tab>('requests');

  return (
    <Screen scroll>
      <TabHeader title="Atividade" subtitle="Solicitações e conversas dos seus encontros." />
      <GoldDivider />
      <RequirementGate action="chat">
        <SegmentedControl<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'requests', label: 'Solicitações', badge: pending },
            { value: 'chats', label: 'Conversas', badge: unread },
          ]}
        />
        {tab === 'requests' ? (
          user?.gender === 'male' ? (
            <ReceivedRequests />
          ) : (
            <SentRequests />
          )
        ) : (
          <Chats />
        )}
      </RequirementGate>
    </Screen>
  );
}

function ReceivedRequests() {
  const router = useRouter();
  const groups = useReceivedRequests();
  if (groups.length === 0) {
    return (
      <EmptyState
        icon="mail-unread-outline"
        title="Nenhuma solicitação ainda"
        description="Quando alguém demonstrar interesse em um encontro seu, ela aparece aqui com a foto que enviou."
        actionLabel="Criar encontro"
        onAction={() => router.navigate('/create')}
      />
    );
  }
  return (
    <View style={styles.list}>
      {groups.map((group) => (
        <View key={group.eventView.event.id} style={styles.group}>
          <EventListItem view={group.eventView} onPress={() => router.push(`/event/${group.eventView.event.id}`)} />
          {group.requests.map((view) => (
            <RequestListItem
              key={view.request.id}
              view={view}
              perspective="received"
              onPress={() => router.push(`/request/${view.request.id}`)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

function SentRequests() {
  const router = useRouter();
  const sent = useSentRequests();
  if (sent.length === 0) {
    return (
      <EmptyState
        icon="heart-outline"
        title="Você ainda não demonstrou interesse"
        description="Escolha um encontro no feed e envie uma das suas fotos."
        actionLabel="Ver encontros"
        onAction={() => router.navigate('/')}
      />
    );
  }
  return (
    <View style={styles.list}>
      <AppText variant="label" color="primary">
        Interesses enviados
      </AppText>
      {sent.map((view) => (
        <RequestListItem
          key={view.request.id}
          view={view}
          perspective="sent"
          onPress={() =>
            view.chatId ? router.push(`/chat/${view.chatId}`) : router.push(`/event/${view.eventView.event.id}`)
          }
        />
      ))}
    </View>
  );
}

function Chats() {
  const router = useRouter();
  const chats = useChats();
  if (chats.length === 0) {
    return (
      <EmptyState
        icon="chatbubbles-outline"
        title="Nenhuma conversa ainda"
        description="O chat é liberado assim que um interesse é aceito pelo anfitrião."
      />
    );
  }
  return (
    <View style={styles.list}>
      {chats.map((view) => (
        <ChatListItem key={view.chat.id} view={view} onPress={() => router.push(`/chat/${view.chat.id}`)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  group: { gap: spacing.sm, marginBottom: spacing.md },
});
