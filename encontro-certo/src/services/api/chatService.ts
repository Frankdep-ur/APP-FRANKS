import type { Message } from '@/domain/types';
import { mockServer } from '@/services/mock-server/server';

import { authenticatedUserId, request } from './client';

export const chatService = {
  send(chatId: string, text: string): Promise<Message> {
    return request(() => mockServer.sendMessage(authenticatedUserId(), { chatId, text }), 120);
  },

  markRead(chatId: string): Promise<void> {
    return request(() => mockServer.markChatRead(authenticatedUserId(), chatId), 0);
  },
};
