import { useMemo } from 'react';

import type { Chat, Message, User } from '@/domain/types';
import { buildEventView, type EventView } from '@/features/events/selectors';
import { useServerState, type ServerState } from '@/services/api';
import { useSession } from '@/store/session';

export interface ChatView {
  chat: Chat;
  other: User;
  /** Foto que representa a outra pessoa (a foto enviada, no caso dela). */
  otherPhoto: string | undefined;
  eventView: EventView;
  lastMessage?: Message;
  unread: number;
}

function unreadCount(state: ServerState, chat: Chat, viewerId: string): number {
  const lastRead = chat.lastReadAt[viewerId] ?? '';
  return (state.messages[chat.id] ?? []).filter(
    (m) => m.kind === 'text' && m.senderId !== viewerId && m.createdAt > lastRead,
  ).length;
}

function buildChatView(state: ServerState, chat: Chat, viewerId: string): ChatView | null {
  const otherId = chat.hostId === viewerId ? chat.guestId : chat.hostId;
  const other = state.users[otherId];
  const event = state.events[chat.eventId];
  if (!other || !event) return null;
  const eventView = buildEventView(state, event, viewerId);
  if (!eventView) return null;
  const messages = state.messages[chat.id] ?? [];
  const request = state.requests[chat.requestId];
  const otherPhoto = otherId === chat.guestId ? (request?.photoUri ?? other.photos[0]) : other.photos[0];
  return {
    chat,
    other,
    otherPhoto,
    eventView,
    lastMessage: messages[messages.length - 1],
    unread: unreadCount(state, chat, viewerId),
  };
}

export function useChats(): ChatView[] {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    if (!currentUserId) return [];
    return Object.values(state.chats)
      .filter((c) => c.hostId === currentUserId || c.guestId === currentUserId)
      .map((c) => buildChatView(state, c, currentUserId))
      .filter((v): v is ChatView => v !== null)
      .sort((a, b) =>
        (b.lastMessage?.createdAt ?? b.chat.createdAt).localeCompare(a.lastMessage?.createdAt ?? a.chat.createdAt),
      );
  }, [state, currentUserId]);
}

export function useChat(chatId: string | undefined): (ChatView & { messages: Message[] }) | null {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    const chat = chatId ? state.chats[chatId] : undefined;
    if (!chat || !currentUserId) return null;
    if (chat.hostId !== currentUserId && chat.guestId !== currentUserId) return null;
    const view = buildChatView(state, chat, currentUserId);
    return view ? { ...view, messages: state.messages[chat.id] ?? [] } : null;
  }, [state, currentUserId, chatId]);
}

export function useUnreadChatsCount(): number {
  const state = useServerState();
  const { currentUserId } = useSession();
  return useMemo(() => {
    if (!currentUserId) return 0;
    return Object.values(state.chats)
      .filter((c) => c.hostId === currentUserId || c.guestId === currentUserId)
      .reduce((sum, c) => sum + (unreadCount(state, c, currentUserId) > 0 ? 1 : 0), 0);
  }, [state, currentUserId]);
}
